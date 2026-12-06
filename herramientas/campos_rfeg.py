"""Tarjetas oficiales de los campos desde la web de la RFEG, al formato de datos/campos.json.

Uso:  python herramientas/campos_rfeg.py "Desert Springs"            (simula: enseña lo que leería)
      python herramientas/campos_rfeg.py "Desert Springs" --aplicar  (lo escribe en campos.json)
      python herramientas/campos_rfeg.py --todos [--aplicar]         (todos los de la tabla CLUBES)
      python herramientas/campos_rfeg.py --buscar fresnillo          (busca la ficha en el índice de clubes)

De dónde sale (medido el 2026-12-06):
- Cada club tiene una ficha pública en https://rfegolf.es/club/<slug>; el índice de todas está en
  https://rfegolf.es/club-sitemap.xml (577 clubes). No hay API: la API REST de WordPress no expone
  los clubes (/wp-json/wp/v2/club/<id> da 404). Los datos van en el HTML de la ficha.
- En la ficha, «Recorrido y Hoyos»: un panel por recorrido, barra y sexo («EL FRESNILLO - AMARILLAS (M)»),
  con par, hándicap (Hdcp) y metros de cada hoyo, y debajo «Vc» (valor de campo) y «Vs» (slope).
- Se guardan las barras de caballeros (M), como lo que ya había en campos.json; para Rojas, si no hay
  de caballeros, las de señoras.

El nombre del campo es el del calendario del club. Si un club tiene varios recorridos, RECORRIDO dice
cuál (parte del título del panel); si no, se toma el primero.
"""
import html as H
import json
import re
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CAMPOS = RAIZ / 'datos' / 'campos.json'
WEB = 'https://rfegolf.es/club/'

# Nombre en el calendario del club -> ficha de la RFEG (slug). Valdeluz es Montealvar (Álvaro).
CLUBES = {
    'Aguilón': 'aguilon-golf', 'Barberan': 'c-d-s-c-e-a-barberan-y-collar',
    'C Nacional': 'centro-nacional-de-golf', 'Cabanillas': 'cabanillas-casa-de-campo-golf',
    'Calatayud': 'gambito-golf-club-calatayud', 'Desert Springs': 'desert-springs-golf-club',
    'El Encin': 'el-encin-golf', 'La Faisanera': 'c-d-la-faisanera-golf-segovia',
    'Layos': 'layos-casa-campo-s-a', 'Lerma': 'club-de-golf-de-lerma',
    'Naturávila': 'club-deportivo-el-fresnillo', 'Norba': 'norba-club-de-golf',
    'Olivar': 'club-de-golf-olivar-de-la-hinojosa', 'Palomarejos': 'palomarejos-golf', 'Retamares': 'golf-los-retamares',
    'Saldaña': 'club-deportivo-golf-saldana-de-burgos', 'Santander': 'golf-santander-s-a',
    'Valdecañas': 'golf-isla-valdecanas', 'Valdeluz': 'montealvar-golf-club',
}
RECORRIDO = {}   # p. ej. {'C Nacional': 'GRANDE'} si hiciera falta elegir


def bajar(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8')


def numeros(fila):
    return [H.unescape(re.sub(r'<[^>]+>', '', c)).strip() for c in re.findall(r'<td[^>]*>(.*?)</td>', fila, re.S)]


def leer(slug):
    """Paneles de la ficha: [{recorrido, barra, sexo, par[18], hcp[18], metros[18], vc, vs}]."""
    h = bajar(WEB + slug)
    titulos = dict(re.findall(r'<option value="(rcpanel_[^"]+)">([^<]+)</option>', h))
    out = []
    for pid, titulo in titulos.items():
        i = h.find('id="%s"' % pid)
        if i < 0:
            continue
        j = h.find('holes-table-panel', i + 10)
        seg = h[i:j if j > 0 else i + 20000]
        filas = {}
        for tr in re.findall(r'<tr>(.*?)</tr>', seg, re.S):
            c = numeros(tr)
            if c and c[0] in ('Par', 'Hdcp', 'Metros'):
                v = c[1:10] + c[11:20]          # sin IDA ni VUELTA ni TOTAL
                filas[c[0]] = [int(x) if x.isdigit() else None for x in v]
        vc = re.search(r'Vc:\s*([\d.,]+)', seg)
        vs = re.search(r'Vs:\s*(\d+)', seg)
        m = re.match(r'\s*(.*?)\s*-\s*([A-ZÁÉÍÓÚÑ ]+?)\s*\((M|F)\)', H.unescape(titulo))
        if not m or 'Par' not in filas:
            continue
        out.append({'recorrido': m.group(1), 'barra': m.group(2).strip().capitalize(), 'sexo': m.group(3),
                    'par': filas.get('Par'), 'hcp': filas.get('Hdcp'), 'metros': filas.get('Metros'),
                    'vc': float(vc.group(1).replace(',', '.')) if vc else None, 'vs': int(vs.group(1)) if vs else None})
    return out


def a_campos(campo, paneles):
    """Filas de hoyos y de slope para campos.json, con las barras de caballeros (Rojas de señoras si no hay)."""
    if not paneles:
        return [], []
    rec = RECORRIDO.get(campo)
    rec = next((p['recorrido'] for p in paneles if rec and rec.upper() in p['recorrido'].upper()), paneles[0]['recorrido'])
    ps = [p for p in paneles if p['recorrido'] == rec]
    elegidos = {}
    for p in ps:
        if p['sexo'] == 'M' or p['barra'] not in elegidos:
            if p['barra'] not in elegidos or p['sexo'] == 'M':
                elegidos[p['barra']] = p
    hoyos, slope = [], []
    for barra, p in elegidos.items():
        cb = f'{campo}-{barra}'
        for k in range(18):
            hoyos.append({'hoyo': k + 1, 'metros': p['metros'][k], 'par': p['par'][k], 'handicap': p['hcp'][k],
                          'barras': barra, 'campo': campo, 'campoBarra': cb})
        slope.append({'campo': campo, 'barras': barra, 'campoBarra': cb, 'parTotal': sum(p['par']),
                      'valorCampoTotal': p['vc'], 'valorSlopeTotal': p['vs']})
    return hoyos, slope, rec


def main(args):
    aplicar = '--aplicar' in args
    args = [a for a in args if a != '--aplicar']
    if args and args[0] == '--buscar':
        sm = bajar('https://rfegolf.es/club-sitemap.xml')
        for s in re.findall(r'<loc>https://rfegolf.es/club/([^<]+)</loc>', sm):
            if args[1].lower() in s:
                print(s)
        return
    nombres = list(CLUBES) if args and args[0] == '--todos' else args
    datos = json.loads(CAMPOS.read_text(encoding='utf-8'))
    for campo in nombres:
        if campo not in CLUBES:
            print(f'{campo}: no está en CLUBES (añadir su slug; --buscar para encontrarlo)')
            continue
        hoyos, slope, rec = a_campos(campo, leer(CLUBES[campo]))
        if not hoyos:
            print(f'{campo}: la ficha no trae tarjeta')
            continue
        antes = {(h['barras'], h['hoyo']): h for h in datos['hoyos'] if h['campo'] == campo}
        dif = sum(1 for h in hoyos if antes.get((h['barras'], h['hoyo'])) != h)
        print(f"{campo} ({CLUBES[campo]}, recorrido {rec}): barras {', '.join(s['barras'] + ' ' + str(s['parTotal']) + ' ' + str(s['valorCampoTotal']) + '/' + str(s['valorSlopeTotal']) for s in slope)}"
              f" · {len(antes)} hoyos antes, {dif} cambian")
        if aplicar:
            datos['hoyos'] = [h for h in datos['hoyos'] if h['campo'] != campo] + hoyos
            datos['slope'] = [s for s in datos['slope'] if s['campo'] != campo] + slope
    if aplicar:
        CAMPOS.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding='utf-8')
        print('Escrito', CAMPOS.relative_to(RAIZ))
    else:
        print('(simulación: --aplicar para escribir)')


if __name__ == '__main__':
    main(sys.argv[1:])
