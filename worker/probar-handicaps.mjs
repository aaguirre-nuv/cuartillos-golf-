// Prueba local de leerHandicaps (2026-12-08): D1 falsa en SQLite de memoria con esquema.sql y golfdirecto
// simulado. Sin red ni datos reales. Uso, desde worker/:  node probar-handicaps.mjs
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './worker.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./esquema.sql', import.meta.url), 'utf8'));
// D1 mínima: prepare().bind().all()/run(), y batch().
const D1 = {
  prepare(sql) {
    const st = { args: [], bind(...a) { return { ...st, args: a }; },
      async all() { return { results: db.prepare(sql).all(...this.args) }; },
      async run() { db.prepare(sql).run(...this.args); return {}; } };
    return st;
  },
  // Como D1: el lote entero o nada, y devuelve el resultado de cada sentencia.
  async batch(lote) {
    db.exec('BEGIN');
    try { const r = []; for (const s of lote) r.push(await s.all()); db.exec('COMMIT'); return r; }
    catch (e) { db.exec('ROLLBACK'); throw e; }
  },
};

let contactos = [];
globalThis.fetch = async (url) => {
  const u = String(url);
  const r = (cuerpo, cab = {}) => new Response(JSON.stringify(cuerpo), { status: 200, headers: { 'Content-Type': 'application/json', ...cab } });
  if (u.includes('/user/login')) return r({}, { 'Set-Cookie': 'connect.sid=x; Path=/' });
  if (u.includes('/user/client')) return r({ data: { totalDocs: 1, docs: [{ _id: 'club', name: 'Cuartillos' }] } });
  if (u.includes('/consumer/contact')) return r({ data: { totalDocs: contactos.length, docs: contactos } });
  throw new Error('fetch no simulado: ' + u);
};
const env = { DB: D1, GD_USUARIO: 'u', GD_CLAVE: 'c', DIAG_TOKEN: 'x'.repeat(24) };
// handicap_lecturas tiene de clave la hora al milisegundo: en la prueba se espera entre lecturas (en
// producción cada lectura tarda segundos en hablar con golfdirecto).
const leer = async () => {
  await new Promise(ok => setTimeout(ok, 5));
  const res = await worker.fetch(new Request('https://w/diag/handicaps/leer', { method: 'POST', headers: { 'X-Diag': env.DIAG_TOKEN } }), env, {});
  return res.json();
};
const c = (lic, hcp) => ({ federated: { license: lic, hcpExact: hcp } });
const filas = () => db.prepare('SELECT licencia, fecha, hcp, variacion, fuente FROM handicap_socios ORDER BY licencia, fecha').all();
let fallos = 0;
const comprobar = (nombre, ok) => { console.log((ok ? 'OK   ' : 'FALLO') + ' ' + nombre); if (!ok) fallos++; };

// 1. Base vacía: una fila por licencia, sin variación.
contactos = [c('A', 10.0), c('B', 20.5), c('C', 5.3)];
let r = await leer();
comprobar('primera lectura: 3 cambios', r.cambios === 3);
comprobar('primera lectura: variación null', filas().every(f => f.variacion === null));

// Se pasan esas filas a una fecha anterior, como si fueran de otro día.
db.exec("UPDATE handicap_socios SET fecha = '2026-12-01'");

// 2. Mismos valores: nada nuevo.
r = await leer();
comprobar('sin cambios: 0 cambios', r.cambios === 0 && filas().length === 3);

// 3. Cambia B (+0,4) y baja C (−0,6): dos filas nuevas con su variación.
contactos = [c('A', 10.0), c('B', 20.9), c('C', 4.7)];
r = await leer();
const hoy = filas().filter(f => f.fecha !== '2026-12-01');
comprobar('cambio: 2 cambios', r.cambios === 2 && hoy.length === 2);
comprobar('variación B +0,4', hoy.find(f => f.licencia === 'B').variacion === 0.4);
comprobar('variación C −0,6', hoy.find(f => f.licencia === 'C').variacion === -0.6);

// 4. Segunda lectura el mismo día con otro valor de B: se reescribe la fila de hoy y la variación sigue
//    contando desde el día anterior (20,5 → 21,0 = +0,5).
contactos = [c('A', 10.0), c('B', 21.0), c('C', 4.7)];
r = await leer();
const b = filas().filter(f => f.licencia === 'B');
comprobar('mismo día: B sigue con 2 filas', b.length === 2);
comprobar('mismo día: variación B +0,5 desde el día anterior', b[1].hcp === 21 && b[1].variacion === 0.5);
comprobar('todas las filas del Worker con fuente golfdirecto', filas().every(f => f.fuente === 'golfdirecto'));

// 5. Cada una de las cuatro lecturas queda registrada.
const lect = db.prepare('SELECT estado, cambios FROM handicap_lecturas').all();
comprobar('4 lecturas ok registradas', lect.length === 4 && lect.every(l => l.estado === 'ok'));

// 6. Un fallo de golfdirecto queda registrado como error.
globalThis.fetch = async () => new Response('no', { status: 500 });
try { await leer(); } catch (e) { /* esperado */ }
const err = db.prepare("SELECT error FROM handicap_lecturas WHERE estado = 'error'").all();
comprobar('fallo registrado como error', err.length === 1);

// 7. Ruta pública de la serie de un socio: sus filas en orden, y la primera y la última lectura buena.
const serie = async (lic) => (await worker.fetch(new Request('https://w/handicaps/' + lic), env, {})).json();
// La ruta solo acepta licencias con forma de licencia (6 a 16 letras o cifras): las de arriba (A, B, C) no.
let s = await worker.fetch(new Request('https://w/handicaps/B'), env, {});
comprobar('serie: una «licencia» de una letra no se acepta (404)', s.status === 404);
db.exec("UPDATE handicap_socios SET licencia = 'CMPRUEBA0B' WHERE licencia = 'B'");
s = await serie('CMPRUEBA0B');
comprobar('serie: 2 filas en orden, con valor, variación y fuente',
  s.serie.length === 2 && s.serie[0].f < s.serie[1].f && s.serie[1].h === 21 && s.serie[1].v === 0.5 && s.serie[1].o === 'golfdirecto');
comprobar('serie: lecturas primera y última', !!s.lecturas.primera && !!s.lecturas.ultima && s.lecturas.primera <= s.lecturas.ultima);
db.exec("INSERT INTO handicap_socios (licencia, fecha, hcp, leido, fuente) VALUES ('CM00188458', '2026-01-01', 1.9, 'x', 'torneo')");
s = await serie('4401188458');
comprobar('serie: la licencia vieja de Carlos Maestro da la nueva', s.licencia === 'CM00188458' && s.serie.length === 1);
s = await serie('NOEXISTE');
comprobar('serie de una licencia sin datos: vacía, sin error', Array.isArray(s.serie) && s.serie.length === 0);

console.log(fallos ? `${fallos} fallos` : 'todo bien');
process.exit(fallos ? 1 : 0);
