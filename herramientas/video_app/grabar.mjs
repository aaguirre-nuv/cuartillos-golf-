// Graba el vídeo de presentación de la app fotograma a fotograma (guion: docs/video-app/guion.md).
//
// Abre herramientas/video_app/escenario.html (1080 x 1920) en un navegador con depuración remota, recorre
// la app dentro de su iframe escena a escena y guarda cada fotograma con su duración. Los tramos quietos
// son un solo fotograma largo; los movimientos, 30 por segundo. Después se monta con montar.ps1.
//
// Requisitos: la raíz del repo servida en http://127.0.0.1:8765 (python -m http.server 8765) y un Edge o
// Chrome con --remote-debugging-port (por defecto 9555). Ruta de playwright-core en PLAYWRIGHT_CORE.
//
// Uso:  node herramientas/video_app/grabar.mjs --salida <carpeta> [--puerto 9555]
// Escribe <carpeta>/fotogramas/*.jpg, <carpeta>/lista.txt (formato concat de ffmpeg) y <carpeta>/duracion.txt.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SALIDA = path.resolve(opt('salida', 'video'));
const PUERTO = opt('puerto', '9555');
const BASE = 'http://127.0.0.1:8765/herramientas/video_app/escenario.html';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);
const FPS = 30;

const dirF = path.join(SALIDA, 'fotogramas');
fs.rmSync(dirF, { recursive: true, force: true });
fs.mkdirSync(dirF, { recursive: true });

const browser = await chromium.connectOverCDP(`http://localhost:${PUERTO}`);
const page = await browser.contexts()[0].newPage();
await page.setViewportSize({ width: 1080, height: 1920 });
await page.goto(BASE);
await page.waitForTimeout(3000);
const app = () => page.frames().find(f => f.url().includes('app.html'));

// ---------- fotogramas ----------
let n = 0, t = 0;
const lista = [];
async function foto(dur) {
  const f = `f${String(++n).padStart(5, '0')}.jpg`;
  await page.screenshot({ path: path.join(dirF, f), type: 'jpeg', quality: 90 });
  lista.push([f, dur]); t += dur;
}
const quieto = (s) => foto(s);
const suave = (p) => p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
async function animar(s, fn) {
  const k = Math.max(1, Math.round(s * FPS));
  for (let i = 1; i <= k; i++) { await fn(suave(i / k)); await foto(1 / FPS); }
}
const esc = (fn, ...a) => page.evaluate(([fn, a]) => window.esc[fn](...a), [fn, a]);

// ---------- acciones sobre la app ----------
async function rotulo(ti, fr) {
  await animar(0.2, p => esc('opRotulo', 1 - p));
  await esc('rotulo', ti, fr, 0);
  await animar(0.3, p => esc('opRotulo', p));
}
async function ir(hash) {
  await animar(0.2, p => esc('velo', p));
  await app().evaluate(h => { location.hash = h; window.scrollTo(0, 0); }, hash);
  await page.waitForTimeout(1800);
  await app().evaluate(() => window.scrollTo(0, 0));
  await animar(0.25, p => esc('velo', 1 - p));
}
async function bajarA(y, s) {
  const y0 = await app().evaluate(() => window.scrollY);
  await animar(s, p => app().evaluate(v => window.scrollTo(0, v), y0 + (y - y0) * p));
}
// Posición (en la pantalla de la app) del primer elemento visible cuyo texto empieza por 'texto'.
async function buscar(texto, sel = 'button, a, h2, [role=tab], .tab') {
  return app().evaluate(([texto, sel]) => {
    const norm = s => (s || '').trim().replace(/\s+/g, ' ');
    const casa = s => texto.startsWith('~') ? norm(s).includes(texto.slice(1)) : norm(s).startsWith(texto);
    const el = [...document.querySelectorAll(sel)].find(e => e.offsetParent !== null && casa(e.innerText));
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top + window.scrollY };
  }, [texto, sel]);
}
async function bajarHasta(texto, margen, s, sel) {
  const e = await buscar(texto, sel);
  if (!e) { console.log('  no encuentro para bajar:', texto); return; }
  const max = await app().evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await bajarA(Math.max(0, Math.min(max, e.top - margen)), s);
}
async function tocar(texto, { pulsar = true, sel } = {}) {
  const e = await buscar(texto, sel);
  if (!e) { console.log('  no encuentro para tocar:', texto); return false; }
  let hecho = false;
  await animar(0.6, async p => {
    await esc('toque', e.x, e.y, p);
    if (pulsar && !hecho && p >= 0.45) {
      hecho = true;
      await app().evaluate(([texto, sel]) => {
        const norm = s => (s || '').trim().replace(/\s+/g, ' ');
        [...document.querySelectorAll(sel)].find(el => el.offsetParent !== null && norm(el.innerText).startsWith(texto))?.click();
      }, [texto, sel || 'button, a, h2, [role=tab], .tab']);
    }
  });
  await esc('toque', 0, 0, 1);
  return true;
}

// ---------- escenas (docs/video-app/guion.md) ----------
console.log('1 portada');
await esc('capa', 'portada', 0); await esc('opRotulo', 0);
await animar(0.5, p => esc('capa', 'portada', p));
await quieto(3);
await animar(0.5, p => esc('capa', 'portada', 1 - p));

console.log('2 inicio');
await rotulo('Lo primero, el próximo torneo', 'Ahora, la Final del 19 de diciembre');
await quieto(2.5);
await bajarHasta('Golpes para la Final', 120, 1.4, 'h2');
await quieto(2);
await bajarA(0, 1);
await quieto(0.4);

console.log('3 ficha de la Final');
await tocar('Ver torneo');
await page.waitForTimeout(1500);
await rotulo('Todo de la Final en una ficha', 'Salidas, cena, amigo invisible y tus golpes de ventaja');
await quieto(1.5);
await bajarHasta('Cena de Navidad', 60, 1.8, 'h2');
await quieto(2.2);
await bajarHasta('Amigo invisible', 60, 1.3, 'h2');
await quieto(2.2);
// Con inscritos, la ficha enseña su lista (con los golpes de cada uno) en lugar de «Golpes de ventaja».
await bajarHasta('~INSCRITOS', 60, 1.2, 'section span, section div');
await quieto(1.2);

console.log('4 inscribirse');
await bajarHasta('Inscribirme en golfdirecto', 330, 1.2);
await rotulo('Te inscribes desde aquí', 'El botón te lleva a golfdirecto');
await tocar('Inscribirme en golfdirecto', { pulsar: false });
await quieto(1.6);

console.log('5 calendario');
await ir('#/calendario');
await rotulo('El calendario', 'El circuito y las ligas CSC, juntos');
await quieto(2);
await tocar('Circuito');
await quieto(1.6);
await tocar('Todo');
await quieto(1);

console.log('6 torneo jugado');
await ir('#/torneo/2026%3A10');
await rotulo('Cada torneo, con sus tarjetas', 'Toca a un jugador y ves su vuelta hoyo a hoyo');
await quieto(1.5);
await tocar('1 Luis Fernandez');
await page.waitForTimeout(1200);
await quieto(2.5);
if (!(await tocar('Neto', { sel: 'button, [role=tab]' }))) await tocar('Bruto', { sel: 'button, [role=tab]' });
await quieto(2);
await app().evaluate(() => {
  const c = [...document.querySelectorAll('button, a, [aria-label]')].find(e => e.offsetParent !== null && (/cerrar/i.test(e.getAttribute('aria-label') || '') || /^(×|✕|Cerrar)$/.test((e.innerText || '').trim())));
  if (c) c.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
});

console.log('7 clasificación');
await ir('#/clasificacion');
await rotulo('La clasificación', 'General y por equipos, siempre al día');
await quieto(2);
await bajarA(420, 1.2);
await quieto(0.8);
await bajarA(0, 0.6);
await tocar('Equipos');
await quieto(2);

console.log('8 ficha de jugador');
await ir('#/jugador/Alvaro%20Aguirre');
await rotulo('Tu ficha', 'Tus torneos, tus puntos y tu hándicap');
await quieto(2);
await bajarA(380, 1.4);
await quieto(2);

console.log('9 estadísticas');
await ir('#/estadisticas');
await rotulo('Estadísticas', 'Campos, hoyos y temporadas');
await quieto(1.5);
await bajarA(700, 2);
await quieto(1.6);

console.log('10 ligas CSC');
await ir('#/csc');
await rotulo('Ligas CSC', 'Cómo vamos con la Federación de Madrid');
await quieto(1.5);
await tocar('Fin de semana');
await quieto(2);

console.log('11 guía de etiqueta');
await ir('#/etiqueta');
await rotulo('Guía de etiqueta', 'Cómo jugar entre todos');
await quieto(1);
await tocar('Green');
await quieto(1.6);

console.log('12 cierre');
await animar(0.6, p => esc('capa', 'cierre', p));
await quieto(4.5);

// ---------- lista para ffmpeg ----------
const txt = lista.map(([f, d]) => `file 'fotogramas/${f}'\nduration ${d.toFixed(5)}`).join('\n') + `\nfile 'fotogramas/${lista[lista.length - 1][0]}'\n`;
fs.writeFileSync(path.join(SALIDA, 'lista.txt'), txt);
fs.writeFileSync(path.join(SALIDA, 'duracion.txt'), t.toFixed(2));
console.log(`${n} fotogramas · ${t.toFixed(1)} s`);
await page.close();
await browser.close().catch(() => {});
