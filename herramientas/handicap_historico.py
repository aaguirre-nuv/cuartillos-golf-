"""Junta el histórico de hándicap de los socios en la tabla handicap_socios de la D1 del Worker.

Pedido por Álvaro el 2026-12-08: una sola serie por socio, desde 2018, con lo que ya hay en el repo, para
seguir después con lo que guarda el Worker leyendo golfdirecto (lunes y viernes). No se calcula nada:
se copian los hándicaps oficiales tal como están.

Fuentes, por orden de preferencia cuando coinciden fecha y socio:
  1. datos/handicaps.json  -> fuente 'historico' (lo que sacaba el flujo de Power Automate, por nombre,
                              2018-07-29 a 2025-11-22).
  2. datos/tarjetas_<año>.json -> fuente 'torneo' (el hcp del día de cada torneo, 2021-2026).
Las filas del Worker (fuente 'golfdirecto') no se tocan: se inserta con INSERT OR IGNORE.

Reglas (medidas el 2026-12-08, docs/fuentes-rfeg.md, «Histórico juntado»):
  - La licencia sale de datos/jugadores.json por el nombre (cada nombre tiene una sola licencia allí).
    Alias: 4401188458 -> CM00188458 (Carlos Maestro cambió de licencia; ESTADO.md, pendiente 7).
  - Nombres de handicaps.json que no están en jugadores.json: se saltan y se listan.
  - Tarjetas con hcp 0 y hcpJ 0: se saltan (son hándicaps que faltaban, no scratch: tres de 2021-06-05 y
    una de 2023-07-22, con 7,6, 8,1, 17,3 y 26,5 alrededor).
  - Tarjetas con hcp 30,0 cuando handicaps.json trae otro valor ese día: manda handicaps.json (tope de 30).
  - Se guarda cada punto conocido, aunque no cambie (variación 0): «al menos 10 registros al año».
  - La variación se recalcula después para toda la tabla: hcp menos el anterior de esa licencia.

Uso:
  python herramientas/handicap_historico.py <salida.sql>            (simula: resumen y SQL, no escribe en D1)
  cd worker && npx wrangler d1 execute cuartillos --remote --file <salida.sql>   (aplica)
"""
import collections
import datetime
import glob
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALIAS = {'4401188458': 'CM00188458'}


def cargar(nombre):
    return json.load(open(os.path.join(RAIZ, 'datos', nombre), encoding='utf-8'))


def main(salida):
    lic_de = {}
    for j in cargar('jugadores.json'):
        lic = str(j['licencia'])
        lic_de[j['nombre']] = ALIAS.get(lic, lic)

    puntos = {}          # (licencia, fecha) -> (hcp, fuente)
    saltados = collections.Counter()
    for h in cargar('handicaps.json'):
        lic = lic_de.get(h['nombre'])
        if not lic:
            saltados['historico sin licencia: ' + h['nombre']] += 1
            continue
        puntos[(lic, h['fecha'])] = (round(h['handicap'], 1), 'historico')

    for f in sorted(glob.glob(os.path.join(RAIZ, 'datos', 'tarjetas_*.json'))):
        for t in json.load(open(f, encoding='utf-8')):
            lic = lic_de.get(t['nombre'])
            if not lic:
                saltados['tarjeta sin licencia: ' + t['nombre']] += 1
                continue
            if t.get('hcp') is None or (t['hcp'] == 0 and t.get('hcpJ') == 0):
                saltados['tarjeta con hcp 0 o vacío'] += 1
                continue
            clave = (lic, t['fecha'])
            if clave in puntos:
                if abs(puntos[clave][0] - t['hcp']) >= 0.05:
                    saltados['tarjeta distinta de handicaps.json (manda handicaps.json)'] += 1
                continue
            puntos[clave] = (round(t['hcp'], 1), 'torneo')

    # Resumen: registros por año y socio.
    por_fuente = collections.Counter(v[1] for v in puntos.values())
    por_lic_anio = collections.Counter((k[0], k[1][:4]) for k in puntos)
    anios = sorted({a for _, a in por_lic_anio})
    print(f'puntos: {len(puntos)} de {len({k[0] for k in puntos})} licencias · por fuente: {dict(por_fuente)}')
    for a in anios:
        n = [c for (l, an), c in por_lic_anio.items() if an == a]
        print(f'  {a}: {len(n)} socios, mediana {sorted(n)[len(n) // 2]} registros, mínimo {min(n)}, máximo {max(n)}')
    for motivo, c in sorted(saltados.items()):
        print(f'  saltado · {motivo}: {c}')

    leido = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    filas = sorted(puntos.items())
    with open(salida, 'w', encoding='utf-8', newline='\n') as s:
        s.write('-- Generado por herramientas/handicap_historico.py el ' + leido + '\n')
        for i in range(0, len(filas), 200):
            trozo = filas[i:i + 200]
            valores = ',\n'.join(f"('{l}','{fe}',{h},'{leido}','{fu}')" for (l, fe), (h, fu) in trozo)
            s.write('INSERT OR IGNORE INTO handicap_socios (licencia, fecha, hcp, leido, fuente) VALUES\n'
                    + valores + ';\n')
        s.write('UPDATE handicap_socios SET variacion = (SELECT ROUND(handicap_socios.hcp - p.hcp, 1) '
                'FROM handicap_socios p WHERE p.licencia = handicap_socios.licencia '
                'AND p.fecha < handicap_socios.fecha ORDER BY p.fecha DESC LIMIT 1);\n')
    print('SQL en', salida, f'({len(filas)} filas)')


if __name__ == '__main__':
    main(sys.argv[1])
