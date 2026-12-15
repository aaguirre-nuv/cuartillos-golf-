"""Baja de NextCaddy las competiciones de Clubes sin Campo de la Federación de Madrid de un año.

Uso:  python herramientas/bajar_csc_historico.py 2025      → docs/fuentes/nextcaddy-csc-2025.json

Para las temporadas con jornadas por puntos (2022-2025: cada jornada de la liga es una prueba
Stableford por equipos en un campo). Las de 2026, por enfrentamientos, están en
docs/fuentes/nextcaddy-2026.json (herramientas/bajar_actas.py).

Cómo se llega (medido el 2026-12-15; las páginas de jornada ya no enlazan sus resultados):
  1. Listado del comité: POST https://www.nextcaddy.com/competiciones-comite/12 con form[anio],
     form[comite]=12 (Clubes sin campo, CM00) y el form[_token] de la propia página (con su cookie).
     Cada competición: /tour/<id>, nombre, campo y fecha.
  2. Clasificación: POST https://www.nextcaddy.com/getListadoClasificaciones con
     section=clasificaciones&id=<id>. HTML con dos tablas: clasif_1_frontend (equipos: puesto,
     equipo, total y sus jugadores con hándicap) y clasif_2_frontend (individual: puesto, jugador,
     hándicap, hándicap de juego y puntos). Las finales por match play no traen clasificación aquí.
No se guardan las licencias (no hacen falta y son de jugadores de otros clubes).
"""
import html
import http.cookiejar
import json
import re
import sys
import time
import urllib.parse
import urllib.request

NC = 'https://www.nextcaddy.com'
UA = {'User-Agent': 'Mozilla/5.0', 'X-Requested-With': 'XMLHttpRequest'}
MESES = {'ene': 1, 'feb': 2, 'mar': 3, 'abr': 4, 'may': 5, 'jun': 6, 'jul': 7, 'ago': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dic': 12}

cj = http.cookiejar.CookieJar()
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))


def pedir(url, datos=None):
    body = urllib.parse.urlencode(datos).encode() if datos is not None else None
    req = urllib.request.Request(url, data=body, headers={**UA, 'Referer': NC + '/competiciones-comite/12'})
    with op.open(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')


def texto(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()


def listado(anio):
    p = pedir(NC + '/competiciones-comite/12')
    tok = re.search(r'name="form\[_token\]" value="([^"]+)"', p).group(1)
    h = pedir(NC + '/competiciones-comite/12', {'form[anio]': anio, 'form[comite]': 12, 'form[_token]': tok})
    out, vistos = [], set()
    # El listado se trocea por competición: cada trozo va de un <a href="/tour/<id>"> al siguiente y
    # lleva el nombre (dentro del enlace), el campo y la fecha («dd mmm aaaa»).
    trozos = re.split(r'(?=<a href="/tour/\d+">)', h)
    for tr in trozos:
        m = re.match(r'<a href="/tour/(\d+)">(.*?)</a>(.*)', tr, re.S)
        if not m:
            continue
        cid = int(m.group(1))
        nombre = texto(m.group(2))
        if not nombre or cid in vistos:
            continue
        vistos.add(cid)
        resto = [t for t in (texto(x) for x in re.split(r'<[^>]+>', m.group(3))) if t]
        f = next((t for t in resto if re.fullmatch(r'\d{1,2} [a-z]{3} \d{4}', t)), None)
        fecha = None
        if f:
            d, mes, a = f.split()
            fecha = f'{a}-{MESES.get(mes, 0):02d}-{int(d):02d}'
        campo = next((t for t in resto if not re.fullmatch(r'\d{1,2} [a-z]{3} \d{4}|[a-zé]{3}|\d+', t)), None)
        out.append({'id': cid, 'nombre': nombre, 'campo': campo, 'fecha': fecha})
    return out


def filas(tabla):
    return [[texto(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)] for tr in re.findall(r'<tr([^>]*>.*?)</tr>', tabla, re.S)]


def num(v):
    try:
        return float(v.replace(',', '.')) if '.' in v or ',' in v else int(v)
    except (ValueError, AttributeError):
        return None


def clasificacion(cid):
    h = pedir(NC + '/getListadoClasificaciones', {'section': 'clasificaciones', 'id': cid})
    res = {'equipos': [], 'individual': [], 'pdf': None}
    # Algunas jornadas no publican tabla sino un PDF (actas de enfrentamientos o clasificación escaneada).
    pdf = re.search(r'data="(/uploads/competiciones/pdf/[^"#]+\.pdf)', h)
    if pdf:
        res['pdf'] = NC + urllib.parse.quote(pdf.group(1))
    t1 = re.search(r'id="clasif_1_frontend">(.*?)</table>', h, re.S)
    t2 = re.search(r'id="clasif_2_frontend">(.*?)</table>', h, re.S)
    if t1:
        cab_eq = None
        for tr in re.findall(r'<tr([^>]*)>(.*?)</tr>', t1.group(1), re.S):
            cls, cuerpo = tr
            c = [texto(x) for x in re.findall(r'<td[^>]*>(.*?)</td>', cuerpo, re.S)]
            if not c:
                continue
            if 'equipo-titulo' in cls:
                cab_eq = {'puesto': num(c[0]), 'equipo': c[1], 'total': num(c[-1]), 'jugadores': []}
                res['equipos'].append(cab_eq)
            elif cab_eq is not None and len(c) >= 5:
                cab_eq['jugadores'].append({'nombre': c[1], 'hcp': num(c[4])})
    if t2:
        for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', t2.group(1), re.S):
            c = [texto(x) for x in re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)]
            if len(c) >= 8 and c[1]:
                res['individual'].append({'puesto': num(c[0]), 'nombre': c[1], 'hcp': num(c[4]),
                                          'hcpJuego': num(c[6]), 'puntos': num(c[7])})
    # El equipo de cada jugador, en la individual
    eq = {j['nombre']: e['equipo'] for e in res['equipos'] for j in e['jugadores']}
    for j in res['individual']:
        j['equipo'] = eq.get(j['nombre'])
    return res


def main():
    anio = int(sys.argv[1])
    comps = listado(anio)
    print(f'{anio}: {len(comps)} competiciones')
    for c in comps:
        time.sleep(0.5)
        r = clasificacion(c['id'])
        c.update(r)
        c['sinDatos'] = not r['equipos'] and not r['individual'] and not r['pdf']
        if r['pdf']:
            import os
            os.makedirs(f'docs/fuentes/csc-{anio}', exist_ok=True)
            destino = f"docs/fuentes/csc-{anio}/{c['id']}-{urllib.parse.unquote(r['pdf'].rsplit('/', 1)[1]).split('_', 1)[-1]}"
            if not os.path.exists(destino):
                with op.open(urllib.request.Request(r['pdf'], headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as rr, open(destino, 'wb') as f:
                    f.write(rr.read())
            c['pdfLocal'] = destino
        cu = next((e for e in r['equipos'] if 'CUARTILLOS' in e['equipo'].upper()), None)
        print(f"  {c['id']} {c['fecha']} {c['nombre'][:55]:<55} equipos {len(r['equipos']):>2} indiv {len(r['individual']):>3}{' PDF' if r['pdf'] else ''}"
              + (f"  Cuartillos {cu['puesto']}º {cu['total']}" if cu else ''))
    salida = f'docs/fuentes/nextcaddy-csc-{anio}.json'
    with open(salida, 'w', encoding='utf-8') as f:
        json.dump({'temporada': anio, 'fuente': 'NextCaddy, comité de Clubes sin Campo de la FGM (comité 12)',
                   'bajado': time.strftime('%Y-%m-%d'), 'competiciones': comps}, f, ensure_ascii=False, indent=1)
    print('Escrito', salida)


if __name__ == '__main__':
    main()
