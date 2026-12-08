// Gráfica de hándicap en la ficha del jugador de app.html (2026-12-08), contra el Worker publicado.
// La app se sirve en local; las llamadas al Worker se dejan pasar y se les añade CORS (el Worker solo
// admite el origen de GitHub Pages). Solo lee. Uso, desde worker/, con la app servida en <url>:
//   PLAYWRIGHT_CORE=<ruta> node probar-app-handicap.mjs <url de app.html> <carpeta capturas>
import { createRequire } from 'node:module';
const [, , APP, capturas] = process.argv;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);
const WORKER = 'https://cuartillos.cuartillos-golf.workers.dev';

const navegador = await chromium.launch({ channel: 'msedge', headless: true });
let cortarWorker = false;
const nueva = async (ancho, alto) => {
  const pag = await navegador.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2 });
  pag.errores = [];
  pag.on('console', m => { if (m.type() === 'error') pag.errores.push(m.text()); });
  pag.on('pageerror', e => pag.errores.push(String(e)));
  await pag.route(WORKER + '/**', async ruta => {
    if (cortarWorker) return ruta.abort();
    const r = await ruta.fetch();
    await ruta.fulfill({ response: r, headers: { ...r.headers(), 'access-control-allow-origin': '*' } });
  });
  return pag;
};
let fallos = 0;
const caso = async (nombre, fn) => {
  try { await fn(); console.log('OK     ' + nombre); }
  catch (e) { fallos++; console.log('FALLO  ' + nombre + ' → ' + String(e.message || e).split('\n')[0]); }
};
const graf = (pag) => pag.locator('section.card', { has: pag.locator('.hcp-graf') });

// 1. Carlos Maestro: el maestro tiene su licencia vieja; el Worker da la serie de la nueva.
let pag = await nueva(390, 844);
await pag.goto(APP + '#/jugador/' + encodeURIComponent('Carlos Maestro'));
await caso('sale la sección Hándicap con la gráfica', () => graf(pag).waitFor({ timeout: 10000 }));
const serie = await (await fetch(WORKER + '/handicaps/CM00188458')).json();
const ult = serie.serie[serie.serie.length - 1];
const coma = v => v.toFixed(1).replace('.', ',');
await caso(`el último valor es el del Worker (${coma(ult.h)})`, async () => {
  const t = await graf(pag).locator('.head').innerText();
  if (!t.includes(coma(ult.h))) throw new Error(t);
});
await caso('la cabecera de la ficha enseña el mismo hándicap', async () => {
  const t = await pag.locator('.pagehead').innerText();
  if (!t.includes(coma(ult.h))) throw new Error(t.replace(/\s+/g, ' '));
});
await caso('la línea tiene tramos (path con datos)', async () => {
  const d = await graf(pag).locator('svg path').nth(1).getAttribute('d');
  if (!d || d.length < 20) throw new Error('path vacío');
});
await caso('eje: el hándicap más alto arriba (Álvaro, 2026-12-08)', async () => {
  const ys = await graf(pag).locator('.hcp-graf svg text[text-anchor="end"]').evaluateAll(ts =>
    ts.map(t => ({ v: +t.textContent, y: +t.getAttribute('y') })));
  const arriba = ys.reduce((a, b) => (b.y < a.y ? b : a)), abajo = ys.reduce((a, b) => (b.y > a.y ? b : a));
  if (!(arriba.v > abajo.v)) throw new Error(JSON.stringify(ys));
});
await caso('si el mejor se repite, la vez más reciente (Carlos: 0,8 en oct 2023 y may 2026 → may 2026)', async () => {
  const t = (await graf(pag).locator('.grid3').innerText()).replace(/\s+/g, ' ');
  if (!/0,8 Mejor · may 2026/.test(t)) throw new Error(t);
});
await caso('resumen: mejor, peor y cambio del periodo, y las dos marcas en la gráfica', async () => {
  const t = await graf(pag).innerText();
  if (!/Mejor ·/.test(t) || !/Peor ·/.test(t) || !/(Sube|Baja|Igual) desde \d{4}/.test(t)) throw new Error(t.slice(0, 300));
  const n = await graf(pag).locator('.hcp-graf svg text[font-weight="700"]').count();
  if (n < 3) throw new Error(n + ' textos en negrita (mejor, peor y valor final)');
});
await caso('últimos cambios: 6 como mucho, con sube o baja', async () => {
  const t = await graf(pag).innerText();
  if (!/Últimos cambios/.test(t) || !/(sube|baja) \d/.test(t)) throw new Error(t.slice(0, 200));
});
await graf(pag).screenshot({ path: capturas + '/hcp-carlos-todo.png' });

await caso('al pasar por la gráfica sale el dato', async () => {
  const bb = await graf(pag).locator('.hcp-graf svg').boundingBox();
  await pag.mouse.move(bb.x + bb.width * 0.6, bb.y + bb.height / 2);
  const tip = graf(pag).locator('.hcp-tip');
  await tip.waitFor({ state: 'visible', timeout: 2000 });
  const t = await tip.innerText();
  if (!/desde el/.test(t)) throw new Error(t);
});
await graf(pag).screenshot({ path: capturas + '/hcp-carlos-dato.png' });

await caso('«1 año» cambia el periodo', async () => {
  const antes = await graf(pag).locator('.hcp-graf svg').getAttribute('aria-label');
  await graf(pag).getByRole('button', { name: '1 año' }).click();
  await pag.waitForTimeout(800);
  const despues = await graf(pag).locator('.hcp-graf svg').getAttribute('aria-label');
  if (antes === despues) throw new Error(despues);
  if (!(await graf(pag).getByRole('button', { name: '1 año' }).getAttribute('aria-pressed') === 'true')) throw new Error('no marcado');
});
await graf(pag).screenshot({ path: capturas + '/hcp-carlos-1año.png' });
await caso('sin errores en la consola', () => { if (pag.errores.length) throw new Error(pag.errores.join(' | ')); });

// 2. Un socio con historia larga, en ordenador.
pag = await nueva(1280, 900);
await pag.goto(APP + '#/jugador/' + encodeURIComponent('Alfonso Hidalgo'));
await caso('Alfonso Hidalgo: gráfica desde 2018', async () => {
  await graf(pag).waitFor({ timeout: 10000 });
  const t = await graf(pag).locator('.hcp-graf svg').getAttribute('aria-label');
  if (!/2018/.test(t)) throw new Error(t);
});
await graf(pag).screenshot({ path: capturas + '/hcp-alfonso-ordenador.png' });
await caso('sin errores en la consola (ordenador)', () => { if (pag.errores.length) throw new Error(pag.errores.join(' | ')); });

// 3. Sin Worker: tira de handicaps.json y lo dice.
cortarWorker = true;
pag = await nueva(390, 844);
await pag.goto(APP + '#/jugador/' + encodeURIComponent('Alfonso Hidalgo'));
await caso('sin Worker: sale la gráfica con el histórico y el aviso', async () => {
  await graf(pag).waitFor({ timeout: 12000 });
  const t = await graf(pag).innerText();
  if (!/Sin conexión con el servidor del club/.test(t)) throw new Error(t.slice(-200));
});

await navegador.close();
console.log(fallos ? `${fallos} fallos` : 'todo bien');
process.exit(fallos ? 1 : 0);
