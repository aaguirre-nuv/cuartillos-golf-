"""Compara el hándicap de los contactos del club en golfdirecto con el último que guardan nuestras tarjetas.

Entrada: la salida de la ruta de diagnóstico /diag/contactos del Worker (wrangler dev --remote --var
DIAGNOSTICO:1), guardada en privado/ (no se versiona). Solo lleva licencia, hándicap y fechas.
Uso: python herramientas/handicap_contactos_vs_tarjetas.py privado/golfdirecto-contactos-<fecha>.json
Medido por primera vez el 2026-12-08 (docs/fuentes-rfeg.md, «Prueba con el Worker»).
"""
import glob
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

d = json.load(open(sys.argv[1], encoding='utf-8'))
gd = {c['federated']['license']: c['federated'].get('hcpExact')
      for c in d['lista']['contactos'] if c.get('federated')}

ult = {}
for f in glob.glob(os.path.join(RAIZ, 'datos', 'tarjetas_*.json')):
    for t in json.load(open(f, encoding='utf-8')):
        lic = t.get('licencia')
        if lic and (lic not in ult or t['fecha'] > ult[lic][0]):
            ult[lic] = (t['fecha'], t['hcp'])

igual = distinto = sin = 0
filas = []
for lic, h in gd.items():
    if lic not in ult:
        sin += 1
        continue
    fecha, hc = ult[lic]
    if h is not None and abs(h - hc) < 0.05:
        igual += 1
    else:
        distinto += 1
        filas.append((fecha, hc, h))

print(f'contactos {len(gd)} · sin tarjeta {sin} · igual al último torneo {igual} · distinto {distinto}')
for fecha, hc, h in sorted(filas, reverse=True):
    print(f'  último torneo {fecha} hcp {hc} -> golfdirecto {h}')
