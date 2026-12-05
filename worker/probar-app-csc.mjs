// Recorrido de la convocatoria CSC de app.html contra el Worker local (lo lanza probar-app-csc.ps1).
// Uso: node probar-app-csc.mjs <url de app.html> <jugA> <jugB> <sinAlta> <clave org> <carpeta capturas>
// Necesita playwright-core (variable PLAYWRIGHT_CORE con su ruta) y Microsoft Edge instalado.
import { createRequire } from 'node:module';
const [, , APP, jugA, jugB, sinAlta, clave, capturas] = process.argv;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);

const navegador = await chromium.launch({ channel: 'msedge', headless: true });
const pag = await navegador.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errores = [];
pag.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
pag.on('pageerror', e => errores.push(String(e)));
let respuestaDialogo = null;
pag.on('dialog', d => d.accept(respuestaDialogo ?? undefined));

let fallos = 0;
const caso = async (nombre, fn) => {
  try { await fn(); console.log('OK     ' + nombre); }
  catch (e) { fallos++; console.log('FALLO  ' + nombre + ' → ' + String(e.message || e).split('\n')[0]); }
};
const hero = () => pag.locator('section.hero').first();
const espera = (txt) => hero().getByText(txt, { exact: false }).first().waitFor({ timeout: 8000 });
const elegirSoy = async (n) => { await hero().locator('select[data-act="cscYo"]').selectOption(n); await pag.waitForTimeout(600); };

await pag.goto(APP + '#/csc/ES');
await caso('la convocatoria abierta sale con el rival de prueba', () => espera('vs Rival de prueba'));
await caso('sin inscritos al empezar', () => espera('INSCRITOS 0'));
await caso('sin nombre elegido pide elegirlo', () => espera('Elige tu nombre para apuntarte'));
await elegirSoy(jugA);
await caso(`${jugA} se apunta`, async () => { await hero().getByRole('button', { name: 'Apuntarme' }).click(); await espera('INSCRITOS 1'); await espera(jugA); });
await pag.reload();
await caso('tras recargar sigue apuntado (viene del Worker) y puede quitarse', () => hero().getByRole('button', { name: 'Quitar mi inscripción' }).waitFor({ timeout: 8000 }));
await elegirSoy(sinAlta);
await caso(`${sinAlta}, sin alta en la federación, no puede apuntarse`, () => espera('Falta confirmar que la federación'));
await pag.goto(APP + '#/mas');
await caso('en Más está el acceso al comité', () => pag.getByRole('link', { name: /Comité de dirección/ }).waitFor({ timeout: 8000 }));
await pag.getByRole('link', { name: /Comité de dirección/ }).click();
respuestaDialogo = 'clave-equivocada-123';
await caso('con una clave mala no entra', async () => { await pag.getByRole('button', { name: 'Entrar con mi clave' }).click(); await pag.waitForTimeout(1500); await pag.getByRole('button', { name: 'Entrar con mi clave' }).waitFor({ timeout: 4000 }); });
respuestaDialogo = clave;
await caso('entra en el comité con su clave y ve sus herramientas (sin las CSC, retiradas hasta la reforma)', async () => {
  await pag.getByRole('button', { name: 'Entrar con mi clave' }).click();
  await pag.getByText('Has entrado como', { exact: false }).waitFor({ timeout: 8000 });
  for (const t of ['Petición de datos al campo', 'Fichas de los campos', 'Inscritos para el campo', 'Saldos y cuotas']) await pag.getByText(t).first().waitFor({ timeout: 4000 });
  if (await pag.getByText('Inscripciones a las CSC').count()) throw new Error('sigue la tarjeta de las CSC');
});
respuestaDialogo = null;
await pag.screenshot({ path: capturas + '/comite.png', fullPage: false });
await pag.goto(APP + '#/comite/campos');
await caso('fichas: guarda un correo en la ficha de Layos', async () => {
  const d = pag.locator('details', { hasText: 'Layos' }).first();
  await d.locator('summary').click();
  await d.locator('textarea').first().fill('grupos@campo-de-prueba.es · grupos');
  await d.getByRole('button', { name: 'Guardar' }).click();
  await pag.getByText('grupos@campo-de-prueba.es').first().waitFor({ timeout: 8000 });
});
await pag.goto(APP + '#/comite/peticion');
await caso('petición: sale con el próximo torneo y avisa si el campo no tiene correos', async () => {
  await pag.getByText('Asunto:').waitFor({ timeout: 8000 });
  await pag.getByText('no tiene correos en su ficha').waitFor({ timeout: 4000 });
});
await caso('petición: con Layos, el destinatario sale de la ficha y el texto lleva el campo y la firma', async () => {
  await pag.locator('select[data-act="petCampo"]').selectOption('Layos');
  await pag.getByText('grupos@campo-de-prueba.es').first().waitFor({ timeout: 8000 });
  const t = await pag.locator('#pet-cuerpo').inputValue();
  if (!t.includes('en Layos el') || !t.includes('Álvaro Aguirre') || !t.includes('Competiciones')) throw new Error('texto: ' + t.slice(0, 160));
});
await pag.screenshot({ path: capturas + '/peticion.png', fullPage: true });
await pag.goto(APP + '#/comite/inscritos');
await caso('inscritos: trae la lista (datos de prueba), cuenta la comida y avisa del DNI que falta', async () => {
  await pag.getByRole('button', { name: /Traer los inscritos/ }).click();
  await pag.getByText('3 inscritos').waitFor({ timeout: 10000 });
  await pag.getByText('2 se quedan', { exact: false }).waitFor({ timeout: 4000 });
  await pag.getByText('Sin DNI en golfdirecto: Luis Prueba Dos', { exact: false }).waitFor({ timeout: 4000 });
});
await caso('inscritos: el correo lleva las columnas y quién come', async () => {
  const t = await pag.locator('#ins-cuerpo').inputValue();
  if (!t.includes('licencia, nombre completo, hándicap, DNI y si se queda a comer') || !t.includes('Para la comida seremos 2: Ana Prueba Uno, Eva Prueba Tres.')) throw new Error('texto: ' + t.slice(0, 300));
});
await caso('inscritos: descarga el Excel', async () => {
  const [descarga] = await Promise.all([pag.waitForEvent('download', { timeout: 8000 }), pag.getByRole('button', { name: /Descargar el Excel/ }).click()]);
  await descarga.saveAs(capturas + '/inscritos.xlsx');
});
await pag.screenshot({ path: capturas + '/inscritos.png', fullPage: true });
await pag.goto(APP + '#/csc/ES');
await caso('con la sesión del comité, la convocatoria sale en modo organizador', () => espera('ORGANIZADOR · ALVARO'));
await caso(`el organizador apunta a ${jugB}`, async () => { await hero().locator('select[data-act="cscOrgApuntar"]').selectOption(jugB); await espera('INSCRITOS 2'); });
await caso('asigna un fourball y se ve en la convocatoria', async () => {
  await hero().getByRole('button', { name: 'Asignar partidos' }).click();
  await pag.locator('#asig-fb0a').selectOption(jugA); await pag.locator('#asig-fb0b').selectOption(jugB);
  await pag.getByRole('button', { name: 'Guardar' }).click();
  await espera('PARTIDOS'); await espera(`${jugA} & ${jugB}`);
});
await pag.screenshot({ path: capturas + '/csc-organizador.png', fullPage: false });
await caso(`el organizador quita a ${jugB}`, async () => { await hero().getByRole('button', { name: 'Quitar a ' + jugB }).click(); await espera('INSCRITOS 1'); });
await caso('sale del modo organizador', async () => { await hero().getByRole('button', { name: 'Salir' }).click(); await espera('INSCRITOS 1'); if (await hero().getByText('ORGANIZADOR').count()) throw new Error('sigue en modo organizador'); });
await elegirSoy(jugA);
await pag.screenshot({ path: capturas + '/csc-socio.png', fullPage: false });
await pag.goto(APP + '#/csc/FS');
await caso('fin de semana: el encuentro de ayer sale cerrado', () => espera('La convocatoria está cerrada'));
// El 401 del intento con la clave mala es esperado: el navegador lo apunta como recurso fallido.
const reales = errores.filter(e => !/status of 401/.test(e));
await caso('sin errores de consola (salvo el 401 esperado de la clave mala)', async () => { if (reales.length) throw new Error(reales.join(' | ')); });

await navegador.close();
console.log(fallos ? `\n${fallos} caso(s) fallidos` : '\nTodos los casos OK');
process.exit(fallos ? 1 : 0);
