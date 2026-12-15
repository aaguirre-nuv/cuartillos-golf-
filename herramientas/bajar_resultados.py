"""Baja de golfdirecto, por el Worker, los Excel de resultados de un torneo para cargarlo con
herramientas/cargar_torneo.py, sin descargarlos a mano (Álvaro, 2026-12-15).

Uso:
    python herramientas/bajar_resultados.py --temp 2026 --torneo 11 --carpeta privado/T11
    python herramientas/cargar_torneo.py   --temp 2026 --torneo 11 --carpeta privado/T11

Deja en --carpeta, con los nombres que busca cargar_torneo.py:
    TORNEO <n> - Jugadores.xlsx            tarjeta hoyo a hoyo (bruto), licencia, equipo
    TORNEO <n> - Resultados HANDICAP.xlsx  HCPE, HCPG, Estado, neto por hoyo (la ronda)
    TORNEO <n> - Resultados SCRATCH.xlsx   bruto respecto al par por hoyo
    TORNEO <n> - Resultados HANDICAP ACUMULADO.xlsx   solo la Final: el orden final de golfdirecto

El torneo de golfdirecto sale del calendario: ``urlGolfDirecto``; en la Final, la ronda 2 (la vuelta
real), ``urlGolfDirectoFinalR2``, que hay que añadir al crearla. Con --game se fuerza otro.

La ruta del Worker (/comite/resultados/<id>) pide la clave del comité: en la sesión de Claude en la
nube la pone el proxy (credencial del entorno); en un ordenador, en la variable CLAVE_COMITE.
"""
import argparse, json, os, re, sys, urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKER = 'https://cuartillos.cuartillos-golf.workers.dev'


def bajar(game, que, vista, destino):
    url = f'{WORKER}/comite/resultados/{game}?que={que}&vista={vista}'
    cab = {'User-Agent': 'cuartillos-cargar/1.0'}
    if os.environ.get('CLAVE_COMITE'):
        cab['Authorization'] = 'Bearer ' + os.environ['CLAVE_COMITE']
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=cab), timeout=120) as r:
            datos = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f'{que}/{vista}: el Worker respondió {e.code}: {e.read()[:300].decode("utf-8", "replace")}')
    if not datos.startswith(b'PK'):
        sys.exit(f'{que}/{vista}: no es un Excel: {datos[:200]!r}')
    with open(destino, 'wb') as f:
        f.write(datos)
    print(f'  {os.path.basename(destino)}: {len(datos)} bytes')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--temp', type=int, required=True)
    ap.add_argument('--torneo', type=int, required=True)
    ap.add_argument('--carpeta', required=True)
    ap.add_argument('--game', help='id de golfdirecto (si no, el del calendario)')
    a = ap.parse_args()
    cal = json.load(open(os.path.join(REPO, 'datos', 'calendario.json'), encoding='utf-8'))
    t = next((c for c in cal if c['id'] == f'{a.temp}:{a.torneo}'), None)
    if not t:
        sys.exit(f'No está el torneo {a.temp}:{a.torneo} en el calendario')
    final = t.get('tipoTorneo') == 1
    game = a.game
    if not game:
        url = t.get('urlGolfDirectoFinalR2') if final else t.get('urlGolfDirecto')
        if final and not url:
            sys.exit('La Final necesita urlGolfDirectoFinalR2 (la ronda 2, la vuelta real) en el calendario, o --game')
        m = re.search(r'game/([0-9a-f]{24})', url or '')
        if not m:
            sys.exit('El torneo no tiene enlace de golfdirecto en el calendario')
        game = m.group(1)
    os.makedirs(a.carpeta, exist_ok=True)
    base = os.path.join(a.carpeta, f'TORNEO {a.torneo} - ')
    print(f'Torneo {t["id"]} ({t["campo"]}), golfdirecto {game}' + (' (ronda 2 de la Final)' if final and not a.game else ''))
    bajar(game, 'jugadores', 'day', base + 'Jugadores.xlsx')
    bajar(game, 'handicap', 'day', base + 'Resultados HANDICAP.xlsx')
    bajar(game, 'scratch', 'day', base + 'Resultados SCRATCH.xlsx')
    if final:
        bajar(game, 'handicap', 'acc', base + 'Resultados HANDICAP ACUMULADO.xlsx')
    print(f'Listo. Ahora: python herramientas/cargar_torneo.py --temp {a.temp} --torneo {a.torneo} --carpeta "{a.carpeta}"')


if __name__ == '__main__':
    main()
