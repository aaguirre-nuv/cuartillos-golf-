"""Pone el orden scratch de golfdirecto en un torneo ya cargado.

Uso (desde la raiz del repo):

    python herramientas/orden_scratch.py --temp 2026 --torneo 10 --carpeta "%USERPROFILE%\\Downloads"
    python herramientas/orden_scratch.py ... --aplicar

Lee ``... TORNEO <n> - Resultados SCRATCH.xlsx`` y añade a las filas de ese torneo en
``clasificacion_<t>.json`` los mismos campos que pone ``cargar_torneo.py`` al cargar uno nuevo:
``posicionScratch`` (puesto scratch entre los clasificados) y ``rankingScratch`` (entre los socios; 0
los invitados). Toma la columna ``Pos`` de golfdirecto, que ya viene desempatada (decisión de Álvaro
del 2026-12-05 para el premio scratch, docs/premios.md). Sin --aplicar solo enseña el orden.

Comprueba que el bruto del Excel cuadra con el ya cargado antes de escribir nada.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cargar_torneo import asignar_scratch, escribir_json, excel, leer_crudo, leer_json, lic  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--temp', type=int, required=True)
    ap.add_argument('--torneo', type=int, required=True)
    ap.add_argument('--carpeta', required=True)
    ap.add_argument('--aplicar', action='store_true')
    a = ap.parse_args()
    T, N, tid = a.temp, a.torneo, f'{a.temp}:{a.torneo}'
    nombre = f'clasificacion_{T}.json'
    crudo = leer_crudo(nombre)
    clasif = leer_json(nombre)
    filas = [c for c in clasif if c['idTorneo'] == tid]
    if not filas:
        sys.exit(f'El torneo {tid} no está cargado')
    scr = {lic(x['Licencia']): x for x in excel(a.carpeta, N, 'Resultados SCRATCH')}

    clas = []
    for c in filas:
        if c.get('noClasificado'):
            continue
        s = scr.get(lic(c['licencia']))
        if not s:
            sys.exit(f"{c['idTempJugador']} ({c['licencia']}) no está en el Excel SCRATCH")
        if s.get('Bruto Total') is not None and s['Bruto Total'] != c['bruto']:
            sys.exit(f"{c['idTempJugador']}: bruto {c['bruto']} cargado y {s['Bruto Total']} en el Excel")
        clas.append({'c': c, 's': s, 'inv': c.get('tipoParticipacion') != 'Si'})
    asignar_scratch(clas)

    print(f'Orden scratch de golfdirecto en {tid}:')
    for f in sorted(clas, key=lambda f: f['posS']):
        c = f['c']
        print(f"  {f['posS']:>2} {('inv' if f['inv'] else f['rkScr']):>3}  {c['idTempJugador'].split(':', 1)[1]:<32} bruto {c['bruto']}")
    for f in clas:
        f['c']['posicionScratch'], f['c']['rankingScratch'] = f['posS'], f['rkScr']
    for c in filas:
        if c.get('noClasificado'):
            c['posicionScratch'], c['rankingScratch'] = None, 0
    if not a.aplicar:
        print('SIMULACION: no se ha escrito nada. Repetir con --aplicar.')
        return
    escribir_json(nombre, clasif, crudo)
    print(f'Escrito {nombre}.')


if __name__ == '__main__':
    main()
