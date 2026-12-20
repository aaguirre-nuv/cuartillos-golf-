"""Completa una Final ya cargada sin la ventaja (2024): corrige golpes de una tarjeta si hace falta y añade
los golpes de ventaja y los puestos, con los mismos campos que pone cargar_torneo.py en una Final.

Hecho para la Final de 2024 (2024:11), cargada en su día solo con el resultado del día
(docs/historia-de-la-final.md). Álvaro, 2026-12-20: la ventaja es 100 puntos = 1 golpe, con redondeo
(contrastado con GameBook), y la tarjeta de David Sequera tiene 7 en el hoyo 8, no 6 (foto de GameBook).

  --corregir "Nombre:hoyo:bruto"  (repetible) cambia el bruto de un hoyo; el neto del hoyo se rehace con
                                  los golpes que recibía (bruto − neto de antes) y el tope de par + 4.
Golpes de ventaja: de clas_matrix_<año>.json, int(total/100 + 0.5), como cargar_torneo.py.
Puestos (criterio de docs/desempates.md, el de cargar_torneo.py):
  posicionDia                    el torneo del día: neto, HJ más bajo, últimos 9-12-15-16-17 netos.
  posicionTorneo, rankingSocios, rankingGeneral (si está), clasificacionGeneral y el rk de la tarjeta:
                                 la clasificación final, con el neto menos la ventaja y el mismo desempate.
Equipos: en 2024 la Final puntuó en bruto (promedioDifPar de los 2 mejores difPar, sin asistencia); se
rehace el promedio del equipo tocado y para si cambia el orden (habría que repartir otros puntos).

Uso: python herramientas/completar_final_cargada.py --temp 2024 --corregir "David Sequera:8:7" [--aplicar]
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
ap.add_argument('--torneo', type=int, default=11)
ap.add_argument('--corregir', action='append', default=[])
ap.add_argument('--aplicar', action='store_true')
a = ap.parse_args()
T, N = a.temp, a.torneo
tid = f'{T}:{N}'
nombres = {'t': f'tarjetas_{T}.json', 'c': f'clasificacion_{T}.json', 'e': f'equipos_clasificacion_{T}.json',
           'm': f'clas_matrix_{T}.json'}
crudo = {k: ct.leer_crudo(v) for k, v in nombres.items()}
for k, v in nombres.items():
    if ct.volcar(json.loads(crudo[k]), crudo[k]) != crudo[k].rstrip('\n'):
        sys.exit(f'FORMATO: {v} no se reproduce byte a byte; no se escribe nada')
tarj, clas, eqc, matriz = (json.loads(crudo[k]) for k in 'tcem')
cal = ct.leer_json('calendario.json')
torneo = next(c for c in cal if c['id'] == tid)
if torneo['tipoTorneo'] != 1:
    sys.exit(f'{tid} no es una Final')
par_total = torneo['parTotal']
tj = {t['nombre']: t for t in tarj if t['ntorn'] == N}
cl = {r['idTempJugador'].split(':', 1)[1]: r for r in clas if r['idTorneo'] == tid}
if any(r.get('golpesVentaja') is not None for r in cl.values()):
    sys.exit(f'{tid} ya tiene golpes de ventaja')


def stab(hoyos):
    return sum(max(0, 2 + h['p'] - h['n']) for h in hoyos.values())


# ---- 1. correcciones de tarjeta
for c in a.corregir:
    nom, hoyo, bruto = c.rsplit(':', 2)
    t, r = tj[nom], cl[nom]
    h = t['hoyos'][hoyo]
    if h['n'] >= h['p'] + 4:
        sys.exit(f'{nom} hoyo {hoyo} estaba al tope de par + 4: no se saben sus golpes recibidos')
    recibe = h['b'] - h['n']
    if r.get('stab') is not None and r['stab'] != stab(t['hoyos']):
        sys.exit(f'{nom}: el stableford guardado ({r["stab"]}) no es el de su tarjeta ({stab(t["hoyos"])})')
    antes = (h['b'], h['n'], t['total'], t['netoTotal'])
    h['b'] = int(bruto)
    h['n'] = min(h['b'] - recibe, h['p'] + 4)
    h['c'] = ct.categoria(h['b'] - h['p'])
    d = ct.derivar(t['hoyos'], t['parTotal'])
    for k, v in d.items():
        if k in t and k not in ('p3', 'p4', 'p5'):
            t[k] = v
    r['bruto'], r['neto'] = d['total'], d['netoTotal']
    r['difBruto'], r['difNeto'] = d['total'] - par_total, d['netoTotal'] - par_total
    if r.get('stab') is not None:
        r['stab'] = stab(t['hoyos'])
    if r.get('netoEquipos') is not None:
        r['netoEquipos'] = d['netoTotal']
    print(f'{nom} hoyo {hoyo}: bruto {antes[0]} → {h["b"]}, neto {antes[1]} → {h["n"]}; '
          f'total {antes[2]} → {t["total"]}, neto {antes[3]} → {t["netoTotal"]}, stab {r.get("stab")}')
    # equipos del día (2024: en bruto)
    for e in eqc['clasificacion']:
        if e['idTorneo'] != tid:
            continue
        for j in e['jugadores']:
            if j['nombre'] == nom:
                j['total'], j['difPar'] = d['total'], d['total'] - par_total
                if 'promedioDifPar' not in e:
                    sys.exit('Equipos de esta Final sin promedioDifPar: formato no previsto')
                mejores = sorted(x['difPar'] for x in e['jugadores'])[:2]
                print(f"  Equipo {e['idTempEquipo']}: promedioDifPar {e['promedioDifPar']} → {sum(mejores) / len(mejores)}")
                e['promedioDifPar'] = sum(mejores) / len(mejores)
                e['jugadores'].sort(key=lambda x: x['difPar'])
dia_eq = sorted((e for e in eqc['clasificacion'] if e['idTorneo'] == tid), key=lambda e: e['ranking'])
if [e['promedioDifPar'] for e in dia_eq] != sorted(e['promedioDifPar'] for e in dia_eq):
    sys.exit('El orden de los equipos del día cambia: repartir sus puntos a mano, no previsto')

# ---- 2. ventaja y puestos
ventaja = {r['jugador']: (0 if r.get('sinEquipo') else int(r['total'] / 100 + 0.5)) for r in matriz}
filas = []
for nom, r in cl.items():
    if r.get('noClasificado') or r.get('tipoParticipacion') != 'Si':
        sys.exit(f'{nom}: no clasificado o invitado en {tid}, caso no previsto')
    netos = {int(k): v['n'] for k, v in tj[nom]['hoyos'].items()}
    clave = ct.clave_desempate(r['neto'], r['handicapJuego'], netos)
    gv = ventaja.get(nom, 0)
    filas.append(dict(nom=nom, r=r, t=tj[nom], gv=gv, dia=clave, fin=(r['neto'] - gv,) + clave[1:]))
for campo in ('dia', 'fin'):
    orden = sorted(filas, key=lambda f: f[campo])
    for x, y in zip(orden, orden[1:]):
        if x[campo] == y[campo]:
            sys.exit(f'Empate total ({campo}) entre {x["nom"]} y {y["nom"]}: sorteo, preguntar')
    for i, f in enumerate(orden, 1):
        f['pos_' + campo] = i
print(f'\n{"fin":>3} {"día":>3}  {"jugador":<28} {"HJ":>3} {"neto":>4} {"vent":>4} {"final":>5}')
for f in sorted(filas, key=lambda f: f['pos_fin']):
    r, t = f['r'], f['t']
    print(f"{f['pos_fin']:>3} {f['pos_dia']:>3}  {f['nom']:<28} {r['handicapJuego']:>3} {r['neto']:>4} {f['gv']:>4} {r['neto'] - f['gv']:>5}")
    r['golpesVentaja'], r['netoFinal'] = f['gv'], r['neto'] - f['gv']
    r['posicionDia'] = f['pos_dia']
    r['posicionTorneo'] = r['rankingSocios'] = r['clasificacionGeneral'] = f['pos_fin']
    if 'rankingGeneral' in r:
        r['rankingGeneral'] = f['pos_fin']
    t['rk'], t['golpesVentaja'], t['netoFinal'] = f['pos_fin'], f['gv'], r['neto'] - f['gv']
campeon = min(filas, key=lambda f: f['pos_fin'])
print(f"\nCAMPEÓN DE LA LIGA {T}: {campeon['nom']} ({campeon['r']['neto']} − {campeon['gv']} = {campeon['r']['netoFinal']})")

if not a.aplicar:
    print('\nSIMULACION: no se ha escrito nada. Repetir con --aplicar.')
    sys.exit(0)
for k, obj in (('t', tarj), ('c', clas), ('e', eqc)):
    ct.escribir_json(nombres[k], obj, crudo[k])
print('Escrito.')
spec = importlib.util.spec_from_file_location('estadisticas', os.path.join(REPO, 'herramientas', 'estadisticas.py'))
est = importlib.util.module_from_spec(spec)
spec.loader.exec_module(est)
est.main(True)
