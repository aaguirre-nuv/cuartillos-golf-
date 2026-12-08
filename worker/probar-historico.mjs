// Ensayo local de la carga del histórico de hándicap (2026-12-08) antes de aplicarla en producción.
// Reproduce el estado de producción (tabla con variacion y sin fuente, y las 48 filas de golfdirecto de la
// foto en privado/), aplica la migración de fuente y el SQL de herramientas/handicap_historico.py.
// Uso, desde worker/:  node probar-historico.mjs <historico.sql> <privado/golfdirecto-contactos-AAAA-MM-DD.json>
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const [sqlHist, foto] = process.argv.slice(2);
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE handicap_socios (licencia TEXT NOT NULL, fecha TEXT NOT NULL, hcp REAL, leido TEXT NOT NULL,
         PRIMARY KEY (licencia, fecha)); ALTER TABLE handicap_socios ADD COLUMN variacion REAL;`);
const contactos = JSON.parse(readFileSync(foto, 'utf8')).lista.contactos;
const ins = db.prepare("INSERT INTO handicap_socios (licencia, fecha, hcp, leido) VALUES (?, '2026-12-08', ?, '2026-12-08T17:56:21.029Z')");
for (const c of contactos) ins.run(c.federated.license, c.federated.hcpExact);

db.exec(readFileSync(new URL('./migraciones/2026-12-08-fuente-handicap.sql', import.meta.url), 'utf8'));
db.exec(readFileSync(sqlHist, 'utf8'));

let fallos = 0;
const comprobar = (n, ok, extra = '') => { console.log((ok ? 'OK   ' : 'FALLO') + ' ' + n + (extra ? ' · ' + extra : '')); if (!ok) fallos++; };
const uno = (sql) => db.prepare(sql).get();
const tot = uno('SELECT COUNT(*) n FROM handicap_socios').n;
comprobar('filas = 48 de golfdirecto + 2.707 del histórico', tot === 48 + 2707, String(tot));
const gd = uno("SELECT COUNT(*) n, SUM(variacion IS NULL) sinVar FROM handicap_socios WHERE fuente = 'golfdirecto'");
comprobar('las 48 de golfdirecto siguen ahí', gd.n === 48);
console.log('      golfdirecto sin variación (socios sin histórico):', gd.sinVar);
const porFuente = db.prepare('SELECT fuente, COUNT(*) n FROM handicap_socios GROUP BY fuente').all();
console.log('      por fuente:', JSON.stringify(porFuente));
// La variación de la fila de golfdirecto es su hcp menos el último del histórico.
const muestra = db.prepare(`SELECT g.licencia, g.hcp, g.variacion,
    (SELECT hcp FROM handicap_socios p WHERE p.licencia = g.licencia AND p.fecha < g.fecha ORDER BY p.fecha DESC LIMIT 1) previo
  FROM handicap_socios g WHERE g.fuente = 'golfdirecto' AND g.variacion IS NOT NULL`).all();
comprobar('variación de golfdirecto = hcp − último del histórico', muestra.every(m => Math.abs(m.variacion - Math.round((m.hcp - m.previo) * 10) / 10) < 0.001),
  muestra.length + ' filas');
const primeras = uno(`SELECT COUNT(*) n FROM handicap_socios h WHERE variacion IS NULL AND fecha <> (SELECT MIN(fecha) FROM handicap_socios WHERE licencia = h.licencia)`).n;
comprobar('solo la primera fila de cada socio va sin variación', primeras === 0, String(primeras));
console.log(fallos ? fallos + ' fallos' : 'todo bien');
process.exit(fallos ? 1 : 0);
