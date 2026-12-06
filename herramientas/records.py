"""Récords e hitos del circuito: aviso cuando un torneo nuevo bate o iguala alguno.

Mismas reglas que la sección «Récords e hitos» de app.html (Álvaro, 2026-12-06):
- Récords: solo socios (no invitado en la tarjeta ni en la clasificación, y con fila de clasificación).
- Hitos (hoyo en uno, albatros, eagle): todos, marcando al invitado.
- El campo sale del calendario (campoR1/R2 en los torneos a dos vueltas).

Lo llama herramientas/cargar_torneo.py con las tarjetas y clasificaciones nuevas, antes de escribir:
    avisos(nuevas_tarjetas, nuevas_clasificaciones)  -> lista de frases
Suelto: python herramientas/records.py   (enseña los récords actuales)
"""
import json
from pathlib import Path

DATOS = Path(__file__).resolve().parent.parent / 'datos'


def _racha(c):
    m = r = 0
    for i in range(1, 19):
        x = c['hoyos'].get(str(i))
        if x and x.get('b') and x['b'] <= x['p']:
            r += 1
            m = max(m, r)
        else:
            r = 0
    return m


MEDIDAS = [
    ('Mejor vuelta en bruto', lambda c: c['total'] - c['parTotal'], True),
    ('Mejor vuelta en neto', lambda c: c['netoTotal'] - c['parTotal'], True),
    ('Más hoyos bajo par en una vuelta', lambda c: (c.get('birdie') or 0) + (c.get('eagle') or 0), False),
    ('Más pares en una vuelta', lambda c: c.get('par') or 0, False),
    ('Racha de pares o mejor', _racha, False),
    ('Mejores 9 hoyos en bruto', lambda c: min(c['ida'] - c['parIda'], c['vta'] - c['parVta']), True),
]


def _leer(nombre):
    f = DATOS / nombre
    return json.loads(f.read_text(encoding='utf-8')) if f.exists() else []


def _vueltas(tarjetas, clas, cal):
    por_id = {t['id']: t for t in cal}
    fila = {(r['idTorneo'], r['idTempJugador'].split(':', 1)[1].upper()): r for r in clas}
    out = []
    for c in tarjetas:
        if not c.get('total') or not c.get('hoyos'):
            continue
        tid = f"{c['temp']}:{c['ntorn']}"
        t = por_id.get(tid, {})
        f = fila.get((tid, c['nombre'].upper()))
        campo = (t.get('campoR%d' % c['ronda']) if t.get('dobleVuelta') and c.get('ronda') else t.get('campo')) or c['campo']
        out.append({'c': c, 'campo': campo, 'socio': not c.get('invitado') and f is not None and f.get('tipoParticipacion') != 'Inv'})
    return out


def _mejor(vs, fn, menor):
    vals = [fn(v['c']) for v in vs]
    return (min(vals) if menor else max(vals)) if vals else None


def avisos(nuevas_t, nuevas_c):
    cal = _leer('calendario.json')
    temps = sorted({t['temporada'] for t in cal})
    viejas_t = [c for a in temps for c in _leer(f'tarjetas_{a}.json')]
    viejas_c = [r for a in temps for r in _leer(f'clasificacion_{a}.json')]
    antes = [v for v in _vueltas(viejas_t, viejas_c, cal) if v['socio']]
    nuevas = _vueltas(nuevas_t, list(viejas_c) + list(nuevas_c), cal)
    frases = []
    for v in nuevas:
        c = v['c']
        for k, h in c['hoyos'].items():
            if h.get('b') and h.get('p') and h['b'] - h['p'] <= -2:
                tipo = 'HOYO EN UNO' if h['b'] == 1 else 'ALBATROS' if h['b'] - h['p'] <= -3 else 'eagle'
                frases.append(f"{tipo}: {c['nombre']}{'' if v['socio'] else ' (invitado)'}, hoyo {k} (par {h['p']}) en {h['b']}")
    soc = [v for v in nuevas if v['socio']]
    for titulo, fn, menor in MEDIDAS:
        previo = _mejor(antes, fn, menor)
        for v in soc:
            x = fn(v['c'])
            if previo is None or (x < previo if menor else x > previo):
                frases.append(f"¡RÉCORD! {titulo}: {v['c']['nombre']} con {x} (antes {previo})")
            elif x == previo:
                frases.append(f"Iguala el récord · {titulo}: {v['c']['nombre']} con {x}")
    for titulo, fn, menor in MEDIDAS[:2]:
        for v in soc:
            del_campo = [a for a in antes if a['campo'].upper() == v['campo'].upper()]
            previo = _mejor(del_campo, fn, menor)
            x = fn(v['c'])
            if previo is not None and x < previo:
                frases.append(f"Récord de {v['campo']} · {titulo.lower()}: {v['c']['nombre']} con {x} (antes {previo})")
            elif previo is not None and x == previo:
                frases.append(f"Iguala el récord de {v['campo']} · {titulo.lower()}: {v['c']['nombre']} con {x}")
    return frases


if __name__ == '__main__':
    cal = _leer('calendario.json')
    temps = sorted({t['temporada'] for t in cal})
    vs = [v for v in _vueltas([c for a in temps for c in _leer(f'tarjetas_{a}.json')],
                              [r for a in temps for r in _leer(f'clasificacion_{a}.json')], cal) if v['socio']]
    for titulo, fn, menor in MEDIDAS:
        b = _mejor(vs, fn, menor)
        print(f"{titulo}: {b} · " + ', '.join(sorted({v['c']['nombre'] for v in vs if fn(v['c']) == b})))
