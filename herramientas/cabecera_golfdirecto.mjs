// Renderiza herramientas/cabecera_golfdirecto.html a una imagen de 1900 x 400 (lo que pide golfdirecto
// en Microsite → Imágenes; --ancho para otra medida) para la cabecera del micrositio de golfdirecto. Usa un navegador Chromium/Edge ya abierto con depuración remota
// (por defecto el puerto 9555) y playwright-core.
//
// Uso:
//   node herramientas/cabecera_golfdirecto.mjs --salida img/golfdirecto-cabecera.jpg
//        [--titulo "LIGA 2026"] [--subtitulo "..."] [--navidad] [--ancho 1900] [--alto 400] [--izq 255]
//        [--puerto 9555] [--playwright <ruta>]
// Vista previa de WhatsApp (img/og-app.jpg): --ancho 1200 --alto 630 --izq 80
//
// Solo genera el fichero; subirlo a golfdirecto se hace a mano o aparte.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const salida = opt('salida');
if (!salida) { console.error('Falta --salida'); process.exit(2); }
const puerto = opt('puerto', '9555');
const pw = opt('playwright', process.env.PLAYWRIGHT_CORE);
if (!pw) { console.error('Indica la ruta de playwright-core con --playwright o PLAYWRIGHT_CORE'); process.exit(2); }
const { chromium } = createRequire(import.meta.url)(pw);

const dir = path.dirname(fileURLToPath(import.meta.url));
const url = new URL(pathToFileURL(path.join(dir, 'cabecera_golfdirecto.html')));
if (opt('titulo')) url.searchParams.set('titulo', opt('titulo'));
if (opt('subtitulo')) url.searchParams.set('subtitulo', opt('subtitulo'));
if (args.includes('--navidad')) url.searchParams.set('navidad', '1');
const ancho = parseInt(opt('ancho', '1900'), 10);
url.searchParams.set('ancho', String(ancho));
const alto = parseInt(opt('alto', '400'), 10);
url.searchParams.set('alto', String(alto));
if (opt('izq')) url.searchParams.set('izq', opt('izq'));

const browser = await chromium.connectOverCDP(`http://localhost:${puerto}`);
const ctx = browser.contexts()[0];
const page = await ctx.newPage();
await page.setViewportSize({ width: ancho, height: alto });
await page.goto(url.href);
await page.waitForTimeout(800);
const tipo = salida.toLowerCase().endsWith('.png') ? 'png' : 'jpeg';
await page.screenshot({ path: salida, type: tipo, quality: tipo === 'jpeg' ? 92 : undefined, clip: { x: 0, y: 0, width: ancho, height: alto } });
await page.close();
await browser.close().catch(() => {});
console.log('Escrita', salida);
