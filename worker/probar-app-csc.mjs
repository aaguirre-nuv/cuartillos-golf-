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
respuestaDialogo = clave;
await caso('entra como organizador con la clave', async () => { await pag.getByRole('button', { name: 'Organizadores' }).click(); await espera('ORGANIZADOR · ALVARO'); });
respuestaDialogo = null;
await caso(`el organizador apunta a ${jugB}`, async () => { await hero().locator('select[data-act="cscOrgApuntar"]').selectOption(jugB); await espera('INSCRITOS 2'); });
await caso('asigna un fourball y se ve en la convocatoria', async () => {
  await hero().getByRole('button', { name: 'Asignar partidos' }).click();
  await pag.locator('#asig-fb0a').selectOption(jugA); await pag.locator('#asig-fb0b').selectOption(jugB);
  await pag.getByRole('button', { name: 'Guardar' }).click();
  await espera('PARTIDOS'); await espera(`${jugA} & ${jugB}`);
});
await pag.screenshot({ path: capturas + '/csc-organizador.png', fullPage: false });
await caso(`el organizador quita a ${jugB}`, async () => { await hero().getByRole('button', { name: 'Quitar a ' + jugB }).click(); await espera('INSCRITOS 1'); });
await caso('sale del modo organizador', async () => { await hero().getByRole('button', { name: 'Salir' }).click(); await pag.getByRole('button', { name: 'Organizadores' }).waitFor({ timeout: 8000 }); });
await elegirSoy(jugA);
await pag.screenshot({ path: capturas + '/csc-socio.png', fullPage: false });
await pag.goto(APP + '#/csc/FS');
await caso('fin de semana: el encuentro de ayer sale cerrado', () => espera('La convocatoria está cerrada'));
await caso('sin errores de consola', async () => { if (errores.length) throw new Error(errores.join(' | ')); });

await navegador.close();
console.log(fallos ? `\n${fallos} caso(s) fallidos` : '\nTodos los casos OK');
process.exit(fallos ? 1 : 0);
