"""Convierte los resultados de un torneo de antes de golfdirecto (2025 y anteriores) a los tres Excel
que lee herramientas/cargar_torneo.py.

Golfdirecto empezó en 2026 (Álvaro, 2026-12-20). Hasta 2025 la plataforma exportaba:
  * «... - Resultados HANDICAP.xlsx»: Pos, Licencia, Nombre, HCPE, HCPG, Estado, Res. n, Neto Total,
    Neto n (neto por hoyo, ya con el tope de Medal + 4). Sirve tal cual.
  * «Resultados brutos.xlsx», hoja «Anexar1»: la tarjeta en bruto de cada jugador, sacada del PDF
    (bloques de 6 filas: puesto y nombre, números de hoyo, distancias, par, golpes recibidos y brutos).

Escribe en --salida (dentro de privado/, que no va al repo):
  TORNEO <n> - Jugadores.xlsx            Licencia, Nombre, Apellidos, Equipo (num), h1..h18
  TORNEO <n> - Resultados HANDICAP.xlsx  copia del de la plataforma
  TORNEO <n> - Resultados SCRATCH.xlsx   Licencia, Pos, Res. n (bruto − par), Bruto Total; Pos por la
                                          regla scratch (docs/desempates.md): no hay orden de golfdirecto.

Comprueba antes de escribir: que cada tarjeta en bruto casa con un jugador del Excel de hándicap (por
puesto y nombre), que el par suma 72 y que bruto − golpes recibidos da el neto por hoyo con el tope.

Uso: python herramientas/excel_antiguo_a_golfdirecto.py --temp 2025 --torneo 11 \
        --handicap <xlsx> --brutos <xlsx> --salida privado/T11-2025
"""
import argparse
import json
import os
import shutil
import sys
import unicodedata

import openpyxl

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding='utf-8', errors='replace')


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().upper()
    return ' '.join(s.replace(',', ' ').split())


def hoja(ruta, nombre=None):
    wb = openpyxl.load_workbook(ruta, read_only=True, data_only=True)
    ws = wb[nombre] if nombre else wb.worksheets[0]
    return [list(r) for r in ws.iter_rows(values_only=True)]


def num(v):
    return int(float(v))


ap = argparse.ArgumentParser()
ap.add_argument('--temp', type=int, required=True)
ap.add_argument('--torneo', type=int, required=True)
ap.add_argument('--handicap', required=True)
ap.add_argument('--brutos', required=True)
ap.add_argument('--salida', required=True)
a = ap.parse_args()

fs = hoja(a.handicap)
cab = [str(c).strip() if c is not None else None for c in fs[0]]
hcp = [dict(zip(cab, r)) for r in fs[1:] if r and r[0] is not None]

# Tarjetas en bruto: bloques que empiezan por «<puesto> | NOMBRE». En algunas páginas del PDF la tabla
# se corta en el hoyo 17 (Final 2025, página 2): esas tarjetas traen 17 brutos y el 18 se rehace abajo.
filas = [[v for v in r if v not in (None, '')] for r in hoja(a.brutos, 'Anexar1')]
tarjetas, pares = {}, None
for i, r in enumerate(filas):
    if len(r) >= 2 and str(r[0]).isdigit() and not str(r[1]).isdigit() and i + 5 < len(filas):
        par = filas[i + 3]
        brutos = filas[i + 5]
        if str(par[0]) != 'Par' or len(brutos) not in (18, 19):
            sys.exit(f'Bloque de {r[1]} sin la forma esperada: {par[:3]} / {brutos[:3]}')
        b = [num(x) for x in brutos[0:9] + brutos[10:19]]
        if sum(b[:9]) != num(brutos[9]):
            sys.exit(f'{r[1]}: la ida en bruto no suma {brutos[9]}')
        p = [num(x) for x in par[1:10] + par[11:20]]
        if len(b) == 18:
            pares = pares or p
            if p != pares:
                sys.exit(f'{r[1]}: par por hoyo distinto al de los demás')
        tarjetas[num(r[0])] = (norm(' '.join(str(x) for x in r[1:])), b)
if not pares or sum(pares) != 72:
    sys.exit(f'El par suma {sum(pares or [])}')

# Índice de hándicap por hoyo (campos.json, del calendario), para rehacer el 18 de las tarjetas cortadas
cal = json.load(open(os.path.join(REPO, 'datos', 'calendario.json'), encoding='utf-8'))
t_cal = next(t for t in cal if t['id'] == f'{a.temp}:{a.torneo}')
indice = {h['hoyo']: h['handicap'] for h in json.load(open(os.path.join(REPO, 'datos', 'campos.json'), encoding='utf-8'))['hoyos']
          if h['campo'] == t_cal['campo'] and h['barras'] == t_cal['barras']}
if sorted(indice) != list(range(1, 19)):
    sys.exit(f"Sin la tarjeta de {t_cal['campo']} {t_cal['barras']} en campos.json")


def recibe(hj, hoyo):
    return hj // 18 + (1 if indice[hoyo] <= hj % 18 else 0)

maestro = {m['licencia']: m for m in json.load(open(os.path.join(REPO, 'datos', 'jugadores.json'), encoding='utf-8'))
           if m.get('temporada') == a.temp and m.get('licencia')}
jug, scr = [], []
for h in hcp:
    pos = num(h['Pos'])
    if pos not in tarjetas:
        sys.exit(f"Sin tarjeta en bruto para el puesto {pos} ({h['Nombre']})")
    nom_b, b = tarjetas[pos]
    ap_, nom_ = [x.strip() for x in str(h['Nombre']).split(',', 1)]
    if set(norm(h['Nombre']).split()) - set(nom_b.split()):
        sys.exit(f"Puesto {pos}: la tarjeta en bruto es de «{nom_b}» y el hándicap de «{h['Nombre']}»")
    hj = num(h['HCPG'])
    if len(b) == 17:
        n18 = num(h['Neto 18'])
        if n18 >= pares[17] + 4:
            sys.exit(f"{h['Nombre']}: el 18 está al tope de par + 4 y su bruto no se puede rehacer: pedirlo")
        b = b + [n18 + recibe(hj, 18)]
        print(f"  {h['Nombre']}: hoyo 18 rehecho = neto {n18} + {recibe(hj, 18)} recibido(s) = {b[17]}")
    # bruto − golpes recibidos (por el índice del campo), con el tope de par + 4, da el neto de la plataforma
    for k in range(18):
        n = num(h[f'Neto {k + 1}'])
        esperado = min(b[k] - recibe(hj, k + 1), pares[k] + 4)
        if n != esperado:
            sys.exit(f"{h['Nombre']} hoyo {k + 1}: bruto {b[k]}, HJ {hj}, recibe {recibe(hj, k + 1)}: "
                     f"neto esperado {esperado}, la plataforma dice {n}")
    m = maestro.get(str(h['Licencia']).strip().upper(), {})
    jug.append({'Licencia': h['Licencia'], 'Nombre': nom_.title(), 'Apellidos': ap_.title(),
                'Equipo (num)': m.get('equipo'), **{f'h{k + 1}': b[k] for k in range(18)}})
    scr.append({'Licencia': h['Licencia'], 'Pos': None, 'HCPG': hj, 'Bruto Total': sum(b),
                **{f'Res. {k + 1}': b[k] - pares[k] for k in range(18)}, '_b': b})

# Orden scratch por la regla (bruto, HJ más alto, últimos 9-12-15-16-17 en bruto)
clave = lambda s: (s['Bruto Total'], -s['HCPG']) + tuple(sum(s['_b'][d - 1:]) for d in (10, 7, 4, 3, 2))
for i, s in enumerate(sorted(scr, key=clave), 1):
    s['Pos'] = i
for s in scr:
    del s['_b']

os.makedirs(a.salida, exist_ok=True)
base = f'CUARTILLOS LIGA {a.temp} - TORNEO {a.torneo} - '


def escribir(nombre, filas_):
    wb = openpyxl.Workbook()
    ws = wb.active
    cols = list(filas_[0].keys())
    ws.append(cols)
    for f in filas_:
        ws.append([f.get(c) for c in cols])
    wb.save(os.path.join(a.salida, base + nombre + '.xlsx'))


escribir('Jugadores', jug)
escribir('Resultados SCRATCH', scr)
shutil.copyfile(a.handicap, os.path.join(a.salida, base + 'Resultados HANDICAP.xlsx'))
print(f'{len(jug)} jugadores; tarjetas en bruto casadas y comprobadas contra el neto por hoyo. Escrito en {a.salida}')
