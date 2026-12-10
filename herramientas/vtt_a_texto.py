"""Pasa una transcripción de Teams (.vtt) a texto compacto: una línea por intervención,
con la hora de inicio y quién habla, juntando los trozos seguidos de la misma persona.

Uso:  python herramientas/vtt_a_texto.py <entrada.vtt> <salida.txt>

La transcripción de una reunión del comité es privada: la salida va a `privado/`
(ignorado por git), nunca a `docs/`. Del texto se saca el acta, sin datos privados.
"""
import io
import re
import sys

entrada, salida = sys.argv[1], sys.argv[2]
texto = io.open(entrada, encoding='utf-8-sig').read()

bloques = re.split(r'\r?\n\r?\n', texto)
filas = []  # [hora, quien, texto]
for b in bloques:
    m = re.search(r'(\d\d:\d\d:\d\d)\.\d+ --> ', b)
    if not m:
        continue
    cuerpo = b[m.end():].split('\n', 1)
    cuerpo = cuerpo[1] if len(cuerpo) > 1 else ''
    v = re.search(r'<v ([^>]+)>(.*?)(?:</v>|$)', cuerpo, re.S)
    quien, dicho = (v.group(1), v.group(2)) if v else ('?', cuerpo)
    dicho = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', dicho)).strip()
    if not dicho:
        continue
    if filas and filas[-1][1] == quien:
        filas[-1][2] += ' ' + dicho
    else:
        filas.append([m.group(1), quien, dicho])

with io.open(salida, 'w', encoding='utf-8') as f:
    for hora, quien, dicho in filas:
        f.write(f'[{hora}] {quien}: {dicho}\n')
print(f'{len(filas)} intervenciones -> {salida}')
