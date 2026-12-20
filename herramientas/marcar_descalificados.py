"""Marca jugadores descalificados en clasificacion_<año>.json (``descalificado: true`` y ``motivoDescalificacion``).

Origen (2026-12-20): la pestaña «Descalificados» de los Excel de la Liga (carpeta de OneDrive de Álvaro,
``Liga Cuartilla\\<año>\\2021 Todas Dimensiones.xlsx``) y las decisiones del comité de competición. Los
descalificados ya tenían puesto 0 y 0 puntos; solo faltaba decir por qué, para que la ficha del torneo no
los enseñe como «0 pts». No cambia puestos ni puntos.

Uso: python herramientas/marcar_descalificados.py "2021:1:Javier Cervera:No entregar tarjeta" ... [--aplicar]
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
ap.add_argument('casos', nargs='+', help='"año:torneo:Nombre:motivo"')
ap.add_argument('--aplicar', action='store_true')
a = ap.parse_args()

por_anio = {}
for c in a.casos:
    anio, torneo, nombre, motivo = c.split(':', 3)
    por_anio.setdefault(int(anio), []).append((f'{anio}:{torneo}', nombre, motivo))
for anio, casos in por_anio.items():
    nombre_f = f'clasificacion_{anio}.json'
    crudo = ct.leer_crudo(nombre_f)
    if ct.volcar(json.loads(crudo), crudo) != crudo.rstrip('\n'):
        sys.exit(f'FORMATO: {nombre_f} no se reproduce byte a byte')
    clas = json.loads(crudo)
    for tid, nombre, motivo in casos:
        filas = [r for r in clas if r['idTorneo'] == tid and r['idTempJugador'].split(':', 1)[1] == nombre]
        if len(filas) != 1:
            sys.exit(f'{tid} {nombre}: {len(filas)} filas')
        r = filas[0]
        if r.get('puntos') or r.get('posicionTorneo'):
            sys.exit(f'{tid} {nombre}: tiene puesto {r.get("posicionTorneo")} y {r.get("puntos")} puntos; no previsto')
        r['descalificado'], r['motivoDescalificacion'] = True, motivo
        print(f'{tid} {nombre}: descalificado ({motivo}); neto {r.get("neto")}')
    if a.aplicar:
        ct.escribir_json(nombre_f, clas, crudo)
print('Escrito.' if a.aplicar else 'SIMULACION: repetir con --aplicar.')
