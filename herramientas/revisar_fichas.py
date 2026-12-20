"""Revisa las fichas de los torneos de una temporada: puestos únicos y seguidos, sin saltos de neto, empates
resueltos por HJ más bajo y puntos según la escala. Uso: python -I herramientas/revisar_fichas.py datos <año>. Creado el 2026-12-20 tras arreglar posicionTorneo de 2024 y 2025 (docs/historia-de-la-final.md); los puntos fuera de escala de 2024 son las incorporaciones y rarezas de docs/incorporacion-de-socios.md"""
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
d, a = sys.argv[1], int(sys.argv[2])
ESC = {2: [500, 300, 190, 135, 110, 100, 90, 85, 80, 75, 70, 65, 60, 57, 55, 53, 51, 49, 47, 45, 44, 43],
       3: [600, 330, 210, 150, 120, 110, 100, 94, 88, 82, 77, 72, 68, 64, 61, 59, 57, 55, 53, 51, 50, 49]}
cal = {c['id']: c for c in json.load(open(os.path.join(d, 'calendario.json'), encoding='utf8'))}
cl = json.load(open(os.path.join(d, f'clasificacion_{a}.json'), encoding='utf8'))
nom = lambda r: r['idTempJugador'].split(':', 1)[1]
res = lambda r: r.get('netoFinal') if r.get('netoFinal') is not None else r['neto']
for n in range(1, 12):
    t = cal.get(f'{a}:{n}')
    if not t:
        continue
    rs = sorted([r for r in cl if r['idTorneo'] == t['id']], key=lambda r: r['posicionTorneo'] or 999)
    if not rs:
        print(f"T{n} {t['campo']}: sin filas")
        continue
    pos = [r['posicionTorneo'] for r in rs]
    saltos = [(nom(x), nom(y)) for x, y in zip(rs, rs[1:]) if res(x) > res(y)]
    emp = [(nom(x), nom(y)) for x, y in zip(rs, rs[1:]) if res(x) == res(y) and x['handicapJuego'] > y['handicapJuego']]
    esc = ESC.get(t['tipoTorneo'])
    malp = [(nom(r), r['posicionTorneo'], r['puntos']) for r in rs
            if esc and r['posicionTorneo'] <= len(esc) and r['puntos'] != esc[r['posicionTorneo'] - 1]]
    fuera = [(nom(r), r['posicionTorneo'], r['puntos']) for r in rs if esc and r['posicionTorneo'] > len(esc)]
    if fuera:
        print(f'   T{n}, puestos más allá de la escala (22): {fuera}')
    print(f"T{n} {t['campo']:<12} tipo {t['tipoTorneo']} · {len(rs)} jug · puestos 1..{len(rs)} seguidos: "
          f"{pos == list(range(1, len(rs) + 1))} · saltos de neto: {saltos or 'no'} · empates mal por HJ: {emp or 'no'}"
          f" · puntos fuera de escala: {malp or 'no'}")
