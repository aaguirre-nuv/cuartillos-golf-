"""Genera datos/palmares.json: el podio oficial de cada temporada del circuito interno, para la vista
#/palmares de app.html (historia del club, Álvaro 2026-12-20).

La historia se guarda tal como se proclamó, no recalculada con las reglas de hoy: cada temporada tiene su
regla (docs/historia-de-la-final.md) y aquí se dice cuál se aplica, de qué dato sale y si Álvaro la ha
confirmado. Lo que no está confirmado sale en la app como «pendiente de confirmar».

Uso: python herramientas/palmares.py [--aplicar]   (sin --aplicar enseña lo que escribiría)
"""
import argparse
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
DATOS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'datos')


def J(f):
    ruta = os.path.join(DATOS, f)
    return json.load(open(ruta, encoding='utf-8')) if os.path.exists(ruta) else None


nom = lambda r: r['idTempJugador'].split(':', 1)[1]


def miles(n):
    return f'{n:,}'.replace(',', '.')

# Regla y estado de cada temporada. 'regla': puntos (clas_matrix), final_puesto (la Final, rankingSocios, con
# el neto ya con la ventaja), final_ventaja (clasificacionGeneral, neto − golpesVentaja).
TEMPORADAS = {
    # 2021: la Final no está cargada en la app; el podio es el de GameBook, cuyo neto ya lleva la ventaja
    # (se restó hoyo a hoyo, con un máximo de 2 por hoyo). Álvaro, 2026-12-20.
    2021: dict(regla='gamebook', confirmado=True,
               formato='Final con golpes de ventaja por puesto en la Liga, restados hoyo a hoyo (máximo 2 por hoyo).',
               nota='La Final se jugó el 11 de diciembre de 2021 en el Centro Nacional. El neto ya lleva la ventaja.',
               fuente='GameBook del 11/12/2021 (fotos de Álvaro, 2026-12-20); acta de la asamblea del 17/01/2021',
               podio=[dict(pos=1, jugador='Alfonso Hidalgo', resultado='66 con la ventaja'),
                      dict(pos=2, jugador='Nacho Gonzalez', resultado='70 con la ventaja'),
                      dict(pos=3, jugador='David Sequera', resultado='71 con la ventaja')],
               final_gamebook=dict(campo='Centro Nacional', fecha='2021-12-11')),
    2022: dict(regla='final_puesto', confirmado=True,
               formato='Final con golpes de ventaja por puesto en la Liga (del −10 del 1º al −1 del 8º).',
               nota='El ganador de la Final es el Jugador del año.',
               fuente='Final 2022:11 (Olivar); acta de la asamblea de 2022'),
    2023: dict(regla='puntos', confirmado=True,
               formato='«The Final» con el triple de puntos, sumados a la Liga.',
               nota='El campeón es el de la Liga por puntos, con la Final incluida.',
               fuente='clas_matrix_2023.json y Final 2023:11 (Santander); confirmado por Álvaro el 2026-12-20',
               final_aparte=True),
    2024: dict(regla='final_ventaja', confirmado=True,
               formato='Final con golpes de ventaja: 100 puntos de Liga = 1 golpe.',
               nota='', fuente='Final 2024:11 (Santander), contrastada con GameBook'),
    2025: dict(regla='final_ventaja', confirmado=True,
               formato='Final con golpes de ventaja: 100 puntos de Liga = 1 golpe.',
               nota='', fuente='Final 2025:11 (Olivar), contrastada con GameBook'),
    2026: dict(regla='final_ventaja', confirmado=True,
               formato='Final con golpes de ventaja: 100 puntos de Liga = 1 golpe.',
               nota='', fuente='Final 2026:11 (Santander), golfdirecto'),
}


def final_de(cal, anio):
    return next((t for t in cal if t['temporada'] == anio and t['nTorneo'] == 11 and t.get('jugado')), None)


def podio_puntos(anio):
    mx = sorted(J(f'clas_matrix_{anio}.json'), key=lambda r: -r['total'])
    return [dict(pos=i + 1, jugador=r['jugador'], resultado=f"{miles(r['total'])} puntos") for i, r in enumerate(mx[:3])]


def podio_final(cl, t, campo, con_ventaja=False):
    rs = sorted((r for r in cl if r['idTorneo'] == t['id'] and (r.get(campo) or 0) >= 1), key=lambda r: r[campo])[:3]
    out = []
    for r in rs:
        if r.get('netoFinal') is not None:
            res = f"{r['netoFinal']} ({r['neto']} − {r.get('golpesVentaja') or 0})"
        else:
            res = f"{r['neto']} con la ventaja" if con_ventaja else f"{r['neto']} netos"
        out.append(dict(pos=r[campo], jugador=nom(r), resultado=res))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--aplicar', action='store_true')
    a = ap.parse_args()
    cal = J('calendario.json')
    salida = []
    for anio in sorted(TEMPORADAS, reverse=True):
        cfg = TEMPORADAS[anio]
        cl = J(f'clasificacion_{anio}.json')
        fin = final_de(cal, anio)
        if cfg['regla'] == 'gamebook':
            podio = cfg['podio']
            jug = {j['nombre'] for j in J('jugadores.json') if j.get('temporada') == anio}
            if any(p['jugador'] not in jug for p in podio):
                sys.exit(f'{anio}: algún nombre del podio no está en jugadores.json')
        elif cfg['regla'] == 'puntos':
            podio = podio_puntos(anio)
        else:
            if not fin:
                sys.exit(f'{anio}: sin Final jugada en el calendario')
            podio = podio_final(cl, fin, 'clasificacionGeneral' if cfg['regla'] == 'final_ventaja' else 'rankingSocios',
                                con_ventaja=cfg['regla'] == 'final_puesto')
        if [p['pos'] for p in podio] != [1, 2, 3]:
            sys.exit(f'{anio}: el podio no tiene los puestos 1, 2 y 3: {podio}')
        fila = dict(temporada=anio, regla=cfg['regla'], formato=cfg['formato'], podio=podio, confirmado=cfg['confirmado'],
                    nota=cfg['nota'], fuente=cfg['fuente'], idFinal=fin['id'] if fin else None,
                    campoFinal=fin['campo'] if fin else None, fechaFinal=fin['fecha'] if fin else None)
        if cfg.get('final_gamebook'):  # Final que no está en la app (2021)
            fila['campoFinal'], fila['fechaFinal'] = cfg['final_gamebook']['campo'], cfg['final_gamebook']['fecha']
        if cfg.get('final_aparte') and fin:
            g = podio_final(cl, fin, 'rankingSocios')[0]
            fila['ganadorFinal'] = dict(jugador=g['jugador'], resultado=g['resultado'])
        eq = J(f'equipos_clasificacion_{anio}.json')
        if eq:
            e = sorted(eq['equipos'], key=lambda e: -e['total'])
            fila['equipos'] = [dict(pos=i + 1, idTempEquipo=x['idTempEquipo'], nombre=x['nombre'], total=x['total'])
                               for i, x in enumerate(e[:3])]
        salida.append(fila)
        print(f"{anio}: {' · '.join(p['jugador'] + ' ' + p['resultado'] for p in podio)}"
              + (f" | Final: {fila['ganadorFinal']['jugador']}" if 'ganadorFinal' in fila else '')
              + (f" | equipos: {fila['equipos'][0]['nombre']}" if fila.get('equipos') else '')
              + ('' if cfg['confirmado'] else '  [pendiente de confirmar]'))
    if a.aplicar:
        with open(os.path.join(DATOS, 'palmares.json'), 'w', encoding='utf-8', newline='') as f:
            f.write(json.dumps(salida, ensure_ascii=False, indent=1) + '\n')
        print('Escrito datos/palmares.json')
    else:
        print('SIMULACION: repetir con --aplicar.')


if __name__ == '__main__':
    main()
