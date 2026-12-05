"""Pasa las inscripciones CSC del bin de JSONBin a D1, como histórico (docs/inscripciones-csc.md).

Uso:  python herramientas/migrar_inscripciones_jsonbin.py                 (solo resume lo que hay)
      python herramientas/migrar_inscripciones_jsonbin.py --sql <fichero>  (además escribe el SQL)
Después, desde worker/:  npx wrangler d1 execute cuartillos --remote --file <fichero>

La clave se lee de la variable de entorno JSONBIN_KEY (la maestra de la cuenta, que hasta el
2026-12-05 iba escrita en microsite.html); nunca se escribe en este guion ni en el SQL.

Formato del bin: {"ES": {"ES6_2026": [nombres], "ES6_2026_parejas": [...], "ES6_2026_res": "G"}, "FS": {...}}.
- Las listas de nombres pasan a `inscripciones` con alta NULL y alta_por 'jsonbin'.
- Las asignaciones pasan a `convocatorias` con por 'jsonbin'. Las del formato viejo (lista de
  listas) se convierten: 2 nombres = fourball, 1 = individual.
- Los `_res` no se migran: los resultados salen de las actas (csc2.json).
Se puede relanzar: el SQL usa INSERT OR IGNORE y no duplica inscripciones activas.
"""
import argparse
import json
import os
import re
import sys
import urllib.request

BIN = '69d3c0aaaaba882197ccddef'
CLAVE_RE = re.compile(r'^(.+)_(\d{4})(_parejas|_res)?$')


def q(s):
    return "'" + str(s).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sql', help='fichero donde escribir el SQL (fuera del repo)')
    a = ap.parse_args()
    clave = os.environ.get('JSONBIN_KEY')
    if not clave:
        sys.exit('Falta la variable de entorno JSONBIN_KEY')
    req = urllib.request.Request(f'https://api.jsonbin.io/v3/b/{BIN}/latest',
                                 # Sin User-Agent propio, el Cloudflare de JSONBin rechaza a Python con 403.
                                 headers={'X-Master-Key': clave, 'X-Bin-Meta': 'false', 'User-Agent': 'cuartillos-migracion/1.0'})
    with urllib.request.urlopen(req, timeout=30) as r:
        datos = json.load(r)

    ins, conv, ignorado = [], [], []
    for liga, claves in datos.items():
        if liga not in ('ES', 'FS') or not isinstance(claves, dict):
            ignorado.append(liga)
            continue
        for k, v in claves.items():
            m = CLAVE_RE.match(k)
            if not m:
                ignorado.append(f'{liga}.{k}')
                continue
            enc, temp, suf = m.group(1), int(m.group(2)), m.group(3)
            if suf == '_res':
                continue
            if suf == '_parejas':
                par = []
                for p in v or []:
                    if isinstance(p, dict):
                        par.append({'tipo': p.get('tipo'), 'jugadores': p.get('jugadores', [])})
                    elif isinstance(p, list):
                        par.append({'tipo': 'fourball' if len(p) == 2 else 'individual', 'jugadores': p})
                if par:
                    conv.append((temp, liga, enc, par))
            else:
                for n in dict.fromkeys(v or []):  # sin repetidos, en su orden
                    ins.append((temp, liga, enc, n))

    print(f'Inscripciones: {len(ins)} en {len({(t, l, e) for t, l, e, _ in ins})} encuentros')
    for t, l, e in sorted({(t, l, e) for t, l, e, _ in ins}):
        print(f'  {t} {l} {e}: {sum(1 for x in ins if x[:3] == (t, l, e))}')
    print(f'Asignaciones: {len(conv)} ' + ', '.join(f'{t} {l} {e}' for t, l, e, _ in conv))
    if ignorado:
        print('Ignorado (formato desconocido): ' + ', '.join(ignorado))

    if a.sql:
        lineas = []
        for t, l, e, n in ins:
            lineas.append('INSERT OR IGNORE INTO inscripciones (temporada, liga, encuentro, jugador, alta, alta_por) '
                          f'VALUES ({t}, {q(l)}, {q(e)}, {q(n)}, NULL, \'jsonbin\');')
        for t, l, e, par in conv:
            lineas.append('INSERT OR IGNORE INTO convocatorias (temporada, liga, encuentro, parejas, actualizado, por) '
                          f'VALUES ({t}, {q(l)}, {q(e)}, {q(json.dumps(par, ensure_ascii=False))}, NULL, \'jsonbin\');')
        with open(a.sql, 'w', encoding='utf-8') as f:
            f.write('\n'.join(lineas) + '\n')
        print(f'SQL: {len(lineas)} sentencias en {a.sql}')


if __name__ == '__main__':
    main()
