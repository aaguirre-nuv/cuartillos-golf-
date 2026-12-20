"""Resume la Final de cada temporada según los datos del repo (calendario y clasificación).

Uso: python -I finales_por_temporada.py <carpeta datos/>
"""
import json
import os
import sys
from collections import Counter

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
d = sys.argv[1]
cal = json.load(open(os.path.join(d, 'calendario.json'), encoding='utf8'))
cal = cal.get('torneos', cal) if isinstance(cal, dict) else cal
for anio in range(2021, 2027):
    ts = [t for t in cal if str(t.get('temporada', t.get('id', ''))).startswith(str(anio))]
    print(f'\n=== {anio}: {len(ts)} torneos; tipos {dict(Counter(t.get("tipoTorneo") for t in ts))}')
    for t in ts:
        if t.get('tipoTorneo') not in (None, 0, 2) or t is ts[-1]:
            extra = {k: t[k] for k in ('urlGolfDirectoFinalR2', 'dobleVuelta') if t.get(k)}
            print(f'  T{t.get("nTorneo")} {t.get("fecha")} {t.get("campo")} tipo={t.get("tipoTorneo")} jugado={t.get("jugado")} {extra}')
    p = os.path.join(d, f'clasificacion_{anio}.json')
    if not os.path.exists(p):
        continue
    cl = json.load(open(p, encoding='utf8'))
    fin = [t for t in ts if t.get('tipoTorneo') == 1]
    for t in fin:
        rs = [r for r in cl if r.get('idTorneo') == t['id']]
        con = [r for r in rs if r.get('golpesVentaja')]
        gen = [r for r in rs if r.get('clasificacionGeneral') is not None]
        print(f'  Final {t["id"]}: {len(rs)} filas; con golpesVentaja {len(con)}; con clasificacionGeneral {len(gen)}')
        top = sorted(rs, key=lambda r: (r.get('clasificacionGeneral') or r.get('rankingSocios') or 999))[:4]
        for r in top:
            print('   ', {k: r.get(k) for k in ('idTempJugador', 'neto', 'golpesVentaja', 'netoFinal', 'rankingSocios', 'clasificacionGeneral', 'puntos')})
    tipos = Counter(r.get('idTorneo') for r in cl)
    print(f'  puntos por torneo en la última jornada: ', end='')
    if ts:
        u = ts[-1]['id']
        print(sorted((r.get('puntos') or 0 for r in cl if r.get('idTorneo') == u), reverse=True)[:5])
