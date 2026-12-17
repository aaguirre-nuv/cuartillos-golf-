"""Genera el Excel de la ronda ficticia de la Final para importarlo en golfdirecto.

La Final del circuito interno se monta en golfdirecto a dos rondas: la primera es ficticia y lleva
dentro los golpes de ventaja de la liga, y la segunda es la que se juega. golfdirecto suma las rondas,
así que la clasificación en directo ya sale con la ventaja aplicada. Ver docs/golfdirecto.md.

Para que el neto de la ronda ficticia sea «par - ventaja», el bruto de cada jugador es
par + hándicap de juego - ventaja, repartido hoyo a hoyo empezando por par en todos y quitando o
poniendo un golpe en los hoyos de más dificultad.

Uso:
    python herramientas/golfdirecto_ronda_ventaja.py --entrada <json> --salida <xlsx>

La entrada es un JSON con la lista de jugadores: [{"licencia", "nombre", "hcpJuego", "ventaja"}],
y los pares e índices de los 18 hoyos del campo: {"pares": [...18], "hcpHoyos": [...18]}.
Solo escribe el fichero; no toca golfdirecto.
"""
import argparse
import json

import openpyxl


def repartir(pares, hcp_hoyos, objetivo):
    """Golpes hoyo a hoyo que suman 'objetivo', partiendo del par, por orden de dificultad."""
    golpes = list(pares)
    dif = objetivo - sum(pares)
    orden = sorted(range(18), key=lambda i: hcp_hoyos[i])  # del hoyo más difícil al más fácil
    paso = 1 if dif > 0 else -1
    i = 0
    while dif != 0:
        h = orden[i % 18]
        if paso < 0 and golpes[h] <= 2:
            i += 1
            continue
        golpes[h] += paso
        dif -= paso
        i += 1
    return golpes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--entrada', required=True)
    ap.add_argument('--salida', required=True)
    a = ap.parse_args()
    with open(a.entrada, encoding='utf-8') as f:
        d = json.load(f)
    pares, hcp_hoyos = d['pares'], d['hcpHoyos']
    # Columnas de la plantilla oficial de golfdirecto; la misma sirve para «Cargar archivo» y para
    # «Sólo resultados». Medida el 2026-12-04 y otra vez el 2026-12-17, cuando ya llevaba «Partida (num)»
    # antes de «Observaciones» (con la vieja, golfdirecto responde «Old players file»). La plantilla actual
    # la da el Worker: POST /comite/importar-resultados/<id> con {"plantilla": true}.
    cabecera = ['Licencia', 'Hoyo (1-18)', 'Hora (hh:mm)', 'Nombre', 'Apellidos', 'Sexo (M/F)', 'HCP',
                'Barras', 'Email', 'Teléfono', 'Semana (1-7)', 'Turno (1-2)', 'Equipo (num)',
                'Partida (num)', 'Observaciones'] + [f'h{n}' for n in range(1, 19)]
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = 'Hoja1'
    ws.append(cabecera)
    for j in d['jugadores']:
        bruto = sum(pares) + j['hcpJuego'] - j['ventaja']
        g = repartir(pares, hcp_hoyos, bruto)
        ws.append([j['licencia']] + [None] * (len(cabecera) - 19) + g)
        print(f"{j['nombre']}: ventaja {j['ventaja']}, hcp juego {j['hcpJuego']} -> bruto {sum(g)}, "
              f"neto {sum(g) - j['hcpJuego']} ({sum(g) - j['hcpJuego'] - sum(pares):+d})")
    wb.save(a.salida)
    print('Escrito', a.salida)


if __name__ == '__main__':
    main()
