"""Corrige el bruto de un hoyo y, si hace falta, el hándicap de una tarjeta ya cargada de un torneo regular.

Rehace el neto del hoyo con el tope de Medal + 4 (min(bruto − golpes recibidos, par + 4)), los totales de la
tarjeta y la fila de clasificacion_<año>.json. Para si la corrección cambia el orden de los socios en el torneo
(habría que repartir otros puntos) o si el torneo tiene equipos (no previsto). Para una Final ya cargada:
completar_final_cargada.py.

Caso de origen (2026-12-20): José Antonio Santana en 2023:7 (Valdecañas) tenía HJ 0 y hcp 0 (la exportación
del torneo da 26,2 y 31) y el hoyo 6 vacío; GameBook (Álvaro): 9 golpes.

Uso: python herramientas/corregir_tarjeta.py --temp 2023 --torneo 7 --jugador "Jose Antonio Santana" \
        --hoyo 6 --bruto 9 [--hj 31 --hcp 26.2] [--aplicar]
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
ap.add_argument('--temp', type=int, required=True)
ap.add_argument('--torneo', type=int, required=True)
ap.add_argument('--jugador', required=True)
ap.add_argument('--hoyo', required=True)
ap.add_argument('--bruto', type=int, required=True)
ap.add_argument('--hj', type=int)
ap.add_argument('--hcp', type=float)
ap.add_argument('--aplicar', action='store_true')
a = ap.parse_args()
T, N, tid = a.temp, a.torneo, f'{a.temp}:{a.torneo}'

if os.path.exists(os.path.join(ct.DATOS, f'equipos_clasificacion_{T}.json')):
    eqc = json.loads(ct.leer_crudo(f'equipos_clasificacion_{T}.json'))
    if any(e['idTorneo'] == tid for e in eqc['clasificacion']):
        sys.exit(f'{tid} tiene equipos: no previsto, rehacer también su clasificación por equipos')
nombres = {'t': f'tarjetas_{T}.json', 'c': f'clasificacion_{T}.json'}
crudo = {k: ct.leer_crudo(v) for k, v in nombres.items()}
for k, v in nombres.items():
    if ct.volcar(json.loads(crudo[k]), crudo[k]) != crudo[k].rstrip('\r\n'):
        sys.exit(f'FORMATO: {v} no se reproduce byte a byte')
tarj, clas = json.loads(crudo['t']), json.loads(crudo['c'])
t = next(x for x in tarj if x['ntorn'] == N and x['nombre'] == a.jugador)
r = next(x for x in clas if x['idTorneo'] == tid and x['idTempJugador'].split(':', 1)[1] == a.jugador)
cal = {c['id']: c for c in ct.leer_json('calendario.json')}
torneo = cal[tid]
if torneo.get('tipoTorneo') == 1:
    sys.exit('Es una Final: usar completar_final_cargada.py')

hj = a.hj if a.hj is not None else int(t['hcpJ'])
indice = {h['hoyo']: h['handicap'] for h in ct.leer_json('campos.json')['hoyos']
          if h['campo'] == torneo['campo'] and h['barras'] == torneo['barras']}
if sorted(indice) != list(range(1, 19)):
    sys.exit(f"Sin la tarjeta de {torneo['campo']} {torneo['barras']} en campos.json")
recibe = lambda hoyo: hj // 18 + (1 if indice[hoyo] <= hj % 18 else 0)
# los golpes recibidos guardados han de casar con el índice y el HJ en los hoyos sin tope
for k, h in t['hoyos'].items():
    if k != a.hoyo and h['b'] and h['n'] < h['p'] + 4 and h['b'] - h['n'] != recibe(int(k)):
        sys.exit(f'Hoyo {k}: recibe {h["b"] - h["n"]} y con HJ {hj} e índice {indice[int(k)]} serían {recibe(int(k))}')
h = t['hoyos'][a.hoyo]
antes = dict(h)
h['b'] = a.bruto
h['n'] = min(a.bruto - recibe(int(a.hoyo)), h['p'] + 4)
h['c'] = ct.categoria(h['b'] - h['p'])
d = ct.derivar(t['hoyos'], t['parTotal'])
for k, v in d.items():
    if k in t and k not in ('p3', 'p4', 'p5'):
        t[k] = v
t['hcpJ'] = float(hj) if isinstance(t.get('hcpJ'), float) else hj
if a.hcp is not None:
    t['hcp'] = a.hcp
    r['handicapReal'] = a.hcp
r['handicapJuego'] = hj
r['bruto'], r['neto'] = d['total'], d['netoTotal']
r['difBruto'], r['difNeto'] = d['total'] - r['par'], d['netoTotal'] - r['par']
if r.get('stab') is not None:
    r['stab'] = sum(max(0, 2 + x['p'] - x['n']) for x in t['hoyos'].values())
print(f"{a.jugador} {tid} hoyo {a.hoyo}: bruto {antes['b']} → {h['b']}, neto {antes['n']} → {h['n']} "
      f"(recibe {recibe(int(a.hoyo))}, par {h['p']}); HJ {hj}; total {d['total']}, neto {d['netoTotal']}")

# el orden de los socios con puesto no puede cambiar
socios = sorted((x for x in clas if x['idTorneo'] == tid and x.get('rankingSocios')), key=lambda x: x['rankingSocios'])
for x, y in zip(socios, socios[1:]):
    if x['neto'] > y['neto']:
        sys.exit(f"El orden cambia: {x['idTempJugador']} ({x['neto']}) por delante de {y['idTempJugador']} ({y['neto']})")
print('Orden de los socios del torneo: sin cambios')
if not a.aplicar:
    sys.exit('SIMULACION: repetir con --aplicar.')
for k, obj in (('t', tarj), ('c', clas)):
    ct.escribir_json(nombres[k], obj, crudo[k])
print('Escrito.')
spec = importlib.util.spec_from_file_location('estadisticas', os.path.join(REPO, 'herramientas', 'estadisticas.py'))
est = importlib.util.module_from_spec(spec)
spec.loader.exec_module(est)
est.main(True)
