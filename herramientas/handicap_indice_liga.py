"""DESCARTADO por Álvaro el 2026-12-08 (no se calcula nada; ver docs/fuentes-rfeg.md). Prueba (2026-12-08): índice WHS calculado solo con las vueltas de la liga frente al hándicap oficial del día. Uso: python herramientas/handicap_indice_liga.py <raíz del repo>"""
import json, glob, collections, sys, statistics

R = sys.argv[1]
cal = {(c['temporada'], c['nTorneo']): c for c in json.load(open(f'{R}/datos/calendario.json', encoding='utf-8'))}
slope = {s['campoBarra']: s for s in json.load(open(f'{R}/datos/campos.json', encoding='utf-8'))['slope']}

# Tabla WHS: nº de vueltas -> (cuántas mejores, ajuste)
TABLA = {3: (1, -2), 4: (1, -1), 5: (1, 0), 6: (2, -1), 7: (2, 0), 8: (2, 0), 9: (3, 0), 10: (3, 0), 11: (3, 0),
         12: (4, 0), 13: (4, 0), 14: (4, 0), 15: (5, 0), 16: (5, 0), 17: (6, 0), 18: (6, 0), 19: (7, 0)}

def indice(difs):
    n = len(difs)
    if n < 3:
        return None
    k, aj = TABLA.get(n, (8, 0))
    return round(sum(sorted(difs)[:k]) / k + aj, 1)

vueltas = collections.defaultdict(list)  # licencia -> [(fecha, hcp oficial, diferencial)]
for f in sorted(glob.glob(f'{R}/datos/tarjetas_*.json')):
    for t in json.load(open(f, encoding='utf-8')):
        c = cal.get((t['temp'], t['ntorn']))
        s = c and slope.get(f"{c['campo']}-{c['barras']}")
        if not s or t.get('hcp') is None or not t.get('licencia'):
            continue
        ags = sum(min(h['b'], h['p'] + 2 + (h['b'] - h['n'])) for h in t['hoyos'].values())
        dif = 113 / s['valorSlopeTotal'] * (ags - s['valorCampoTotal'])
        vueltas[t['licencia']].append((t['fecha'], t['hcp'], dif))

gaps, n_jug = [], 0
ultimos = []
for lic, vs in vueltas.items():
    vs.sort()
    n_jug += 1
    for i in range(len(vs)):
        prev = [d for _, _, d in vs[max(0, i - 20):i]]
        ix = indice(prev)
        if ix is not None:
            gaps.append(ix - vs[i][1])
    ix_final = indice([d for _, _, d in vs[-20:]])
    if ix_final is not None:
        ultimos.append((lic, len(vs), vs[-1][0], vs[-1][1], ix_final))

print('jugadores con vueltas:', n_jug, '· comparaciones índice previo vs oficial del día:', len(gaps))
print('diferencia media (calculado - oficial): %.1f · mediana %.1f · desv. típica %.1f' % (
    statistics.mean(gaps), statistics.median(gaps), statistics.pstdev(gaps)))
print('dentro de ±2 golpes: %d%% · ±4: %d%%' % (100 * sum(abs(g) <= 2 for g in gaps) / len(gaps),
                                               100 * sum(abs(g) <= 4 for g in gaps) / len(gaps)))
recientes = [u for u in ultimos if u[2] >= '2025-06-01']
print('jugadores con vuelta desde 2025-06 y índice calculable:', len(recientes))
print('nº de vueltas por jugador (todas):', sorted(len(v) for v in vueltas.values())[::-1][:15], '...')
