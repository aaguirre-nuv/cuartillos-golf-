"""Corrige el hándicap REAL (`hcp`) de tres tarjetas de 2023 que no lo llevaban (2026-12-08).

Álvaro, 2026-12-08: «el hándicap que tenemos que registrar es el real, no el de juego… el límite de 30
no afecta más que al de juego… las tarjetas tienen que indicar el hándicap real». Estas tres llevaban 30,0
o 0 en `hcp`; el real de ese día está en datos/handicaps.json. No se toca `hcpJ` (el de juego) ni nada más.

  2023-02-19 Eduardo Buendía      30,0 -> 36
  2023-04-15 Juan Luis Nieto      30,0 -> 34,2
  2023-07-22 Jose Antonio Santana  0   -> 26,2

Cambia solo el número de esa línea en el texto del fichero, para no reformatear el resto. Uso:
  python herramientas/corregir_hcp_real_2023.py            (simula)
  python herramientas/corregir_hcp_real_2023.py --aplicar
"""
import io
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(RAIZ, 'datos', 'tarjetas_2023.json')
CASOS = [('2023-02-19', 'Eduardo Buendía', 30.0), ('2023-04-15', 'Juan Luis Nieto', 30.0),
         ('2023-07-22', 'Jose Antonio Santana', 0)]

real = {(h['fecha'], h['nombre']): round(h['handicap'], 1)
        for h in json.load(open(os.path.join(RAIZ, 'datos', 'handicaps.json'), encoding='utf-8'))}
texto = io.open(F, encoding='utf-8', newline='').read()
nuevo = texto
for fecha, nombre, malo in CASOS:
    bueno = real[(fecha, nombre)]
    # El bloque de esa tarjeta: desde su "nombre" hasta su "hcp", con la fecha en medio.
    patron = re.compile(r'("nombre": "' + re.escape(nombre) + r'",(?:(?!"nombre":).)*?"fecha": "' + fecha
                        + r'",\s*"hcp": )([0-9.]+)', re.S)
    m = list(patron.finditer(nuevo))
    assert len(m) == 1, f'{fecha} {nombre}: {len(m)} coincidencias'
    assert abs(float(m[0].group(2)) - malo) < 0.01, f'{fecha} {nombre}: hcp {m[0].group(2)}, se esperaba {malo}'
    print(f'{fecha} {nombre}: hcp {m[0].group(2)} -> {bueno}')
    nuevo = nuevo[:m[0].start(2)] + str(bueno) + nuevo[m[0].end(2):]

# Comprobación: el JSON sigue siendo válido y solo cambian esas tres tarjetas, y solo en hcp.
a, b = json.loads(texto), json.loads(nuevo)
dif = [(x['fecha'], x['nombre'], k) for x, y in zip(a, b) for k in x if x[k] != y[k]]
assert len(a) == len(b) and len(dif) == 3 and all(k == 'hcp' for *_, k in dif), dif
print('cambios comprobados:', dif)
if '--aplicar' in sys.argv:
    io.open(F, 'w', encoding='utf-8', newline='').write(nuevo)
    print('escrito', F)
else:
    print('simulación: no se ha escrito nada')
