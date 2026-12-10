// Recorrido de «Propuestas e ideas» del comité en app.html contra el Worker local (lo lanza
// probar-propuestas.ps1 -Pantalla). Uso: node probar-app-propuestas.mjs <url de app.html> <clave> <carpeta capturas>
// Necesita playwright-core (variable PLAYWRIGHT_CORE con su ruta) y Microsoft Edge instalado.
import { createRequire } from 'node:module';
const [, , APP, clave, capturas] = process.argv;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);

const navegador = await chromium.launch({ channel: 'msedge', headless: true });
const pag = await navegador.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errores = [];
pag.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
pag.on('pageerror', e => errores.push(String(e)));
pag.on('dialog', d => d.accept(clave));
let fallos = 0;
const caso = async (nombre, fn) => {
  try { await fn(); console.log('OK     ' + nombre); }
  catch (e) { fallos++; console.log('FALLO  ' + nombre + ' → ' + String(e.message || e).split('\n')[0]); }
};
const ve = (txt) => pag.getByText(txt, { exact: false }).first().waitFor({ timeout: 8000 });

await pag.goto(APP + '#/comite');
await pag.getByRole('button', { name: 'Entrar con mi clave' }).click();
await caso('entra al comité y está la tarjeta de propuestas', () => pag.getByRole('link', { name: /Propuestas e ideas/ }).waitFor({ timeout: 8000 }));
await pag.getByRole('link', { name: /Propuestas e ideas/ }).click();
await caso('vacía al empezar', () => ve('Todavía no hay ninguna'));
await pag.locator('#prop-nueva').fill('Añadir una pestaña de sugerencias\npara no olvidar las ideas');
await pag.getByRole('button', { name: 'Apuntar' }).click();
await caso('la propuesta sale en «Por decidir» con su autor', async () => { await ve('para no olvidar las ideas'); await ve('Por decidir'); await ve('Álvaro'); });
await pag.screenshot({ path: capturas + '/propuestas-nueva.png', fullPage: true });
await pag.getByText('Comentar o cambiar el estado').first().click();
await pag.locator('textarea[id^="prop-c-"]').first().fill('Me parece bien, la vemos en la próxima reunión');
await pag.getByRole('button', { name: 'Comentar', exact: true }).click();
await caso('el comentario sale debajo', () => ve('la vemos en la próxima reunión'));
await pag.getByText('Comentar o cambiar el estado').first().click();
await pag.getByRole('button', { name: 'Aceptada' }).click();
await caso('pasa a «Aceptadas»', async () => { await pag.locator('h2', { hasText: 'Aceptadas' }).waitFor({ timeout: 8000 }); await ve('Aceptada por Álvaro'); });
await pag.screenshot({ path: capturas + '/propuestas-aceptada.png', fullPage: true });
// Guía «Cómo empezar a colaborar» (2026-12-10): sin clave se ve; con clave, el mensaje lleva el nombre.
await pag.goto(APP + '#/comite/colaborar');
await caso('guía: salen los cuatro pasos', async () => { await ve('PASO 4'); await ve('Cuenta de GitHub'); });
await caso('guía: el mensaje lleva el nombre y el cargo', () => ve('Soy Álvaro Aguirre, responsable de competiciones del club'));
await pag.locator('input[data-k="github.cuenta"]').check();
await caso('guía: marcar una tarea sube el progreso', () => ve('1/11'));
await pag.reload();
await caso('guía: lo marcado se recuerda al recargar', async () => { await ve('1/11'); if (!(await pag.locator('input[data-k="github.cuenta"]').isChecked())) throw new Error('no marcado'); });
await caso('guía: sale cómo se cargará el extracto', () => ve('cualquiera de los dos con acceso al banco'));
await pag.screenshot({ path: capturas + '/colaborar.png', fullPage: true });
await pag.getByRole('button', { name: 'ChatGPT', exact: true }).click();
await caso('guía ChatGPT: cambia el paso 2 y el mensaje', async () => { await ve('ChatGPT en el ordenador (Codex)'); await ve('lee el AGENTS.md'); await ve('Si te dice que no puede clonar'); });
await caso('guía ChatGPT: lo marcado se mantiene', () => ve('1/11'));
await pag.screenshot({ path: capturas + '/colaborar-chatgpt.png', fullPage: true });
await pag.getByRole('button', { name: 'Claude', exact: true }).click();
await caso('guía: vuelta a Claude', () => ve('Claude en el ordenador'));
await pag.locator('#colab-duda').fill('No me llega la invitación de GitHub');
await pag.getByRole('button', { name: 'Apuntar la duda' }).click();
await caso('guía: la duda acaba en propuestas', () => ve('Instalación (Cómo empezar a colaborar): No me llega'));
await pag.evaluate(() => localStorage.removeItem('cuartillos_comite'));
await pag.goto(APP + '#/comite');
await caso('guía: sin clave, el enlace está en la entrada del comité', () => pag.getByRole('link', { name: /Cómo empezar a colaborar/ }).waitFor({ timeout: 8000 }));
await pag.getByRole('link', { name: /Cómo empezar a colaborar/ }).click();
await caso('guía: sin clave, el mensaje pide entrar', () => ve('Entra con tu clave del comité y el mensaje saldrá'));
// Fichas de los campos (rehechas el 2026-12-10): un correo por fila, «Hacer habitual», quitar y guardar.
await pag.evaluate((c) => localStorage.setItem('cuartillos_comite', JSON.stringify({ clave: c, quien: 'alvaro' })), clave);
await pag.goto(APP + '#/comite/campos');
const santander = pag.locator('details', { hasText: 'Santander' }).first();
await santander.locator('summary').click();
await santander.getByRole('button', { name: '+ Añadir correo' }).click();
await santander.locator('input[type=email]').nth(0).fill('caddie@campo-prueba.es');
await santander.locator('input[id^="ficha-cn-"]').nth(0).fill('caddie master');
await pag.locator('details[open]').getByRole('button', { name: '+ Añadir correo' }).click();
await caso('fichas: añadir una fila no borra lo escrito', async () => { const v = await pag.locator('details[open] input[type=email]').nth(0).inputValue(); if (v !== 'caddie@campo-prueba.es') throw new Error('se perdió: ' + v); });
await pag.locator('details[open] input[type=email]').nth(1).fill('restaurante@campo-prueba.es');
await pag.locator('details[open] input[id^="ficha-cn-"]').nth(1).fill('restaurante');
await pag.locator('details[open]').getByRole('button', { name: 'Hacer habitual' }).click();
await caso('fichas: «Hacer habitual» lo sube el primero', async () => { const v = await pag.locator('details[open] input[type=email]').nth(0).inputValue(); if (v !== 'restaurante@campo-prueba.es') throw new Error('primero: ' + v); });
await pag.screenshot({ path: capturas + '/fichas-editando.png', fullPage: true });
await pag.locator('details[open]').getByRole('button', { name: 'Guardar' }).click();
await pag.waitForTimeout(1500);
await pag.reload();
await caso('fichas: guardado en orden tras recargar', async () => { await ve('restaurante@campo-prueba.es y 1 más'); });
await pag.locator('details', { hasText: 'Santander' }).first().locator('summary').click();
await pag.locator('details[open]').getByRole('button', { name: 'Quitar este correo' }).nth(1).click();
await pag.locator('details[open]').getByRole('button', { name: 'Guardar' }).click();
await pag.waitForTimeout(1500);
await pag.reload();
await caso('fichas: quitar un correo', () => ve('restaurante@campo-prueba.es'));
await caso('fichas: ya no sale el quitado', async () => { if (await pag.getByText('y 1 más').count()) throw new Error('sigue habiendo 2'); });
// En pantalla ancha (portátil) no hay barra de abajo ni «Más»: el comité tiene que estar en la de arriba.
await pag.setViewportSize({ width: 1280, height: 800 });
await pag.goto(APP + '#/');
await caso('portátil: «Comité» en la barra de arriba', async () => { const l = pag.locator('#topnav a', { hasText: 'Comité' }); await l.waitFor({ timeout: 8000 }); await l.click(); await ve('Cómo empezar a colaborar'); });
await pag.screenshot({ path: capturas + '/portatil-comite.png' });
await caso('sin errores en la consola', async () => { if (errores.length) throw new Error(errores.join(' | ')); });
await navegador.close();
process.exit(fallos ? 1 : 0);
