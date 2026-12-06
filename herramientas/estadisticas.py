"""Regenera datos/estadisticas.json a partir de las tarjetas de todas las temporadas.

Uso:  python herramientas/estadisticas.py            (simula: dice qué cambia)
      python herramientas/estadisticas.py --aplicar  (escribe el fichero)

Lo llama también herramientas/cargar_torneo.py --aplicar, para que no se quede atrás: hasta el
2026-12-06 nadie lo regeneraba y se quedó en el T3 de 2026 (faltaban los campos de Almería del T7).

- hoyosPorCampo: por campo y hoyo, cuántas vueltas nuestras hay y las medias de golpes brutos, netos y
  bruto menos par, con todas las tarjetas (socios e invitados), como el fichero original.
- asistencia: jugadores de cada torneo jugado (los distintos con tarjeta; a dos vueltas, una vez).
- El nombre del campo sale de calendario.json (en un torneo a dos vueltas, campoR1 / campoR2 según la
  ronda de la tarjeta), no de la tarjeta, que a veces lo trae mal escrito («Desert Spring», «Aguión»).
"""
import json
import sys
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / 'datos'


def calcular():
    cal = json.loads((DATOS / 'calendario.json').read_text(encoding='utf-8'))
    por_id = {t['id']: t for t in cal}
    temporadas = sorted({t['temporada'] for t in cal})
    hoyos = defaultdict(list)
    jugadores = defaultdict(set)
    for año in temporadas:
        f = DATOS / f'tarjetas_{año}.json'
        if not f.exists():
            continue
        for c in json.loads(f.read_text(encoding='utf-8')):
            t = por_id.get(f"{c['temp']}:{c['ntorn']}")
            campo = c['campo']
            if t:
                campo = t.get('campoR%d' % c['ronda']) if t.get('dobleVuelta') and c.get('ronda') else t['campo']
                campo = campo or c['campo']
                jugadores[t['id']].add(c['nombre'])
            for h, v in (c.get('hoyos') or {}).items():
                if v.get('b'):
                    hoyos[(campo, int(h))].append(v)
    filas = []
    for (campo, h), vs in sorted(hoyos.items()):
        n = len(vs)
        par = max(set(v['p'] for v in vs), key=[v['p'] for v in vs].count)
        filas.append({
            'campo': campo, 'hoyo': h, 'par': par, 'partidas': n,
            'mediaBruto': round(sum(v['b'] for v in vs) / n, 2),
            'mediaNeto': round(sum(v['n'] for v in vs) / n, 2),
            'mediaDifBruto': round(sum(v['b'] - v['p'] for v in vs) / n, 2),
        })
    asistencia = [{'temporada': t['temporada'], 'nTorneo': t['nTorneo'], 'idTorneo': t['id'], 'jugadores': len(jugadores[t['id']])}
                  for t in sorted(cal, key=lambda t: (t['temporada'], t['nTorneo'])) if t.get('jugado') and jugadores[t['id']]]
    return {'hoyosPorCampo': filas, 'asistencia': asistencia}


def main(aplicar):
    f = DATOS / 'estadisticas.json'
    viejo = json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}
    nuevo = calcular()
    vc = {(x['campo'], x['hoyo']): x for x in viejo.get('hoyosPorCampo', [])}
    cambios = defaultdict(int)
    for x in nuevo['hoyosPorCampo']:
        if vc.get((x['campo'], x['hoyo'])) != x:
            cambios[x['campo']] += 1
    quitados = sorted({k[0] for k in vc} - {x['campo'] for x in nuevo['hoyosPorCampo']})
    va = {a['idTorneo'] for a in viejo.get('asistencia', [])}
    print('Campos con hoyos que cambian:', ', '.join(f'{c} ({n})' for c, n in sorted(cambios.items())) or 'ninguno')
    if quitados:
        print('Campos que desaparecen:', ', '.join(quitados))
    print('Torneos nuevos en asistencia:', ', '.join(a['idTorneo'] for a in nuevo['asistencia'] if a['idTorneo'] not in va) or 'ninguno')
    if aplicar:
        f.write_text(json.dumps(nuevo, ensure_ascii=False), encoding='utf-8')
        print('Escrito', f.relative_to(RAIZ))
    else:
        print('(simulación: --aplicar para escribir)')


if __name__ == '__main__':
    main('--aplicar' in sys.argv)
