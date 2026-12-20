"""Vuelca a texto los .docx, .pdf y .xlsx/.xls de una carpeta para buscar en ellos.

Uso: python -I extraer_textos.py <carpeta> <salida.txt> [patrón de ruta]
Solo lee; la salida (con datos de socios) se queda en el scratchpad.
"""
import os
import re
import sys
import zipfile


def docx(p):
    with zipfile.ZipFile(p) as z:
        x = z.read('word/document.xml').decode('utf8', 'replace')
    x = re.sub(r'</w:p>', '\n', x)
    return re.sub(r'<[^>]+>', '', x)


def pdf(p):
    try:
        from pypdf import PdfReader
    except ImportError:
        return '[sin pypdf]'
    return '\n'.join((pg.extract_text() or '') for pg in PdfReader(p).pages)


def xlsx(p):
    """Lector mínimo sin openpyxl: cadenas compartidas + valores de cada hoja."""
    import html
    with zipfile.ZipFile(p) as z:
        nombres = z.namelist()
        ss = []
        if 'xl/sharedStrings.xml' in nombres:
            x = z.read('xl/sharedStrings.xml').decode('utf8', 'replace')
            for si in re.findall(r'<si>(.*?)</si>', x, re.S):
                ss.append(html.unescape(''.join(re.findall(r'<t[^>]*>(.*?)</t>', si, re.S))))
        wbx = z.read('xl/workbook.xml').decode('utf8', 'replace')
        titulos = [html.unescape(t) for t in re.findall(r'<sheet [^>]*name="([^"]+)"', wbx)]
        hojas = sorted((n for n in nombres if re.match(r'xl/worksheets/sheet\d+\.xml$', n)),
                       key=lambda n: int(re.search(r'(\d+)', n.split('/')[-1]).group(1)))
        out = []
        for k, h in enumerate(hojas):
            out.append(f'## hoja: {titulos[k] if k < len(titulos) else h}')
            x = z.read(h).decode('utf8', 'replace')
            for nf, fila in enumerate(re.findall(r'<row[^>]*>(.*?)</row>', x, re.S)):
                if nf >= 400:
                    out.append('[... cortado a 400 filas]')
                    break
                vals = []
                for attrs, cuerpo in re.findall(r'<c([^>]*)>(.*?)</c>', fila, re.S):
                    v = re.search(r'<v>(.*?)</v>', cuerpo, re.S)
                    if 't="s"' in attrs and v:
                        vals.append(ss[int(v.group(1))])
                    elif 't="inlineStr"' in attrs:
                        vals.append(html.unescape(''.join(re.findall(r'<t[^>]*>(.*?)</t>', cuerpo, re.S))))
                    elif v:
                        vals.append(v.group(1))
                vals = [s for s in vals if s.strip()]
                if vals:
                    out.append(' | '.join(vals))
    return '\n'.join(out)


def xls(p):
    try:
        import xlrd
    except ImportError:
        return '[sin xlrd]'
    wb = xlrd.open_workbook(p)
    out = []
    for sh in wb.sheets():
        out.append(f'## hoja: {sh.name}')
        for i in range(min(sh.nrows, 400)):
            vals = [str(v) for v in sh.row_values(i) if str(v).strip()]
            if vals:
                out.append(' | '.join(vals))
    return '\n'.join(out)


LECTORES = {'.docx': docx, '.pdf': pdf, '.xlsx': xlsx, '.xls': xls}


def main():
    raiz, salida = sys.argv[1], sys.argv[2]
    filtro = re.compile(sys.argv[3], re.I) if len(sys.argv) > 3 else None
    with open(salida, 'w', encoding='utf8') as f:
        for d, _, fs in os.walk(raiz):
            for n in sorted(fs):
                p = os.path.join(d, n)
                ext = os.path.splitext(n)[1].lower()
                if ext not in LECTORES or (filtro and not filtro.search(p)):
                    continue
                try:
                    t = LECTORES[ext](p)
                except Exception as e:  # noqa: BLE001
                    t = f'[error: {e}]'
                f.write(f'\n\n######## {os.path.relpath(p, raiz)}\n{t}')
    print('ok', salida)


# Se importa desde final_con_ventaja.py (por xlsx): sin este guardia, importarlo escribía un fichero.
if __name__ == '__main__':
    main()
