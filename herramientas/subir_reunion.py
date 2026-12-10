"""Sube el resumen de una reunión del comité a la app («Comité → Reuniones»), por el Worker y con
la clave del comité. Diseño: docs/superpowers/specs/2026-12-10-reuniones-design.md.

Uso:
  python herramientas/subir_reunion.py --resumen privado/AAAA-MM-DD-reunion.json [--simular]
         [--worker https://cuartillos.cuartillos-golf.workers.dev] [--clave-fichero privado/clave-comite.txt]

El resumen es un JSON (en privado/, nunca en docs/: la reunión es privada):
  {"fecha": "AAAA-MM-DD", "titulo": "...", "asistentes": "...",
   "tratados": ["tema y su conclusión", ...],
   "pendientes": [{"texto": "...", "quien": "...", "para": "AAAA-MM-DD", "estado": "abierto|resuelto", "nota": "..."}]}

Cambios en bloque de pendientes ya subidos (tema, responsable, fecha):
  python herramientas/subir_reunion.py --editar privado/cambios.json [--simular]
  con una lista [{"id": 12, "tema": "final", "quien": "David", "para": "AAAA-MM-DD"}, ...]
  (solo cambia lo que se pone; "" lo quita). Temas: final, premios, federacion, temporada, csc, app.

--simular comprueba el JSON con los mismos límites que el Worker y dice qué subiría, sin llamar a nadie.
La clave se lee del fichero (lo crea la persona; está en privado/, ignorado por git) y no se imprime.
Si la reunión ya está subida (misma fecha y título), el Worker responde 409: para corregirla, la
acción «reemplazar» del Worker (docs/worker.md).
"""
import argparse
import io
import json
import re
import sys
import urllib.error
import urllib.request

WORKER = 'https://cuartillos.cuartillos-golf.workers.dev'
FECHA = re.compile(r'^\d{4}-\d{2}-\d{2}$')
TEMAS = ('final', 'premios', 'federacion', 'temporada', 'csc', 'app')  # los mismos que TEMAS_REUNION del Worker


def miles(n):
    return f'{n:,}'.replace(',', '.')


def validar(r):
    """Los mismos límites que reuniones() en worker/worker.js. Devuelve una lista de problemas."""
    mal = []
    if not isinstance(r, dict):
        return ['el resumen no es un objeto JSON']
    if not FECHA.match(str(r.get('fecha') or '')):
        mal.append('fecha no válida (AAAA-MM-DD)')
    t = str(r.get('titulo') or '').strip()
    if not t or len(t) > 200:
        mal.append('falta el título o pasa de 200 caracteres')
    if len(str(r.get('asistentes') or '')) > 500:
        mal.append('asistentes pasa de 500 caracteres')
    tr = r.get('tratados')
    if not isinstance(tr, list):
        mal.append('los temas tratados tienen que ser una lista')
    else:
        if len(tr) > 30:
            mal.append(f'demasiados temas tratados: {len(tr)} (máximo 30)')
        for i, x in enumerate(tr, 1):
            if not str(x or '').strip() or len(str(x).strip()) > 1000:
                mal.append(f'el tema {i} está vacío o pasa de 1.000 caracteres')
    ps = r.get('pendientes') or []
    if not isinstance(ps, list) or len(ps) > 60:
        mal.append('los pendientes tienen que ser una lista de 60 como mucho')
        ps = []
    for i, p in enumerate(ps, 1):
        if not isinstance(p, dict):
            mal.append(f'el pendiente {i} no es un objeto')
            continue
        if not str(p.get('texto') or '').strip() or len(str(p['texto']).strip()) > 1000:
            mal.append(f'el pendiente {i} no tiene texto o pasa de 1.000 caracteres')
        if p.get('para') and not FECHA.match(str(p['para'])):
            mal.append(f'el pendiente {i} tiene una fecha no válida')
        if p.get('estado', 'abierto') not in ('abierto', 'resuelto'):
            mal.append(f'el pendiente {i} tiene un estado no válido')
        if p.get('tema') and p['tema'] not in TEMAS:
            mal.append(f"el pendiente {i} tiene un tema no válido: {p['tema']}")
    return mal


def validar_cambios(cs):
    if not isinstance(cs, list) or not cs:
        return ['los cambios tienen que ser una lista con algo dentro']
    mal = []
    for i, c in enumerate(cs, 1):
        if not isinstance(c, dict) or not isinstance(c.get('id'), int) or c['id'] < 1:
            mal.append(f'el cambio {i} no tiene un id válido')
            continue
        if not any(k in c for k in ('tema', 'quien', 'para')):
            mal.append(f"el cambio {i} (id {c['id']}) no cambia nada")
        if c.get('tema') and c['tema'] not in TEMAS:
            mal.append(f"el cambio {i} (id {c['id']}) tiene un tema no válido: {c['tema']}")
        if c.get('para') and not FECHA.match(str(c['para'])):
            mal.append(f"el cambio {i} (id {c['id']}) tiene una fecha no válida")
        if len(str(c.get('quien') or '')) > 200:
            mal.append(f"el cambio {i} (id {c['id']}): quién pasa de 200 caracteres")
    return mal


def llamar(worker, clave, cuerpo):
    """POST a /comite/reuniones. Devuelve (json, None) o (None, mensaje de error)."""
    pet = urllib.request.Request(worker.rstrip('/') + '/comite/reuniones', method='POST',
                                 data=json.dumps(cuerpo, ensure_ascii=False).encode('utf-8'),
                                 # User-Agent propio: Cloudflare da 403 (error 1010) al de Python por
                                 # defecto, «Python-urllib/3.x» (medido el 2026-12-10; en local no pasa).
                                 headers={'Content-Type': 'application/json; charset=utf-8',
                                          'User-Agent': 'cuartillos-subir-reunion/1.0',
                                          'Authorization': 'Bearer ' + clave})
    try:
        with urllib.request.urlopen(pet, timeout=30) as resp:
            return json.loads(resp.read().decode('utf-8')), None
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode('utf-8')).get('error', '')
        except Exception:
            msg = ''
        return None, f'El servidor no la ha aceptado ({e.code}): {msg}'
    except urllib.error.URLError as e:
        return None, f'No se ha podido llegar al servidor: {e.reason}'


def leer_clave(fichero):
    return io.open(fichero, encoding='utf-8-sig').read().strip()


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except AttributeError:
        pass
    ap = argparse.ArgumentParser(description='Sube el resumen de una reunión del comité.')
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument('--resumen')
    g.add_argument('--editar')
    ap.add_argument('--worker', default=WORKER)
    ap.add_argument('--clave-fichero', default='privado/clave-comite.txt')
    ap.add_argument('--simular', action='store_true')
    a = ap.parse_args()

    if a.editar:
        cs = json.load(io.open(a.editar, encoding='utf-8-sig'))
        mal = validar_cambios(cs)
        if mal:
            print('Los cambios no valen:\n  - ' + '\n  - '.join(mal), file=sys.stderr)
            return 1
        if a.simular:
            print(f'Simulado, no se ha cambiado nada: {miles(len(cs))} pendientes')
            return 0
        clave = leer_clave(a.clave_fichero)
        fallos = 0
        for c in cs:
            _, err = llamar(a.worker, clave, dict(c, accion='editar'))
            if err:
                fallos += 1
                print(f"id {c['id']}: {err}", file=sys.stderr)
        print(f'Cambiados {miles(len(cs) - fallos)} de {miles(len(cs))} pendientes')
        return 1 if fallos else 0

    r = json.load(io.open(a.resumen, encoding='utf-8-sig'))
    mal = validar(r)
    if mal:
        print('El resumen no vale:\n  - ' + '\n  - '.join(mal), file=sys.stderr)
        return 1
    ps = r.get('pendientes') or []
    res = sum(1 for p in ps if p.get('estado') == 'resuelto')
    linea = (f"{r['fecha']} · {r['titulo'].strip()} · {miles(len(r['tratados']))} temas tratados · "
             f"{miles(len(ps))} pendientes: {miles(len(ps) - res)} abierto{'' if len(ps) - res == 1 else 's'}, "
             f"{miles(res)} resuelto{'' if res == 1 else 's'}")
    if a.simular:
        print('Simulado, no se ha subido nada: ' + linea)
        return 0

    clave = leer_clave(a.clave_fichero)
    if not clave:
        print('El fichero de la clave está vacío.', file=sys.stderr)
        return 1
    j, err = llamar(a.worker, clave, dict(r, accion='subir'))
    if err:
        print(err, file=sys.stderr)
        return 1
    print(f"Subida (id {j.get('id')}): {linea}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
