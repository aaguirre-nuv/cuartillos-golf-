"""Resultado de una Final del circuito con los golpes de ventaja (100 puntos de liga = 1 golpe).

Sirve para revisar una Final antigua antes de cargarla (docs/historia-de-la-final.md): lista, por socio,
el hándicap de juego, el neto del día, los golpes de ventaja y el neto final, ordenado como se decide
el campeón (neto final; a igualdad, hándicap de juego más bajo, docs/desempates.md).

Neto del día:
  --resultados <xlsx>  exportación «Resultados HANDICAP» del torneo (columnas Licencia, HCPG, Neto Total).
  sin --resultados     el `neto` de clasificacion_<año>.json del T11 (torneo ya cargado).
Golpes de ventaja:
  siempre se calculan con `total` de clas_matrix_<año>.json (redondeo: 850 → 9, 849 → 8);
  --golpes <xlsx>      además, los de un Excel «Mote | GolpesFinal» para compararlos (manda el del Excel).

Uso: python -I herramientas/final_con_ventaja.py --temp 2025 --resultados <xlsx> [--golpes <xlsx>]
Solo lee. Los Excel viven fuera del repo (carpeta de OneDrive de Álvaro).
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extraer_textos import xlsx  # noqa: E402  (lector mínimo de .xlsx, sin openpyxl)

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
DATOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'datos')


def J(f):
    return json.load(open(os.path.join(DATOS, f), encoding='utf8'))


def filas(ruta):
    """Filas de la primera hoja como listas de valores (el lector deja fuera las celdas vacías)."""
    out = []
    for l in xlsx(ruta).split('\n'):
        if l.startswith('## hoja:'):
            if out:
                break
            continue
        out.append(l.split(' | '))
    return out


ap = argparse.ArgumentParser()
ap.add_argument('--temp', type=int, required=True)
ap.add_argument('--resultados')
ap.add_argument('--golpes')
a = ap.parse_args()

jug = [r for r in J('jugadores.json') if r.get('temporada') == a.temp]
por_lic = {r['licencia']: r for r in jug if r.get('licencia')}
por_mote = {(r.get('mote') or '').strip().lower(): r for r in jug}
pts = {r['jugador']: r.get('total') or 0 for r in J(f'clas_matrix_{a.temp}.json')}
golpes_pts = {n: int(t / 100 + 0.5) for n, t in pts.items()}

golpes_xl = {}
if a.golpes:
    for f in filas(a.golpes)[1:]:
        if len(f) >= 2 and f[1].strip().lstrip('-').isdigit():
            r = por_mote.get(f[0].strip().lower())
            golpes_xl[r['nombre'] if r else '¿' + f[0] + '?'] = int(f[1])

dia = []  # (nombre, hj, neto, socio)
if a.resultados:
    fs = filas(a.resultados)
    cab = fs[0]
    i_lic, i_hj, i_neto, i_nom = cab.index('Licencia'), cab.index('HCPG'), cab.index('Neto Total'), cab.index('Nombre')
    for f in fs[1:]:
        if len(f) <= i_neto or not f[i_neto].strip().isdigit():
            continue
        r = por_lic.get(f[i_lic])
        socio = bool(r) and r.get('tipoParticipacion') != 'Inv'
        dia.append((r['nombre'] if r else f[i_nom], float(f[i_hj]), int(f[i_neto]), socio))
else:
    ids = {t['id'] for t in J('calendario.json') if str(t.get('id', '')).startswith(f'{a.temp}:') and t.get('nTorneo') == 11}
    for r in J(f'clasificacion_{a.temp}.json'):
        if r.get('idTorneo') in ids and r.get('neto'):
            dia.append((r['idTempJugador'].split(':', 1)[1], float(r.get('handicapJuego') or 0), int(r['neto']),
                        r.get('tipoParticipacion') != 'Inv'))

lista = []
for n, hj, neto, socio in dia:
    g = golpes_xl.get(n, golpes_pts.get(n, 0)) if socio else 0
    lista.append((neto - g, hj, n, neto, g, golpes_pts.get(n), golpes_xl.get(n), pts.get(n), socio))
lista.sort(key=lambda x: (not x[8], x[0], x[1]))

print(f'Final {a.temp}: {sum(1 for x in lista if x[8])} socios, {sum(1 for x in lista if not x[8])} no socios')
print('Pos | Jugador | HJ | Neto | Golpes | Neto final | (puntos liga → golpes; golpes del Excel)')
pos = 0
for k, x in enumerate(lista):
    nf, hj, n, neto, g, gp, gx, p, socio = x
    if socio:
        pos += 1
        aviso = '' if gx is None or gx == gp else f'  ← el Excel dice {gx}, por puntos {gp}'
        print(f'{pos:>3} | {n} | {hj:g} | {neto} | −{g} | {nf} | ({p} → {gp}; {gx if gx is not None else "–"}){aviso}')
    else:
        print(f'  – | {n} (no socio) | {hj:g} | {neto}')
sin = [n for n in golpes_xl if n not in {x[2] for x in lista}]
if sin:
    print('Con golpes en el Excel pero sin resultado ese día:', ', '.join(sin))
