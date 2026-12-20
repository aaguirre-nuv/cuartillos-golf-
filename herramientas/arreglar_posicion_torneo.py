"""Rehace ``posicionTorneo`` en temporadas donde no guarda el puesto del torneo (2024 y 2025).

Medido el 2026-12-20: en 2021-2023 ``posicionTorneo`` es igual a ``rankingSocios`` en todas las filas; en
2024 y 2025 solo en unas pocas (parece el puesto dentro del equipo), y la ficha del torneo de la app ordena
y numera por ese campo (T5 de 2024: tres «1º» y el ganador, Juan Sanz, octavo). ``rankingSocios`` sí está
bien (sin saltos de neto). En esas temporadas no hay invitados ni no clasificados, así que el puesto del
torneo es ``rankingSocios``; el guion para si encuentra alguno. No toca las Finales (2024:11 y 2025:11),
que ya llevan el puesto final con la ventaja.

Uso: python herramientas/arreglar_posicion_torneo.py --temp 2024 --temp 2025 [--aplicar]
"""
import argparse
import importlib.util
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('cargar', os.path.join(REPO, 'herramientas', 'cargar_torneo.py'))
ct = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ct)

ap = argparse.ArgumentParser()
ap.add_argument('--temp', type=int, action='append', required=True)
ap.add_argument('--aplicar', action='store_true')
a = ap.parse_args()
finales = {c['id'] for c in ct.leer_json('calendario.json') if c.get('tipoTorneo') == 1}

for T in a.temp:
    nombre = f'clasificacion_{T}.json'
    crudo = ct.leer_crudo(nombre)
    if ct.volcar(json.loads(crudo), crudo) != crudo.rstrip('\n'):
        sys.exit(f'FORMATO: {nombre} no se reproduce byte a byte')
    clas = json.loads(crudo)
    cambios = 0
    for r in clas:
        if r['idTorneo'] in finales:
            continue
        if r.get('tipoParticipacion') != 'Si' or r.get('noClasificado') or not r.get('rankingSocios'):
            sys.exit(f"{r['id']}: invitado, no clasificado o sin rankingSocios; caso no previsto")
        if r['posicionTorneo'] != r['rankingSocios']:
            r['posicionTorneo'] = r['rankingSocios']
            cambios += 1
    print(f'{T}: {cambios} filas con posicionTorneo cambiado a rankingSocios')
    if a.aplicar:
        ct.escribir_json(nombre, clas, crudo)
if not a.aplicar:
    print('SIMULACION: no se ha escrito nada. Repetir con --aplicar.')
