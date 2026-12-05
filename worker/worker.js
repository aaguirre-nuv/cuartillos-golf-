/**
 * Worker del microsite de Cuartillos (Cloudflare Workers, plan gratuito).
 *
 * Hoy hace una sola cosa: GET /golfdirecto/<id> devuelve los inscritos y las partidas de un torneo
 * de golfdirecto, con el mismo formato que datos/golfdirecto/<id>.json (la foto que hace
 * herramientas/golfdirecto_inscritos.py), para que app.html los enseñe al momento.
 *
 * Por qué hace falta: la API pública de golfdirecto solo admite llamadas desde su propia web, así que
 * el navegador de un socio no puede leerla desde el microsite (docs/golfdirecto.md).
 *
 * Reglas:
 *  - Solo sirve torneos sin jugar que estén en el calendario del club (no es un proxy abierto).
 *  - Devuelve solo lo que enseña la app: nombre (el del club si casa con jugadores.json), hándicap
 *    de juego, equipo y partida; nada de licencias, fotos ni claves de golfdirecto.
 *  - Guarda la respuesta 5 minutos: si veinte socios abren la ficha a la vez, golfdirecto recibe una
 *    sola llamada.
 *  - Solo responde a las páginas del club (cabecera CORS).
 *
 * Más adelante crecerá con las inscripciones a las ligas CSC y el área de organizadores
 * (docs/organizacion-2027.md). Cómo se despliega: docs/worker.md.
 */

const DATOS = 'https://aaguirre-nuv.github.io/cuartillos-golf-/datos/';
const ORIGENES = ['https://aaguirre-nuv.github.io'];
const API = 'https://www.golfdirecto.com/api/v2/public/';
const CACHE_SEG = 300;

export default {
  async fetch(request, env, ctx) {
    const origen = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGENES.includes(origen) ? origen : ORIGENES[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      Vary: 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return json({ error: 'método no permitido' }, 405, cors);

    const url = new URL(request.url);
    const m = url.pathname.match(/^\/golfdirecto\/([0-9a-f]{24})$/);
    if (!m) return json({ error: 'no encontrado' }, 404, cors);
    const game = m[1];

    const datos = (env && env.DATOS_URL) || DATOS;
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const clave = new Request('https://cache.cuartillos/golfdirecto/' + game);
    if (cache) {
      const guardada = await cache.match(clave);
      if (guardada) return conCors(guardada, cors);
    }

    try {
      const [cal, jugadores] = await Promise.all([leerDatos(datos + 'calendario.json'), leerDatos(datos + 'jugadores.json')]);
      const torneo = cal.find(t => !t.jugado && String(t.urlGolfDirecto || '').includes('/game/' + game));
      if (!torneo) return json({ error: 'torneo no publicado en el calendario del club' }, 404, cors);
      const socios = jugadores.filter(j => j.temporada === torneo.temporada);
      const cuerpo = await foto(game, socios);
      const resp = json(cuerpo, 200, { ...cors, 'Cache-Control': 'public, max-age=' + CACHE_SEG });
      if (cache && ctx && ctx.waitUntil) ctx.waitUntil(cache.put(clave, resp.clone()));
      return resp;
    } catch (e) {
      return json({ error: 'golfdirecto no responde', detalle: String(e && e.message || e) }, 502, cors);
    }
  },
};

async function leerDatos(url) {
  const r = await fetch(url, { cf: { cacheTtl: 3600 } });
  if (!r.ok) throw new Error('datos del club: ' + r.status);
  return r.json();
}

async function leerGd(ruta) {
  const r = await fetch(API + ruta, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' } });
  if (!r.ok) throw new Error('golfdirecto ' + ruta + ': ' + r.status);
  return (await r.json()).data;
}

async function foto(game, socios) {
  const [activo, jugadores, partidas] = await Promise.all([
    leerGd('game/' + game + '/active'), leerGd('player?game=' + game), leerGd('card?game=' + game),
  ]);
  const nombreDe = {};
  const outJ = jugadores.map(p => {
    const gd = ((p.firstName || '') + ' ' + (p.surname || '')).trim();
    const nom = casar(gd, socios) || titulo(gd);
    nombreDe[p._id] = nom;
    return { nombre: nom, hj: p.hcpGame ?? null, equipo: (p.team && p.team.name) || null, partida: (p.card && p.card._id) || null };
  });
  const outP = partidas.map(c => ({
    id: c._id,
    hora: hora(c.teeTime),
    tee: c.teeNumber ?? null,
    jugadores: (c.players || []).map(x => nombreDe[typeof x === 'string' ? x : (x._id || x.player)] || '?'),
  })).sort((a, b) => (a.hora || '').localeCompare(b.hora || '') || (a.tee || 0) - (b.tee || 0));
  return {
    game, nombre: activo.name, estado: activo.status,
    actualizado: ahoraMadrid(), vivo: true,
    jugadores: outJ, partidas: outP,
  };
}

// Mismo criterio que golfdirecto_inscritos.py: nombre completo exacto, o el nombre corto contenido.
function palabras(s) {
  return String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
}
function casar(nombreGd, socios) {
  const full = palabras(nombreGd), k = full.join(' ');
  const exactos = socios.filter(j => palabras(j.nombreCompleto).join(' ') === k);
  if (exactos.length === 1) return exactos[0].nombre;
  const cortos = socios.filter(j => { const p = palabras(j.nombre); return p.length && p.every(w => full.includes(w)); });
  return cortos.length === 1 ? cortos[0].nombre : null;
}
function titulo(s) { return String(s).toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()); }

function hora(iso) {
  if (!iso) return null;
  const p = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: 'numeric', minute: '2-digit', hour12: false }).formatToParts(new Date(iso));
  const h = p.find(x => x.type === 'hour').value, mi = p.find(x => x.type === 'minute').value;
  return String(+h) + ':' + mi;
}
function ahoraMadrid() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return `${+p.day}/${+p.month} a las ${+p.hour}:${p.minute}`;
}

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
}
function conCors(resp, cors) {
  const r = new Response(resp.body, resp);
  Object.entries(cors).forEach(([k, v]) => r.headers.set(k, v));
  return r;
}
