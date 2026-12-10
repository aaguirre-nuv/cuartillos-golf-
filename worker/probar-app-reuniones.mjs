// Recorrido de «Comité → Reuniones» en app.html contra el Worker local (lo lanza
// probar-reuniones.ps1 -Pantalla, que antes sube una reunión de prueba con dos pendientes: uno vencido
// para Álvaro Nieto y otro sin fecha). Uso: node probar-app-reuniones.mjs <url de app.html> <clave> <carpeta capturas>
// Necesita playwright-core (variable PLAYWRIGHT_CORE con su ruta) y Microsoft Edge instalado.
import { createRequire } from 'node:module';
const [, , APP, clave, capturas] = process.argv;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);

const navegador = await chromium.launch({ channel: 'msedge', headless: true });
const pag = await navegador.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errores = [];
pag.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
pag.on('pageerror', e => errores.push(String(e)));
pag.on('dialog', d => { errores.push('ventanita del navegador: ' + d.message()); d.dismiss(); });
let fallos = 0;
const caso = async (nombre, fn) => {
  try { await fn(); console.log('OK     ' + nombre); }
  catch (e) { fallos++; console.log('FALLO  ' + nombre + ' → ' + String(e.message || e).split('\n')[0]); }
};
const ve = (txt) => pag.getByText(txt, { exact: false }).first().waitFor({ timeout: 8000 });

await pag.goto(APP + '#/comite');
await pag.locator('#clave-comite').fill(clave);
await pag.getByRole('button', { name: 'Entrar con mi clave' }).click();
await caso('la tarjeta «Reuniones» sale en el comité', () => pag.getByRole('link', { name: /Reuniones/ }).waitFor({ timeout: 8000 }));
await pag.getByRole('link', { name: /Reuniones/ }).click();

await caso('arriba, «Pendientes abiertos (3)»', () => ve('Pendientes abiertos (3)'));
const grupo = (t) => pag.locator('[data-grupo]', { hasText: t });
await caso('por defecto, por responsable: el compartido sale en los dos y los sin nadie en «Sin asignar»', async () => {
  for (const t of ['Álvaro', 'David', 'Álvaro Nieto', 'Sin asignar']) await grupo(t).first().waitFor({ timeout: 8000 });
  const n = await pag.locator('[data-pend]', { hasText: 'Sesión de GitHub' }).count();
  if (n !== 2) throw new Error('el compartido sale ' + n + ' veces');
});
// Los botones de la segunda copia de un pendiente compartido actúan en esa misma copia.
const copias = pag.locator('[data-pend]', { hasText: 'Sesión de GitHub' });
await copias.nth(1).getByRole('button', { name: 'cambiar' }).click();
await caso('compartido: «cambiar» en la segunda copia abre su formulario ahí', async () => {
  if (!(await copias.nth(1).locator('select[id^="reun-e-tema-"]').isVisible())) throw new Error('no se abre en la segunda copia');
});
await copias.nth(1).getByRole('button', { name: 'Resuelto' }).click();
await caso('compartido: «Resuelto» en la segunda copia pide la nota ahí', async () => {
  if (!(await copias.nth(1).locator('input[id^="reun-nota-"]').isVisible())) throw new Error('no se abre en la segunda copia');
});
await pag.getByRole('button', { name: 'Por tema' }).click();
await caso('por tema: «La Final y fin de año» con su pendiente y «Sin tema»', async () => {
  await grupo('La Final y fin de año').waitFor({ timeout: 8000 }); await grupo('Sin tema').waitFor({ timeout: 8000 });
  const t = await pag.locator('[data-pend]').first().innerText();
  if (!t.includes('Preguntar en Las Huertas')) throw new Error('primero: ' + t.slice(0, 40));
});
await pag.reload();
await caso('la agrupación elegida se recuerda al recargar', () => grupo('La Final y fin de año').waitFor({ timeout: 8000 }));
await pag.getByRole('button', { name: 'Por fecha' }).click();
// Esperar a que se pinte «Por fecha» (sin grupos), para no leer filas de la vista anterior.
await pag.locator('button.chip.on', { hasText: 'Por fecha' }).waitFor({ timeout: 8000 });
await pag.waitForFunction(() => !document.querySelector('[data-grupo]'), null, { timeout: 8000 });
await caso('el de fecha va primero y en rojo (vencido); el sin fecha, después', async () => {
  const filas = pag.locator('[data-pend]');
  const t0 = await filas.nth(0).innerText(), t1 = await filas.nth(1).innerText();
  if (!t0.includes('Preguntar en Las Huertas') || !t1.includes('Sesión de GitHub')) throw new Error('orden: ' + t0.slice(0, 40) + ' / ' + t1.slice(0, 40));
  const color = await filas.nth(0).locator('[data-vencido]').evaluate(e => getComputedStyle(e).color);
  if (color !== 'rgb(138, 15, 34)') throw new Error('color del vencido: ' + color);
});
await caso('sale de qué reunión viene y quién lo lleva', async () => { await ve('Álvaro Nieto'); await ve('reunión del 10 dic'); });
await pag.screenshot({ path: capturas + '/reuniones.png', fullPage: true });

// Resolver el segundo sin que la vista suba (página alargada para que haya desplazamiento).
await pag.evaluate(() => { document.body.style.paddingBottom = '2000px'; });
await pag.locator('[data-pend]').nth(1).scrollIntoViewIfNeeded();
await pag.evaluate(() => window.scrollBy(0, 150));
const antes = await pag.evaluate(() => Math.round(window.scrollY));
await pag.locator('[data-pend]').nth(1).getByRole('button', { name: 'Resuelto' }).click();
await caso('«Resuelto» pide una nota opcional antes de marcar', () => pag.locator('[data-pend]').nth(1).locator('input[id^="reun-nota-"]').waitFor({ timeout: 8000 }));
await pag.locator('[data-pend]').nth(1).locator('input[id^="reun-nota-"]').fill('hecha el día 12');
await pag.locator('[data-pend]').nth(1).getByRole('button', { name: 'Marcar resuelto' }).click();
await caso('«Resuelto» baja la cuenta a 2', () => ve('Pendientes abiertos (2)'));
await caso('y la vista no sube arriba', async () => {
  const y = await pag.evaluate(() => Math.round(window.scrollY));
  if (antes < 100 || y < antes - 5) throw new Error('scroll ' + antes + ' → ' + y);
});

// Añadir uno a mano, con HTML en el texto: tiene que salir tal cual.
await pag.getByText('+ Añadir pendiente').click();
await caso('el formulario de añadir tiene selector de tema', () => pag.locator('select#reun-tema').waitFor({ timeout: 8000 }));
await caso('el texto tiene un máximo de 1.000 caracteres', async () => { if (await pag.locator('#reun-texto').getAttribute('maxlength') !== '1000') throw new Error('sin maxlength'); });
await pag.getByRole('button', { name: 'Apuntar' }).click();
await caso('sin texto, el aviso sale junto al formulario y a la vista', async () => {
  const av = pag.locator('#reun-aviso-nuevo');
  await av.getByText('Escribe qué hay que hacer').waitFor({ timeout: 8000 });
  const caja = await av.boundingBox(), alto = await pag.evaluate(() => window.innerHeight);
  if (!caja || caja.y < 0 || caja.y > alto) throw new Error('fuera de la vista: ' + JSON.stringify(caja));
});
await pag.locator('#reun-texto').fill('Probar <b>negrita</b>');
await pag.locator('#reun-quien').fill('David');
await pag.locator('#reun-para').fill('2027-01-15');
await pag.getByRole('button', { name: 'Apuntar' }).click();
await caso('el nuevo sale tal cual, sin negrita', async () => {
  await ve('Probar <b>negrita</b>');
  if (await pag.locator('[data-pend] b', { hasText: 'negrita' }).count()) throw new Error('lo pintó como HTML');
  await ve('Pendientes abiertos (3)');
});

// Cambiar tema y responsable desde la fila.
const cajas = pag.locator('[data-pend]', { hasText: 'Revisar las cajas' });
await cajas.getByRole('button', { name: 'cambiar' }).click();
await cajas.locator('select[id^="reun-e-tema-"]').selectOption('premios');
await cajas.locator('input[id^="reun-e-quien-"]').fill('Alfonso');
await cajas.getByRole('button', { name: 'Guardar' }).click();
await pag.getByRole('button', { name: 'Por tema' }).click();
await caso('«cambiar»: sale en «Premios y material» con Alfonso', async () => {
  const g = pag.locator('[data-grupo-lista]', { has: grupo('Premios y material') });
  await grupo('Premios y material').waitFor({ timeout: 8000 });
  const t = await g.innerText();
  if (!t.includes('Revisar las cajas') || !t.includes('Alfonso')) throw new Error(t.slice(0, 120));
});
await pag.screenshot({ path: capturas + '/reuniones-temas.png', fullPage: true });
await pag.getByRole('button', { name: 'Por fecha' }).click();

// Ficha de la reunión.
await pag.getByRole('link', { name: /La app nueva/ }).click();
await caso('la ficha enseña los temas tratados (con salto de línea y ñ)', async () => { await ve('Entrada al comité: David entra con su clave'); await ve('Decide el fin de semana; ñandú'); });
await caso('y sus pendientes, el resuelto con «reabrir»', async () => { await ve('Preguntar en Las Huertas'); await ve('Sesión de GitHub con David'); await pag.getByRole('button', { name: /reabrir/ }).first().waitFor({ timeout: 8000 }); });
await caso('el resuelto enseña su nota', () => ve('hecha el día 12'));
await pag.screenshot({ path: capturas + '/reunion.png', fullPage: true });
await pag.getByRole('button', { name: /reabrir/ }).first().click();
await caso('«reabrir» lo devuelve a abierto', () => pag.locator('[data-pend]', { hasText: 'Sesión de GitHub' }).getByRole('button', { name: 'Resuelto' }).waitFor({ timeout: 8000 }));

await caso('sin errores ni ventanitas del navegador', async () => { if (errores.length) throw new Error(errores.join(' | ')); });
await navegador.close();
process.exit(fallos ? 1 : 0);
