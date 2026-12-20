"""Golpes de ventaja (100 puntos = 1 golpe, redondeo normal) de 2024 y 2025 con clas_matrix del repo,
y para 2024 el resultado de la Final con y sin ventaja.

Uso: python -I ventaja_por_puntos.py <carpeta datos/>
"""
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
d = sys.argv[1]
J = lambda f: json.load(open(os.path.join(d, f), encoding='utf8'))
for anio in (2024, 2025):
    mx = J(f'clas_matrix_{anio}.json')
    print(f'\n=== {anio}: claves de clas_matrix {sorted(mx[0].keys())[:14]}')
    tops = sorted(mx, key=lambda r: -(r.get('total') or 0))[:8]
    for r in tops:
        tot = r.get('total') or 0
        print(f'  {r.get("jugador")}: {tot} pts -> {int(tot / 100 + 0.5)} golpes (sin descartes)')
    if anio == 2024:
        cl = [r for r in J('clasificacion_2024.json') if r.get('idTorneo') == '2024:11']
        g = {r['jugador']: int((r.get('total') or 0) / 100 + 0.5) for r in mx}
        filas = []
        for r in cl:
            n = r['idTempJugador'].split(':', 1)[1]
            if r.get('neto'):
                filas.append((r['neto'] - g.get(n, 0), r['neto'], g.get(n, 0), n, r.get('clasificacionGeneral')))
        print('  Final 2024 con ventaja calculada (neto - golpes | neto | golpes | jugador | puesto en el repo):')
        for f in sorted(filas)[:8]:
            print('   ', f)
