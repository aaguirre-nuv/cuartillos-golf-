"""Foto de inscritos y salidas de golfdirecto para la ficha del torneo de app.html.

Uso:  python herramientas/golfdirecto_inscritos.py            (torneos sin jugar con urlGolfDirecto)
      python herramientas/golfdirecto_inscritos.py --id 2026:11
      python herramientas/golfdirecto_inscritos.py --game <id de golfdirecto>   (cualquier torneo)

Escribe datos/golfdirecto/<id de golfdirecto>.json, que app.html lee si existe. Es una foto:
hay que volver a lanzarlo para actualizarla (al cerrar la inscripción, al salir las salidas).
Desde el 2026-12-05 la app lee en vivo del Worker (docs/worker.md); esta foto queda como su
respaldo si el Worker falla, así que conviene relanzarla al cerrar la inscripción.

Llamadas y campos: docs/golfdirecto.md. Solo se guardan los campos que se enseñan (nombre,
hándicap de juego, equipo, partida y hora); nada de licencias, fotos ni claves de golfdirecto.
Los nombres se pasan a los del club (jugadores.json) por el nombre completo; si alguien no
casa, se guarda su nombre de golfdirecto y se avisa.
"""
import argparse
import datetime as dt
import json
import os
import re
import sys
import unicodedata
import urllib.request
from zoneinfo import ZoneInfo

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATOS = os.path.join(REPO, 'datos')
API = 'https://www.golfdirecto.com/api/v2/public/'
try:
    MADRID = ZoneInfo('Europe/Madrid')
except Exception:
    # Windows sin el paquete tzdata (medido el 2026-12-04): hora de Madrid con la regla europea,
    # +2 desde el último domingo de marzo a las 01:00 UTC hasta el último de octubre, +1 el resto.
    class _Madrid(dt.tzinfo):
        @staticmethod
        def _ultimo_domingo(anio, mes):
            d = dt.datetime(anio, mes + 1, 1) - dt.timedelta(days=1)
            return d - dt.timedelta(days=(d.weekday() + 1) % 7)

        def utcoffset(self, d):
            u = d.replace(tzinfo=None) if d is not None else dt.datetime.utcnow()
            ini = self._ultimo_domingo(u.year, 3).replace(hour=1)
            fin = self._ultimo_domingo(u.year, 10).replace(hour=1)
            return dt.timedelta(hours=2 if ini <= u - dt.timedelta(hours=1) < fin else 1)

        def dst(self, d):
            return self.utcoffset(d) - dt.timedelta(hours=1)

        def tzname(self, d):
            return 'Europe/Madrid'

        def fromutc(self, d):
            u = d.replace(tzinfo=None)
            ini = self._ultimo_domingo(u.year, 3).replace(hour=1)
            fin = self._ultimo_domingo(u.year, 10).replace(hour=1)
            return (d + dt.timedelta(hours=2 if ini <= u < fin else 1))

    MADRID = _Madrid()


def leer(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)['data']


def palabras(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().upper()
    return re.sub(r'[^A-Z ]', ' ', s).split()


def casar(nombre_gd, socios):
    """Nombre del club para un jugador de golfdirecto, o None."""
    full = palabras(nombre_gd)
    exactos = [j['nombre'] for j in socios if palabras(j.get('nombreCompleto')) == full]
    if len(exactos) == 1:
        return exactos[0]
    cortos = [j['nombre'] for j in socios if palabras(j['nombre']) and set(palabras(j['nombre'])) <= set(full)]
    return cortos[0] if len(cortos) == 1 else None


def hora(iso):
    if not iso:
        return None
    t = dt.datetime.fromisoformat(iso.replace('Z', '+00:00')).astimezone(MADRID)
    return f'{t.hour}:{t.minute:02d}'


def foto(game, temporada):
    socios = [j for j in json.load(open(os.path.join(DATOS, 'jugadores.json'), encoding='utf-8'))
              if j['temporada'] == temporada]
    activo = leer(f'{API}game/{game}/active')
    jugadores = leer(f'{API}player?game={game}')
    partidas = leer(f'{API}card?game={game}')
    nombre_de, sin_casar, out_j = {}, [], []
    for p in jugadores:
        gd = f"{p.get('firstName', '')} {p.get('surname', '')}".strip()
        nom = casar(gd, socios)
        if not nom:
            sin_casar.append(gd)
            nom = gd.title()
        nombre_de[p['_id']] = nom
        card = p.get('card') or {}
        out_j.append({'nombre': nom, 'hj': p.get('hcpGame'),
                      'equipo': (p.get('team') or {}).get('name'), 'partida': card.get('_id')})
    out_p = []
    for c in partidas:
        ids = [x if isinstance(x, str) else (x.get('_id') or x.get('player')) for x in c.get('players') or []]
        out_p.append({'id': c['_id'], 'hora': hora(c.get('teeTime')), 'tee': c.get('teeNumber'),
                      'jugadores': [nombre_de.get(i, '?') for i in ids]})
    out_p.sort(key=lambda p: (p['hora'] or '', p['tee'] or 0))
    ahora = dt.datetime.now(MADRID)
    return {
        'game': game, 'nombre': activo.get('name'), 'estado': activo.get('status'),
        'actualizado': f'{ahora.day}/{ahora.month} a las {ahora.hour}:{ahora.minute:02d}',
        'jugadores': out_j, 'partidas': out_p,
    }, sin_casar


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--id', help='id del torneo en calendario.json, p. ej. 2026:11')
    ap.add_argument('--game', help='id de golfdirecto (24 caracteres)')
    a = ap.parse_args()
    cal = json.load(open(os.path.join(DATOS, 'calendario.json'), encoding='utf-8'))
    trabajos = []
    if a.game:
        temp = max(t['temporada'] for t in cal)
        trabajos.append((a.game, temp))
    else:
        for t in cal:
            if (a.id and t['id'] != a.id) or (not a.id and t.get('jugado')):
                continue
            m = re.search(r'/game/([0-9a-f]{24})', t.get('urlGolfDirecto') or '')
            if m:
                trabajos.append((m.group(1), t['temporada']))
    if not trabajos:
        sys.exit('Ningún torneo con urlGolfDirecto que actualizar.')
    os.makedirs(os.path.join(DATOS, 'golfdirecto'), exist_ok=True)
    for game, temp in trabajos:
        datos, sin_casar = foto(game, temp)
        ruta = os.path.join(DATOS, 'golfdirecto', f'{game}.json')
        with open(ruta, 'w', encoding='utf-8') as f:
            json.dump(datos, f, ensure_ascii=False, indent=1)
            f.write('\n')
        con_hora = sum(1 for p in datos['partidas'] if p['hora'])
        print(f"{datos['nombre']}: {len(datos['jugadores'])} inscritos, {len(datos['partidas'])} partidas "
              f"({con_hora} con hora) -> {os.path.relpath(ruta, REPO)}")
        for s in sin_casar:
            print(f'  AVISO: {s} no casa con ningún socio de {temp}; se guarda con su nombre de golfdirecto')


if __name__ == '__main__':
    main()
