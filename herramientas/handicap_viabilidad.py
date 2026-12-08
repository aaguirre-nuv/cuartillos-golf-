"""DESCARTADO por Álvaro el 2026-12-08 (no se calcula nada; ver docs/fuentes-rfeg.md). Prueba de viabilidad (2026-12-08): ¿se puede calcular el diferencial WHS de cada tarjeta con lo que hay en datos/? Uso: python herramientas/handicap_viabilidad.py <raíz del repo>"""
import json, glob, collections, sys

R = sys.argv[1]
cal = {(c['temporada'], c['nTorneo']): c for c in json.load(open(f'{R}/datos/calendario.json', encoding='utf-8'))}
slope = {s['campoBarra']: s for s in json.load(open(f'{R}/datos/campos.json', encoding='utf-8'))['slope']}
campos_slope = sorted({s['campo'] for s in slope.values()})

cont = collections.Counter()
sin_campo = collections.Counter()
por_temp = collections.defaultdict(lambda: collections.Counter())
for f in sorted(glob.glob(f'{R}/datos/tarjetas_*.json')):
    for t in json.load(open(f, encoding='utf-8')):
        cont['tarjetas'] += 1
        pt = por_temp[t['temp']]
        pt['tarjetas'] += 1
        c = cal.get((t['temp'], t['ntorn']))
        if not c:
            cont['sin calendario'] += 1; continue
        hoyos = t.get('hoyos') or {}
        if len(hoyos) != 18:
            cont[f'hoyos={len(hoyos)}'] += 1; pt['no18'] += 1
        cb = f"{c['campo']}-{c['barras']}"
        s = slope.get(cb)
        if not s:
            sin_campo[cb] += 1; cont['sin slope'] += 1; pt['sinslope'] += 1; continue
        if t.get('hcp') is None or t.get('hcpJ') is None:
            cont['sin hcp'] += 1; continue
        ch = t['hcp'] * s['valorSlopeTotal'] / 113 + s['valorCampoTotal'] - s['parTotal']
        hj95 = round(0.95 * ch)
        cuadra = hj95 == t['hcpJ']
        cont['calculable'] += 1; pt['calculable'] += 1
        if cuadra:
            cont['HJ cuadra (95%)'] += 1; pt['cuadra'] += 1
        elif round(ch) == t['hcpJ']:
            cont['HJ cuadra (100%)'] += 1; pt['cuadra100'] += 1
        else:
            cont['HJ no cuadra'] += 1; pt['nocuadra'] += 1

print(dict(cont))
print('campo-barra sin slope:', dict(sin_campo))
for k in sorted(por_temp):
    print(k, dict(por_temp[k]))
