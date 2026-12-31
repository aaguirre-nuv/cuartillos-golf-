"""Rellena el borrador del calendario del comité (Comité → Calendario de la temporada) desde un JSON.

  python herramientas/calendario_borrador.py --temp 2027 --cambios privado/<fichero>.json [--aplicar]

Sin --aplicar solo lee el borrador y enseña qué cambiaría. El JSON va en privado/ (el borrador no es público):
una lista de {nombre, fecha, campo?, alternativas?, estado?, precio?, notas?}. Cada elemento se busca por nombre y
fecha; si la fecha del borrador ya no es esa, no se toca y se avisa. Solo rellena lo vacío (y sube el estado desde
«idea»): lo que David o Álvaro hayan escrito no se pisa nunca, se avisa. La clave del comité se lee de
privado/clave-comite.txt y no se enseña.
"""
import argparse, io, json, sys, urllib.error, urllib.request

WORKER = 'https://cuartillos.cuartillos-golf.workers.dev'
CAMPOS = ('campo', 'alternativas', 'precio', 'notas')
MAX = {'campo': 80, 'alternativas': 200, 'precio': 60, 'notas': 1000}  # el Worker corta sin avisar


def llamar(clave, temp, cuerpo=None):
    url = WORKER + '/comite/calendario' + ('' if cuerpo else f'?temporada={temp}')
    pet = urllib.request.Request(url, method='POST' if cuerpo else 'GET',
                                 data=json.dumps(cuerpo, ensure_ascii=False).encode('utf-8') if cuerpo else None,
                                 headers={'Content-Type': 'application/json; charset=utf-8',
                                          'User-Agent': 'cuartillos-calendario/1.0',
                                          'Authorization': 'Bearer ' + clave})
    try:
        with urllib.request.urlopen(pet, timeout=30) as r:
            return json.loads(r.read().decode('utf-8'))['filas']
    except urllib.error.HTTPError as e:
        sys.exit(f'El servidor ha contestado {e.code}: {e.read().decode("utf-8", "replace")[:200]}')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser()
    ap.add_argument('--temp', type=int, required=True)
    ap.add_argument('--cambios', required=True)
    ap.add_argument('--clave-fichero', default='privado/clave-comite.txt')
    ap.add_argument('--aplicar', action='store_true')
    a = ap.parse_args()
    cambios = json.load(io.open(a.cambios, encoding='utf-8-sig'))
    for c in cambios:
        for k, m in MAX.items():
            if len(c.get(k) or '') > m:
                sys.exit(f"{c['nombre']}: «{k}» pasa de {m} caracteres")
    clave = io.open(a.clave_fichero, encoding='utf-8-sig').read().strip()
    filas = llamar(clave, a.temp)
    print('BORRADOR ACTUAL')
    for f in filas:
        print(' ', f['id'], '|', f['nombre'], '|', f['fecha'], f['fecha2'] or '', '|', f['campo'] or '—', '|',
              f['alternativas'] or '—', '|', f['estado'], '|', f['precio'] or '—', '|', f['notas'] or '—', '|',
              f['por'], (f['actualizado'] or '')[:16])
    print('CAMBIOS')
    nuevas = []
    for c in cambios:
        ig = [f for f in filas if f['nombre'] == c['nombre']]
        if len(ig) != 1 or ig[0]['fecha'] != c['fecha']:
            print(f"  {c['nombre']}: NO SE TOCA, en el borrador no está una sola vez con fecha {c['fecha']}")
            continue
        f, n = ig[0], dict(ig[0])
        for k in CAMPOS:
            if c.get(k) and not f[k]:
                n[k] = c[k]
                print(f"  {c['nombre']}: {k} = {c[k]}")
            elif c.get(k) and f[k] != c[k]:
                print(f"  {c['nombre']}: {k} SE DEJA como está («{f[k]}»; propuesto «{c[k]}»)")
        if c.get('estado') and f['estado'] == 'idea' and c['estado'] != 'idea':
            n['estado'] = c['estado']
            print(f"  {c['nombre']}: estado idea → {c['estado']}")
        if n != f:
            nuevas.append(n)
    if not a.aplicar:
        print(f'Simulado: cambiarían {len(nuevas)} torneos. No se ha guardado nada.')
        return
    for n in nuevas:
        llamar(clave, a.temp, {'accion': 'guardar', 'fila': n})
    rel = {f['id']: f for f in llamar(clave, a.temp)}
    mal = [n['nombre'] for n in nuevas if any(rel.get(n['id'], {}).get(k) != n[k] for k in CAMPOS + ('estado', 'fecha', 'fecha2', 'tipoTorneo', 'orden', 'nombre'))]
    print(f'Guardados {len(nuevas) - len(mal)} de {len(nuevas)}, releídos del servidor.' + (f' No cuadran: {mal}' if mal else ''))


main()
