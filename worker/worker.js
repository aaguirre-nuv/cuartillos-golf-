/**
 * Worker del microsite de Cuartillos (Cloudflare Workers, plan gratuito).
 *
 * 1. GET /golfdirecto/<id>: inscritos y partidas de un torneo de golfdirecto, con el mismo formato
 *    que datos/golfdirecto/<id>.json (la foto de herramientas/golfdirecto_inscritos.py), para que
 *    app.html los enseñe al momento. La API pública de golfdirecto solo admite llamadas desde su
 *    propia web, así que el navegador de un socio no puede leerla (docs/golfdirecto.md).
 *    - Solo torneos sin jugar que estén en el calendario del club (no es un proxy abierto).
 *    - Solo nombre (el del club si casa con jugadores.json), hándicap de juego, equipo y partida.
 *    - Guarda la respuesta 5 minutos.
 *    GET /ritmo/<id>: ritmo de juego de un torneo del calendario (jugado o no), con la cuenta de
 *    organizador: tiempos de cada partida y los nombres del club. Caché 1 día si está jugado.
 *
 * 2. Inscripciones a las Ligas de Clubes sin Campo (CSC), guardadas en D1 (docs/inscripciones-csc.md):
 *    GET  /csc/inscripciones                 inscritos activos y asignaciones de la temporada
 *    POST /csc/apuntar | /csc/quitar         el propio socio, solo en el encuentro abierto
 *    GET  /csc/org/quien, /comite/quien      con clave del comité (secretos CLAVE_<NOMBRE>)
 *    GET  | POST /comite/premios             entregas de premios y cajas de bolas (docs/premios.md)
 *    GET  /comite/ritmo?temporada=AAAA       tiempo que cada jugador pierde con la partida de delante
 *    GET  /comite/resultados/<id>?que=&vista= los Excel de resultados de golfdirecto (jugadores, handicap, scratch)
 *    POST /comite/partidas/<id>               crea las partidas (salidas) en golfdirecto; sin aplicar:true solo simula
 *    POST /comite/importar-resultados/<id>    «Sólo resultados» de golfdirecto (la ronda ficticia de la Final); sin aplicar:true, vista previa
 *    POST /comite/finalizar-ronda/<id>        tarjetas en «Finalizada» y la ronda en «Finalizado» (la ficticia de la Final)
 *    POST /comite/anadir-ronda/<id>           añade la ronda 2 de la Final e importa los jugadores de la 1; sin aplicar:true simula
 *    POST /comite/torneo-hcp                 torneo oculto de golfdirecto para refrescar el hándicap de todos los socios (crear, importar, hcp)
 *    POST /comite/actualizar-hcp/<id>         actualiza los hándicaps de la ronda 2 de la Final (nunca la 1); sin aplicar:true, los actuales
 *    POST /comite/cambiar-equipo/<id>         cambia el equipo de jugadores en golfdirecto; sin aplicar:true simula
 *    POST /comite/enviar-tarjetas/<id>        «Enviar tarjetas» de la ronda 2 de la Final (correo a cada jugador); sin aplicar:true, el estado
 *    POST /comite/quitar-jugador/<id>         quita a un jugador de la ronda 2 de la Final (baja de última hora); sin aplicar:true simula
 *    POST /comite/mover-jugador/<id>          pasa a un jugador a otra partida de la ronda 2 de la Final; sin aplicar:true simula
 *    GET  | POST /comite/propuestas          ideas y propuestas del comité, con comentarios y estado
 *    GET  | POST /comite/reuniones           resumen de cada reunión del comité y pendientes vivos
 *    POST /csc/org/apuntar | /csc/org/quitar | /csc/org/parejas
 *    El encuentro abierto y los elegibles salen de datos/csc2.json publicado, con la misma regla
 *    que la app: el primer encuentro de Cuartillos sin partidos de cada liga.
 *
 * Solo responde a las páginas del club (cabecera CORS). Cómo se despliega: docs/worker.md.
 */

const DATOS = 'https://aaguirre-nuv.github.io/cuartillos-golf-/datos/';
const ORIGENES = ['https://aaguirre-nuv.github.io'];
const API = 'https://www.golfdirecto.com/api/v2/public/';
const CACHE_SEG = 300;
const LIGAS = ['ES', 'FS'];

export default {
  // Cron de wrangler.toml: lunes y viernes, refresco completo del hándicap de los socios (Álvaro, 2026-12-25: el
  // mismo los dos días, para registrar la variación de la semana y la del fin de semana). Torneo oculto en
  // golfdirecto con los socios, «actualizar hándicap» contra la RFEG, lectura a D1 y borrado del torneo
  // (torneoHcp, paso «todo»). Si falla, al menos la lectura de los contactos.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(refrescoProgramado(env).catch(e => console.error('refrescoProgramado', e && e.message)));
  },
  async fetch(request, env, ctx) {
    env = env || {};
    const origenes = ORIGENES.concat(env.ORIGEN_EXTRA ? [env.ORIGEN_EXTRA] : []);
    const origen = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': origenes.includes(origen) ? origen : ORIGENES[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    const datos = env.DATOS_URL || DATOS;
    try {
      const gd = url.pathname.match(/^\/golfdirecto\/([0-9a-f]{24})$/);
      if (gd && request.method === 'GET') return await golfdirecto(gd[1], datos, cors, ctx);
      if (url.pathname === '/calendario.ics' && (request.method === 'GET' || request.method === 'HEAD')) return await calendarioIcs(url, datos);
      const rit = url.pathname.match(/^\/ritmo\/([0-9a-f]{24})$/);
      if (rit && request.method === 'GET') return await ritmo(rit[1], env, datos, cors, ctx);
      if (url.pathname === '/comite/quien' && request.method === 'GET') {
        const quien = organizador(request, env);
        if (!quien) throw new Fallo(401, 'clave no válida');
        return json({ organizador: quien }, 200, cors);
      }
      if (url.pathname === '/comite/campos') return await camposFicha(request, env, cors);
      if (url.pathname === '/comite/premios') return await premios(request, env, cors);
      if (url.pathname === '/comite/propuestas') return await propuestas(request, env, cors);
      if (url.pathname === '/comite/reuniones') return await reuniones(request, env, cors);
      const res = url.pathname.match(/^\/comite\/resultados\/([0-9a-f]{24})$/);
      if (res && request.method === 'GET') return await resultadosGd(request, env, datos, cors, res[1], url.searchParams);
      if (url.pathname === '/comite/ritmo' && request.method === 'GET') return await ritmoJugadores(request, env, datos, cors, ctx);
      const part = url.pathname.match(/^\/comite\/partidas\/([0-9a-f]{24})$/);
      if (part && request.method === 'POST') return await crearPartidas(request, env, datos, cors, part[1]);
      const imp = url.pathname.match(/^\/comite\/importar-resultados\/([0-9a-f]{24})$/);
      if (imp && request.method === 'POST') return await importarResultados(request, env, datos, cors, imp[1]);
      const fin = url.pathname.match(/^\/comite\/finalizar-ronda\/([0-9a-f]{24})$/);
      if (fin && request.method === 'POST') return await finalizarRonda(request, env, datos, cors, fin[1]);
      const ron = url.pathname.match(/^\/comite\/anadir-ronda\/([0-9a-f]{24})$/);
      if (ron && request.method === 'POST') return await anadirRonda(request, env, datos, cors, ron[1]);
      if (url.pathname === '/comite/gd-juegos' && request.method === 'GET') return await gdJuegos(request, env, cors, url);
      const gmeta = url.pathname.match(/^\/comite\/gd-meta\/([0-9a-f]{24})$/);
      if (gmeta && request.method === 'GET') return await gdMeta(request, env, cors, gmeta[1]);
      const aud = url.pathname.match(/^\/comite\/auditoria(?:\/([0-9a-f]{24}))?$/);
      if (aud) return await auditoria(request, env, cors, aud[1]);
      if (url.pathname === '/comite/soporte-gd' && request.method === 'POST') return await soporteGd(request, env, cors);
      if (url.pathname === '/comite/renombrar-jugador' && request.method === 'POST') return await renombrarJugador(request, env, cors);
      if (url.pathname === '/comite/handicaps/borrar' && request.method === 'POST') return await borrarHandicaps(request, env, cors);
      if (url.pathname === '/comite/calendario') return await calendarioBorrador(request, env, cors);
      if (url.pathname === '/comite/contactos-socio' && request.method === 'POST') return await contactosSocio(request, env, cors);
      if (url.pathname === '/comite/torneo-hcp' && request.method === 'POST') return await torneoHcp(request, env, datos, cors, ctx);
      const ahcp = url.pathname.match(/^\/comite\/actualizar-hcp\/([0-9a-f]{24})$/);
      if (ahcp && request.method === 'POST') return await actualizarHcp(request, env, datos, cors, ahcp[1]);
      const ceq = url.pathname.match(/^\/comite\/cambiar-equipo\/([0-9a-f]{24})$/);
      if (ceq && request.method === 'POST') return await cambiarEquipo(request, env, datos, cors, ceq[1]);
      const env_ = url.pathname.match(/^\/comite\/enviar-tarjetas\/([0-9a-f]{24})$/);
      if (env_ && request.method === 'POST') return await enviarTarjetas(request, env, datos, cors, env_[1]);
      const qj = url.pathname.match(/^\/comite\/quitar-jugador\/([0-9a-f]{24})$/);
      if (qj && request.method === 'POST') return await quitarJugador(request, env, datos, cors, qj[1]);
      const mj = url.pathname.match(/^\/comite\/mover-jugador\/([0-9a-f]{24})$/);
      if (mj && request.method === 'POST') return await moverJugador(request, env, datos, cors, mj[1]);
      const insc = url.pathname.match(/^\/comite\/inscritos\/([0-9a-f]{24})$/);
      if (insc && request.method === 'GET') {
        if (!organizador(request, env)) throw new Fallo(401, 'clave no válida');
        // GD_PRUEBA=1 solo en las pruebas locales: datos inventados, sin tocar golfdirecto.
        const datos = env.GD_PRUEBA === '1' ? inscritosDePrueba(insc[1]) : await gdInscritos(env, insc[1]);
        return json(datos, 200, { ...cors, 'Cache-Control': 'no-store' });
      }
      // Diagnóstico del acceso de organizador a golfdirecto: solo existe con la variable DIAGNOSTICO=1,
      // que se pasa a mano en `wrangler dev --remote`; nunca en el Worker publicado. Devuelve la forma
      // de las respuestas (campos y tipos), sin ningún valor.
      const diag = url.pathname.match(/^\/diag\/golfdirecto\/([0-9a-f]{24})$/);
      if (diag && env.DIAGNOSTICO === '1') return json(await diagGolfdirecto(env, diag[1]), 200, cors);
      if (url.pathname === '/diag/contactos' && env.DIAGNOSTICO === '1') return json(await diagContactos(env), 200, cors);
      if (url.pathname === '/diag/fichas' && env.DIAGNOSTICO === '1') return json(await diagFichas(env), 200, cors);
      // Lectura de hándicaps fuera del cron (la primera, o tras refrescarlos): con el secreto temporal DIAG_TOKEN.
      if (url.pathname === '/diag/handicaps/leer' && request.method === 'POST' && env.DIAG_TOKEN && env.DIAG_TOKEN.length >= 24
          && iguales(request.headers.get('X-Diag') || '', env.DIAG_TOKEN))
        return json(await leerHandicaps(env), 200, { ...cors, 'Cache-Control': 'no-store' });
      // Serie de hándicap de un socio, pública (Álvaro, 2026-12-08: el hándicap lo ve todo el mundo).
      const hs = url.pathname.match(/^\/handicaps\/([A-Za-z0-9]{6,16})$/);
      if (hs && request.method === 'GET') return json(await serieHandicap(env, hs[1]), 200, { ...cors, 'Cache-Control': 'public, max-age=600' });
      // Diagnóstico de ritmo: solo con el secreto temporal DIAG_TOKEN (se borra al terminar) en la cabecera.
      const diagR = url.pathname.match(/^\/diag\/ritmo\/([0-9a-f]{24})$/);
      if (diagR && env.DIAG_TOKEN && env.DIAG_TOKEN.length >= 24 && iguales(request.headers.get('X-Diag') || '', env.DIAG_TOKEN))
        return json(await diagRitmo(env, diagR[1]), 200, { ...cors, 'Cache-Control': 'no-store' });
      if (url.pathname.startsWith('/csc/')) return await csc(request, url.pathname, env, datos, cors);
      return json({ error: 'no encontrado' }, 404, cors);
    } catch (e) {
      if (e instanceof Fallo) return json({ error: e.message }, e.status, cors);
      return json({ error: 'error interno', detalle: String((e && e.message) || e) }, 500, cors);
    }
  },
};

class Fallo extends Error {
  constructor(status, mensaje) { super(mensaje); this.status = status; }
}

async function leerDatos(url, ttl) {
  const r = await fetch(url, { cf: { cacheTtl: ttl || 3600 } });
  if (!r.ok) throw new Fallo(502, 'datos del club: ' + r.status);
  return r.json();
}

/* ============================== golfdirecto ============================== */

async function golfdirecto(game, datos, cors, ctx) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const clave = new Request('https://cache.cuartillos/golfdirecto/' + game);
  if (cache) {
    const guardada = await cache.match(clave);
    if (guardada) return conCors(guardada, cors);
  }
  const [cal, jugadores] = await Promise.all([leerDatos(datos + 'calendario.json'), leerDatos(datos + 'jugadores.json')]);
  const torneo = cal.find(t => !t.jugado && (String(t.urlGolfDirecto || '').includes('/game/' + game) || String(t.urlGolfDirectoFinalR2 || '').includes('/game/' + game)));
  if (!torneo) return json({ error: 'torneo no publicado en el calendario del club' }, 404, cors);
  const socios = jugadores.filter(j => j.temporada === torneo.temporada);
  let cuerpo;
  try {
    cuerpo = await foto(game, socios);
  } catch (e) {
    return json({ error: 'golfdirecto no responde', detalle: String((e && e.message) || e) }, 502, cors);
  }
  const resp = json(cuerpo, 200, { ...cors, 'Cache-Control': 'public, max-age=' + CACHE_SEG });
  if (cache && ctx && ctx.waitUntil) ctx.waitUntil(cache.put(clave, resp.clone()));
  return resp;
}

/* ============================== ritmo de juego ============================== */
// GET /calendario.ics[?que=todo][&torneo=<id>] (público): el calendario del club en formato iCalendar, para
// suscribirse desde el móvil (webcal://…) o añadir un torneo suelto (Álvaro, 2026-12-25). Solo lo publicado: los
// torneos de datos/calendario.json (del año pasado en adelante) y, con que=todo, los partidos de Cuartillos en las CSC
// (datos/csc.json). Nunca el borrador del comité. Con hora, 5 h desde la salida; sin hora, día entero.
const APP_URL = 'https://aaguirre-nuv.github.io/cuartillos-golf-/app.html';
// Nombre del campo como lo busca un mapa (el calendario usa nombres cortos).
const LUGARES = { 'Santander': 'Golf Santander, Boadilla del Monte', 'Layos': 'Campo de Golf Layos, Toledo', 'El Encin': 'El Encín Golf, Alcalá de Henares',
  'Naturávila': 'Naturávila Golf, Ávila', 'Saldaña': 'Golf Saldaña, Saldaña de Burgos', 'Lerma': 'Club de Golf de Lerma, Burgos',
  'Palomarejos': 'Palomarejos Golf, Talavera de la Reina', 'La Faisanera': 'La Faisanera Golf, Segovia', 'Calatayud': 'Augusta Golf Calatayud',
  'Olivar': 'Golf Olivar de la Hinojosa, Madrid', 'Desert Springs': 'Desert Springs Golf Club, Cuevas del Almanzora', 'Aguilón': 'Aguilón Golf, Pulpí',
  'Retamares': 'Golf Retamares, Alalpardo', 'Cabanillas': 'Cabanillas Golf, Cabanillas del Campo', 'Valdecañas': 'Golf Valdecañas, El Gordo (Cáceres)',
  'Valdeluz': 'Golf Valdeluz, Guadalajara', 'El Encín': 'El Encín Golf, Alcalá de Henares', 'El Robledal': 'El Robledal Golf, Villalbilla', 'Barberan': 'Golf Barberán y Collar, Cuatro Vientos', 'C Nacional': 'Centro Nacional de Golf, Madrid' };
async function calendarioIcs(url, datos) {
  const leer = async f => { const r = await fetch(datos + f, { cf: { cacheTtl: 300, cacheEverything: true } }); if (!r.ok) throw new Fallo(502, 'sin ' + f); return r.json(); };
  // que: liga (por defecto), ES o FS (solo los partidos de esa liga CSC) o todo (todo junto; de la primera versión).
  const q = url.searchParams.get('que'), que = ['ES', 'FS', 'todo'].includes(q) ? q : 'liga', uno = url.searchParams.get('torneo');
  const conLiga = que === 'liga' || que === 'todo', conCsc = m => !uno && (que === 'todo' || que === m);
  const cal = await leer('calendario.json');
  const desde = String(new Date().getUTCFullYear() - 1);
  const esc = t => String(t == null ? '' : t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const dia = f => f.replace(/-/g, '');
  const sig = f => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10).replace(/-/g, ''); };
  const hhmm = h => { const m = String(h || '').match(/^(\d{1,2})[:.h](\d{2})/); return m ? [+m[1], +m[2]] : null; };
  const ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const evs = [];
  const ev = (uid, fecha, hora, titulo, lugar, desc, enlace) => {
    lugar = LUGARES[lugar] || lugar;
    const h = hhmm(hora), l = ['BEGIN:VEVENT', 'UID:' + uid + '@cuartillos-golf', 'DTSTAMP:' + ahora];
    if (h) { const fin = Math.min(h[0] * 60 + h[1] + 300, 23 * 60 + 59), p2 = n => String(n).padStart(2, '0');
      l.push('DTSTART;TZID=Europe/Madrid:' + dia(fecha) + 'T' + p2(h[0]) + p2(h[1]) + '00', 'DTEND;TZID=Europe/Madrid:' + dia(fecha) + 'T' + p2(Math.floor(fin / 60)) + p2(fin % 60) + '00'); }
    else l.push('DTSTART;VALUE=DATE:' + dia(fecha), 'DTEND;VALUE=DATE:' + sig(fecha));
    l.push('SUMMARY:' + esc(titulo));
    if (lugar) l.push('LOCATION:' + esc(lugar));
    if (desc) l.push('DESCRIPTION:' + esc(desc));
    if (enlace) l.push('URL:' + enlace);
    l.push('END:VEVENT'); evs.push(l);
  };
  for (const t of conLiga ? cal : []) {
    if (!t.fecha || t.fecha.slice(0, 4) < desde || (uno && t.id !== uno)) continue;
    const nombre = t.tipoTorneo === 1 ? 'The Final' : 'T' + t.nTorneo, enlace = APP_URL + '#/torneo/' + encodeURIComponent(t.id);
    const desc = [(t.tipoNombre ? 'Torneo ' + t.tipoNombre : '') + ' · Liga Cuartillos ' + t.temporada,
      t.precio != null ? 'Green fee: ' + String(t.precio).replace('.', ',') + ' €' : '', t.observaciones || '', 'Ficha e inscripción: ' + enlace].filter(Boolean).join('\n');
    if (t.dobleVuelta && t.fechaFin) {
      ev('liga-' + t.id + '-r1', t.fecha, t.hora, 'Cuartillos ' + nombre + ' (ronda 1) · ' + (t.campoR1 || t.campo), t.campoR1 || t.campo, desc, enlace);
      ev('liga-' + t.id + '-r2', t.fechaFin, null, 'Cuartillos ' + nombre + ' (ronda 2) · ' + (t.campoR2 || t.campo), t.campoR2 || t.campo, desc, enlace);
    } else ev('liga-' + t.id, t.fecha, t.hora, 'Cuartillos ' + nombre + ' · ' + t.campo, t.campo, desc, enlace);
  }
  if (que !== 'liga' && !uno) {
    const csc = await leer('csc.json').catch(() => null);
    for (const m of (csc && csc.modalidades) || []) if (conCsc(m.id)) for (const p of m.partidos || []) {
      if (!p.fecha || p.fecha.slice(0, 4) < desde) continue;
      ev('csc-' + p.fecha.slice(0, 4) + '-' + p.id, p.fecha, p.hora, 'CSC ' + (m.id === 'ES' ? 'entre semana' : 'fin de semana') + ' · Cuartillos - ' + (p.rival || ''), p.campo,
        'Liga de Clubes sin Campo de la Federación de Madrid' + (p.formato ? '\nFormato: ' + p.formato : ''), APP_URL + '#/csc');
    }
  }
  // Jornadas de la Federación ya cerradas (datos/eventos_<año>.json, tipos cscES y cscFS): salen aunque aún no se sepa
  // rival ni convocatoria. Si ese día ya hay partido de Cuartillos en csc.json, manda el partido.
  if (que !== 'liga' && !uno) {
    const hay = new Set(evs.map(l => (l.find(x => x.startsWith('UID:csc-')) ? (l.find(x => x.startsWith('DTSTART')) || '').replace(/\D/g, '').slice(0, 8) : null)).filter(Boolean));
    const y = new Date().getUTCFullYear();
    for (const an of [y, y + 1]) {
      const ev2 = await leer('eventos_' + an + '.json').catch(() => null);
      for (const e of (ev2 && ev2.eventos) || []) {
        const m = e.tipo === 'cscES' ? 'ES' : e.tipo === 'cscFS' ? 'FS' : null;
        if (!m || !conCsc(m) || !e.desde || hay.has(dia(e.desde))) continue;
        const partes = String(e.nombre || '').split(' · ');
        ev('cscfed-' + e.desde + '-' + m, e.desde, null, e.nombre || 'CSC', partes.length > 2 ? partes[1] : '',
          'Jornada de la Liga de Clubes sin Campo de la Federación de Madrid' + (partes.length > 2 ? ' (' + partes.slice(2).join(' · ') + ')' : '') + '.\nRival y convocatoria, en la app cuando se sepan.', APP_URL + '#/csc');
      }
    }
  }
  const tz = ['BEGIN:VTIMEZONE', 'TZID:Europe/Madrid', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'];
  const pliega = l => { const out = []; let s = l; while (new TextEncoder().encode(s).length > 73) { let n = 73; while (new TextEncoder().encode(s.slice(0, n)).length > 73) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); };
  const cuerpo = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cuartillos Club de Golf//Calendario//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + (uno ? 'Cuartillos' : { todo: 'Cuartillos · Liga y CSC', ES: 'Cuartillos · CSC entre semana', FS: 'Cuartillos · CSC fin de semana' }[que] || 'Cuartillos · Liga'), 'X-WR-TIMEZONE:Europe/Madrid',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H', ...tz, ...evs.flat(), 'END:VCALENDAR'].map(pliega).join('\r\n') + '\r\n';
  if (uno && !evs.length) throw new Fallo(404, 'torneo no encontrado');
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'public, max-age=900',
    'Content-Disposition': (uno ? 'attachment' : 'inline') + '; filename="' + (uno ? 'cuartillos-' + uno.replace(':', '-') : 'cuartillos') + '.ics"', 'Access-Control-Allow-Origin': '*' } });
}

// GET /ritmo/<id>: el ritmo de juego de un torneo del calendario del club (jugado o no), leído de
// golfdirecto con la cuenta de organizador (/consumer/game/<id>/pace-of-play, docs/golfdirecto.md).
// Público: devuelve solo tiempos y los nombres del club de cada partida (las partidas ya son públicas
// en golfdirecto); nada de licencias ni datos de contacto. Caché: 1 día si está jugado, 2 min si no.
async function ritmo(game, env, datos, cors, ctx) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const clave = new Request('https://cache.cuartillos/ritmo/' + game);
  if (cache) { const g = await cache.match(clave); if (g) return conCors(g, cors); }
  const [cal, jugadores] = await Promise.all([leerDatos(datos + 'calendario.json'), leerDatos(datos + 'jugadores.json')]);
  // Los torneos a dos vueltas (T7 de 2026) tienen una partida de golfdirecto por ronda: urlGolfDirectoR1/R2.
  const enUrl = u => String(u || '').includes('/game/' + game);
  // La Final se juega en su ronda 2 (urlGolfDirectoFinalR2); la 1 es la ventaja y no tiene ritmo.
  const torneo = cal.find(t => enUrl(t.urlGolfDirecto) || enUrl(t.urlGolfDirectoR1) || enUrl(t.urlGolfDirectoR2) || enUrl(t.urlGolfDirectoFinalR2));
  if (!torneo) return json({ error: 'torneo no publicado en el calendario del club' }, 404, cors);
  const ronda = enUrl(torneo.urlGolfDirectoR1) ? 1 : enUrl(torneo.urlGolfDirectoR2) ? 2 : null;
  const socios = jugadores.filter(j => j.temporada === torneo.temporada);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie);
  const r = await gdLeer(s.cookie, '/consumer/game/' + game + '/pace-of-play', cl.clubes[0] && cl.clubes[0].id);
  const p = r.json && r.json.data;
  if (r.status !== 200 || !p || !Array.isArray(p.groups)) return json({ error: 'sin datos de ritmo' }, 404, cors);
  const min = (a, b) => (a && b ? Math.round((new Date(b) - new Date(a)) / 60000) : null);
  const cuerpo = {
    game, torneo: torneo.id, ronda, enCurso: !!p.isRunning, actualizado: ahoraMadrid(),
    previsto: { total: p.totalMinutes ?? null, hoyos: (p.holes || []).map(h => ({ hoyo: h.number, par: h.par, min: (h.minutes || 0) + (h.extraMinutes || 0) })) },
    umbrales: p.thresholds || null,
    partidas: p.groups.map(g => ({
      tee: g.teeNumber ?? null, salida: hora(g.teeTime), fin: hora(g.finishedAt), finPrevisto: hora(g.expectedEndAt),
      duracion: min(g.teeTime, g.finishedAt), retraso: g.delay ?? null, estado: g.status || null,
      sinDatos: !!g.isNoData, retirada: !!g.isRetired, hoyosJugados: g.holesPlayed ?? null,
      hoyos: g.holeMinutes || {},
      jugadores: (g.players || []).map(j => casar(j.name || '', socios) || titulo(j.name || '')),
    })).sort((a, b) => (a.salida || '').localeCompare(b.salida || '') || (a.tee || 0) - (b.tee || 0)),
  };
  const resp = json(cuerpo, 200, { ...cors, 'Cache-Control': 'public, max-age=' + (torneo.jugado ? 86400 : 120) });
  if (cache && ctx && ctx.waitUntil) ctx.waitUntil(cache.put(clave, resp.clone()));
  return resp;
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
function hoyMadrid() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

/* ============================== golfdirecto como organizador ============================== */
// Entra con la cuenta de GD_USUARIO / GD_CLAVE (secretos) y lee con la cookie de sesión. Solo lecturas.
// Rutas leídas en el JavaScript público de golfdirecto (docs/golfdirecto.md, 2026-12-05).
const GD = 'https://www.golfdirecto.com';
const GD_CAB = { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json, text/plain, */*', Origin: GD, Referer: GD + '/login' };
async function gdSesion(env) {
  if (!env.GD_USUARIO || !env.GD_CLAVE) throw new Fallo(503, 'faltan GD_USUARIO y GD_CLAVE');
  const cuerpo = JSON.stringify({ email: env.GD_USUARIO, password: env.GD_CLAVE, rememberMe: true });
  let ultimo = null;
  for (const ruta of ['/public/user/login', '/api/v2/public/user/login']) {
    const r = await fetch(GD + ruta, { method: 'POST', headers: { ...GD_CAB, 'Content-Type': 'application/json' }, body: cuerpo, redirect: 'manual' });
    const cookies = (typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : (r.headers.get('Set-Cookie') || '').split(/,(?=[^;]+=)/))
      .map(c => c.split(';')[0].trim()).filter(Boolean);
    ultimo = { ruta, status: r.status, cookies: cookies.map(c => c.split('=')[0]), tipo: r.headers.get('Content-Type') };
    if (r.ok && cookies.length) return { cookie: cookies.join('; '), info: ultimo };
  }
  return { cookie: null, info: ultimo };
}
// El área de organizador manda el club en la cabecera `client` (setClientHeader en su JavaScript);
// el id del club sale de /user/client.
async function gdLeer(cookie, ruta, cliente) {
  const r = await fetch(GD + '/api/v2' + ruta, { headers: { ...GD_CAB, Cookie: cookie, ...(cliente ? { client: cliente } : {}) } });
  let j = null; try { j = await r.json(); } catch (e) { /* no es JSON */ }
  return { status: r.status, json: j };
}
async function gdCliente(cookie) {
  const c = await gdLeer(cookie, '/user/client?limit=5');
  const docs = (c.json && c.json.data && c.json.data.docs) || [];
  return { status: c.status, total: c.json && c.json.data ? c.json.data.totalDocs : null, clubes: docs.map(d => ({ id: d._id, nombre: d.name })) };
}
// Lee un .xlsx (un zip con XML) y devuelve las filas de la primera hoja como matrices de texto.
// Sin librerías: el zip se recorre a mano y se descomprime con DecompressionStream('deflate-raw').
async function leerXlsx(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('el Excel no es un zip válido');
  const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
  const ficheros = {};
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const metodo = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true);
    const ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const nombre = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + ln));
    const ini = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    ficheros[nombre] = { metodo, datos: u8.subarray(ini, ini + tam) };
    p += 46 + ln + le + lc;
  }
  const texto = async nombre => {
    const f = ficheros[nombre]; if (!f) return null;
    if (f.metodo === 0) return new TextDecoder().decode(f.datos);
    const s = new Blob([f.datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new TextDecoder().decode(await new Response(s).arrayBuffer());
  };
  const xml = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d)).replace(/&amp;/g, '&');
  const ts = s => xml((s.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join(''));
  const comp = (await texto('xl/sharedStrings.xml')) || '';
  const compartidas = (comp.match(/<si>[\s\S]*?<\/si>/g) || []).map(ts);
  const hoja = Object.keys(ficheros).filter(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort()[0];
  const sx = (hoja && await texto(hoja)) || '';
  const col = ref => { let c = 0; for (const ch of ref.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
  return (sx.match(/<row[^>]*>[\s\S]*?<\/row>/g) || []).map(fila => {
    const out = [];
    for (const m of fila.matchAll(/<c ([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g)) {
      const at = m[1], cuerpo = m[3] || '', r = (at.match(/r="([A-Z]+)\d+"/) || [])[1], t = (at.match(/t="(\w+)"/) || [])[1];
      if (!r) continue;
      const v = (cuerpo.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      out[col(r)] = t === 's' ? (compartidas[+v] || '') : t === 'inlineStr' ? ts(cuerpo) : (v != null ? xml(v) : '');
    }
    return Array.from(out, x => (x == null ? '' : String(x).trim()));
  });
}

// Inscritos de un torneo para el campo: jugadores (licencia, nombre federativo, hándicap, equipo) de
// consumer/player, cruzados por licencia con el Excel de inscripciones (DNI y respuestas «D - …»).
// 5 llamadas a golfdirecto: cabe de sobra en el límite de 50 del plan gratuito.
async function gdInscritos(env, game) {
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'golfdirecto no ha aceptado la cuenta');
  const cl = await gdCliente(s.cookie);
  if (cl.clubes.length !== 1) throw new Fallo(502, 'la cuenta de golfdirecto no tiene un solo club');
  const cliente = cl.clubes[0].id;
  const [pl, x] = await Promise.all([
    gdLeer(s.cookie, '/consumer/player?game=' + game, cliente),
    fetch(GD + '/api/v2/consumer/export/booking/xlsx?game=' + game, { headers: { ...GD_CAB, Cookie: s.cookie, client: cliente } }),
  ]);
  if (pl.status !== 200 || !pl.json) throw new Fallo(502, 'golfdirecto no da los jugadores (' + pl.status + ')');
  const filas = x.ok ? await leerXlsx(await x.arrayBuffer()) : [];
  const cab = filas[0] || [], idx = re => cab.findIndex(h => re.test(h));
  const iLic = idx(/licen/i);
  const iDni = cab.map((h, i) => (/dni/i.test(h) ? i : -1)).filter(i => i >= 0);
  const iResp = cab.map((h, i) => (/^D - /.test(h) && !/dni/i.test(h) ? i : -1)).filter(i => i >= 0);
  // El Excel trae también las canceladas, con la misma licencia que la inscripción buena (medido el
  // 2026-12-05: la vieja de Álvaro, sin respuestas, pisaba a la confirmada). Nunca se usa una cancelada.
  const iEst = idx(/estado|status/i);
  const porLic = {};
  for (const f of filas.slice(1)) {
    if (iLic < 0 || !f[iLic] || (iEst >= 0 && /cancel/i.test(f[iEst]))) continue;
    porLic[f[iLic].toUpperCase()] = f;
  }
  const preguntas = iResp.map(i => cab[i].replace(/^D - /, ''));
  const jugadores = (pl.json.data || []).map(p => {
    const f = porLic[String(p.license || '').toUpperCase()] || [];
    const dni = iDni.map(i => f[i]).find(v => v) || null;
    const respuestas = {}; iResp.forEach(i => { respuestas[cab[i].replace(/^D - /, '')] = f[i] || ''; });
    return { licencia: p.license || null, apellidos: p.surname || '', nombre: p.firstName || '', hcp: p.hcpExact ?? null, hcpJuego: p.hcpGame ?? null, equipo: (p.team && p.team.name) || null, dni, respuestas, enExcel: !!f.length, _booking: p.booking && p.booking._id };
  }).sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'));
  // El Excel de golfdirecto deja vacía la respuesta cuando lleva espacios al principio o al final
  // (medido el 2026-12-05: dos DNI de la Final, presentes en la API con un espacio de más). A quien le
  // falte algo se le completa con el detalle de su inscripción, sin espacios. Tope de 30 llamadas para
  // no pasar del límite de 50 por petición del plan gratuito.
  const incompletos = jugadores.filter(j => j._booking && (!j.dni || preguntas.some(q => !j.respuestas[q]))).slice(0, 30);
  await Promise.all(incompletos.map(async j => {
    const d = await gdLeer(s.cookie, '/consumer/booking/' + j._booking + '/detail', cliente);
    const it = (d.json && d.json.data && d.json.data.items && d.json.data.items[0]) || {};
    for (const v of it.formInputValues || []) {
      const valor = String(v.value || '').trim(); if (!valor) continue;
      if (/dni/i.test(v.name)) { if (!j.dni) j.dni = valor; } else if (preguntas.includes(v.name) && !j.respuestas[v.name]) j.respuestas[v.name] = valor;
    }
    j.completadoConApi = true;
  }));
  jugadores.forEach(j => { delete j._booking; });
  return { game, actualizado: ahoraMadrid(), preguntas, excel: x.ok, jugadores };
}

function inscritosDePrueba(game) {
  const j = (apellidos, nombre, hcp, equipo, dni, cena) => ({ licencia: 'CMPRUEBA' + apellidos.length, apellidos, nombre, hcp, hcpJuego: Math.round(hcp), equipo, dni, respuestas: { 'Cena Navidad': cena }, enExcel: true });
  return { game, actualizado: ahoraMadrid(), preguntas: ['Cena Navidad'], excel: true, jugadores: [
    j('PRUEBA UNO', 'ANA', 7.4, 'Equipo A', 'DNI-DE-PRUEBA-1', 'Sí, me quedo'),
    j('PRUEBA DOS', 'LUIS', 12.1, 'Equipo B', null, 'No'),
    j('PRUEBA TRES', 'EVA', 21, 'Equipo A', 'DNI-DE-PRUEBA-3', 'Sí, me quedo'),
  ] };
}

// Forma de un valor: tipos y nombres de campo, nunca los valores.
function forma(v, prof) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return v.length ? ['array(' + v.length + ')', forma(v[0], prof + 1)] : 'array(0)';
  if (typeof v === 'object') {
    if (prof > 4) return 'object';
    const o = {}; for (const k of Object.keys(v).slice(0, 60)) o[k] = forma(v[k], prof + 1); return o;
  }
  return typeof v;
}
async function diagGolfdirecto(env, game) {
  // Excel fila a fila, sin valores: cabeceras, estado de la inscripción y qué casillas están rellenas.
  const s = await gdSesion(env); const cl = await gdCliente(s.cookie); const cliente = cl.clubes[0].id;
  const x = await fetch(GD + '/api/v2/consumer/export/booking/xlsx?game=' + game, { headers: { ...GD_CAB, Cookie: s.cookie, client: cliente } });
  const filas = await leerXlsx(await x.arrayBuffer());
  const cab = filas[0] || [];
  const iLic = cab.findIndex(h => /licen/i.test(h)), iEst = cab.findIndex(h => /estado|status/i.test(h));
  const vistas = {};
  // Segunda fuente: el detalle de cada inscripción en la API (solo longitudes de las respuestas).
  const bk = await gdLeer(s.cookie, '/consumer/booking?game=' + game, cliente);
  const detalle = [];
  for (const b of (bk.json && bk.json.data) || []) {
    const d = await gdLeer(s.cookie, '/consumer/booking/' + b._id + '/detail', cliente);
    const it = (d.json && d.json.data && d.json.data.items && d.json.data.items[0]) || {};
    detalle.push({ estado: b.status, creada: b.createdAt, respuestas: (it.formInputValues || []).map(v => ({ nombre: v.name, tipo: v.type, largo: String(v.value || '').length, largoSinEspacios: String(v.value || '').trim().length })) });
  }
  return {
    detalle,
    cruce: await diagGolfdirectoCruce(env, game),
    cabeceras: cab,
    filas: filas.slice(1).map(f => {
      const lic = f[iLic] || ''; vistas[lic] = (vistas[lic] || 0) + 1;
      // Fecha, Origen e Inscripción no son datos personales: dicen cuándo y por dónde entró cada inscripción.
      const col = re => f[cab.findIndex(h => re.test(h))];
      return { estado: f[iEst], licenciaRepetida: vistas[lic] > 1, fecha: col(/^Fecha$/i), origen: col(/^Origen$/i), inscripcion: col(/^Inscripci/i), comentario: col(/^Comentarios$/i) ? 'sí' : 'no', rellenas: cab.map((h, i) => (/dni|^D - /i.test(h) ? h + ':' + (f[i] ? 'sí' : 'no') : null)).filter(Boolean) };
    }),
  };
}
// Diagnóstico del ritmo de juego de golfdirecto (2026-12-06): forma de /game/<id>/pace-of-play, de la
// lista de partidas y del Excel de tiempo total, y SOLO los valores de campos de tiempo (horas,
// duraciones, retrasos). Nada de nombres, licencias ni datos personales.
const ES_TIEMPO = /time|hour|minut|second|duration|delay|late|ahead|behind|pace|started|finished|At$|date|^hole|^number$|^tee|state|status|isNoData|isMismatch|isRetired/i;
function soloTiempos(v, prof = 0) {
  if (v === null || typeof v !== 'object') return undefined;
  if (Array.isArray(v)) { const a = v.slice(0, 8).map(x => soloTiempos(x, prof + 1)).filter(x => x !== undefined); return a.length ? a : undefined; }
  if (prof > 6) return undefined;
  const o = {};
  for (const [k, x] of Object.entries(v)) {
    if (x !== null && typeof x === 'object' && !Array.isArray(x) && /holeMinutes|thresholds/.test(k)) o[k] = x;
    else if (x !== null && typeof x === 'object') { const s = soloTiempos(x, prof + 1); if (s !== undefined) o[k] = s; }
    else if (ES_TIEMPO.test(k)) o[k] = x;
  }
  return Object.keys(o).length ? o : undefined;
}
async function diagRitmo(env, game) {
  const s = await gdSesion(env); const cl = await gdCliente(s.cookie); const cliente = cl.clubes[0].id;
  const out = {};
  for (const [n, ruta] of [['pace', '/consumer/game/' + game + '/pace-of-play'], ['cards', '/consumer/client/' + cliente + '/game/' + game + '/card/list']]) {
    const r = await gdLeer(s.cookie, ruta, cliente);
    out[n] = { status: r.status, forma: forma(r.json && r.json.data, 0), tiempos: soloTiempos(r.json && r.json.data) };
  }
  const x = await fetch(GD + '/api/v2/consumer/game/' + game + '/player/total-play', { headers: { ...GD_CAB, Cookie: s.cookie, client: cliente } });
  const tipo = x.headers.get('Content-Type') || '';
  const buf = await x.arrayBuffer();
  let filas = null;
  try { filas = await leerXlsx(buf); } catch (e) { filas = null; }
  const cab = filas && filas[0] || [];
  const personal = cab.map(h => /nombre|name|jugador|apellid|licen|dni|email|tel/i.test(String(h || '')));
  out.totalPlay = { status: x.status, tipo, bytes: buf.byteLength, cabeceras: cab,
    filas: filas ? filas.slice(1, 40).map(f => f.map((v, i) => (personal[i] ? '·' : v))) : null };
  return out;
}
// Hándicap de los socios (2026-12-08, docs/fuentes-rfeg.md): lunes y viernes (cron de wrangler.toml) lee
// los contactos del club en golfdirecto con la cuenta de organizador y apunta en D1 el hándicap de cada
// licencia solo si ha cambiado desde la última fila, con su valor y su variación (decisión de Álvaro,
// 2026-12-08: el valor se sostiene solo y la variación es la resta con el anterior). Cada lectura queda
// en handicap_lecturas.
// Hándicaps que no se guardan hasta que se corrija la ronda 1 de la Final 2026, que el campo envió a la RFEG con
// los golpes de ventaja restados (Álvaro, 2026-12-20: «quítalas, solo confunden»). Son las licencias inscritas en esa
// ronda (no son datos privados: están en el resultado público). Cuando la RFEG lo corrija, vaciar la lista.
const HCP_EN_PAUSA = new Set([]); // vaciada el 2026-12-21: la RFEG ya anuló la ronda 1 (validado con el torneo oculto)
async function leerHandicaps(env) {
  const leido = new Date().toISOString(), fecha = hoyMadrid();
  try {
    const s = await gdSesion(env);
    if (!s.cookie) throw new Error('sin sesión en golfdirecto: ' + JSON.stringify(s.info));
    const cl = await gdCliente(s.cookie);
    if (!cl.clubes.length) throw new Error('sin club en golfdirecto (status ' + cl.status + ')');
    const cliente = cl.clubes[0].id;
    const contactos = [];
    for (let pag = 1; pag <= 10; pag++) {
      const l = await gdLeer(s.cookie, '/consumer/contact?page=' + pag + '&limit=100&sort=-updatedAt', cliente);
      const d = l.json && l.json.data;
      if (l.status !== 200 || !d || !Array.isArray(d.docs)) throw new Error('lista de contactos: status ' + l.status);
      contactos.push(...d.docs);
      if (contactos.length >= (d.totalDocs || 0) || !d.docs.length) break;
    }
    const lecturas = contactos.map(c => ({ lic: c.federated && c.federated.license, hcp: c.federated ? c.federated.hcpExact : null }))
      .filter(x => x.lic && typeof x.hcp === 'number' && !HCP_EN_PAUSA.has(x.lic));
    // Último valor de cada licencia (para saber si ha cambiado) y último de antes de hoy (para la variación:
    // si hoy ya hubo una lectura con cambio, la fila de hoy se reescribe y su variación sigue contando
    // desde el día anterior).
    const prev = await env.DB.prepare('SELECT licencia, fecha, hcp FROM handicap_socios ORDER BY licencia, fecha').all();
    const ultimo = new Map(), anterior = new Map();
    for (const r of prev.results || []) {
      ultimo.set(r.licencia, r.hcp);
      if (r.fecha < fecha) anterior.set(r.licencia, r.hcp);
    }
    const nuevos = lecturas.filter(x => !ultimo.has(x.lic) || Math.abs(ultimo.get(x.lic) - x.hcp) >= 0.05);
    const ins = env.DB.prepare("INSERT OR REPLACE INTO handicap_socios (licencia, fecha, hcp, variacion, leido, fuente) VALUES (?, ?, ?, ?, ?, 'golfdirecto')");
    const lote = nuevos.map(x => ins.bind(x.lic, fecha, x.hcp,
      anterior.has(x.lic) ? Math.round((x.hcp - anterior.get(x.lic)) * 10) / 10 : null, leido));
    lote.push(env.DB.prepare('INSERT INTO handicap_lecturas (leido, fecha, contactos, cambios, estado) VALUES (?, ?, ?, ?, ?)')
      .bind(leido, fecha, contactos.length, nuevos.length, 'ok'));
    await env.DB.batch(lote);
    return { fecha, contactos: contactos.length, conHandicap: lecturas.length, cambios: nuevos.length };
  } catch (e) {
    await env.DB.prepare('INSERT INTO handicap_lecturas (leido, fecha, estado, error) VALUES (?, ?, ?, ?)')
      .bind(leido, fecha, 'error', String(e && e.message || e).slice(0, 500)).run();
    throw e;
  }
}

// Serie de un socio para la gráfica de la app: todas sus filas (valor, variación y fuente) y las fechas de la
// primera y la última lectura buena del Worker, para saber qué tramos están vigilados de verdad.
// Licencias que el maestro (jugadores.json) aún tiene con el valor viejo: ESTADO.md, pendiente 7.
const ALIAS_LICENCIA = { '4401188458': 'CM00188458' };
async function serieHandicap(env, lic) {
  const licencia = ALIAS_LICENCIA[lic] || lic;
  const [s, l] = await env.DB.batch([
    env.DB.prepare('SELECT fecha, hcp, variacion, fuente FROM handicap_socios WHERE licencia = ? ORDER BY fecha').bind(licencia),
    env.DB.prepare("SELECT MIN(fecha) primera, MAX(fecha) ultima FROM handicap_lecturas WHERE estado = 'ok'"),
  ]);
  const lec = (l.results && l.results[0]) || {};
  return {
    licencia,
    serie: (s.results || []).map(r => ({ f: r.fecha, h: r.hcp, v: r.variacion, o: r.fuente })),
    lecturas: { primera: lec.primera || null, ultima: lec.ultima || null },
  };
}

// Diagnóstico de los contactos del club (2026-12-08): ¿sirve la lista de contactos de golfdirecto como
// fuente semanal del hándicap? Forma de /consumer/contact y de /contact/<id>/history, y por contacto SOLO
// la licencia (ya pública en datos/jugadores.json), el hándicap y las fechas. Nada de nombres ni contacto.
// Solo con DIAGNOSTICO=1 (wrangler dev --remote --var DIAGNOSTICO:1); en producción no existe.
const ES_HCP_O_FECHA = /hcp|handicap|license|licence|At$|date|status|state|active|unsubscribed/i;
function soloHcp(v, prof = 0) {
  if (v === null || typeof v !== 'object' || prof > 4) return undefined;
  if (Array.isArray(v)) { const a = v.slice(0, 5).map(x => soloHcp(x, prof + 1)).filter(x => x !== undefined); return a.length ? a : undefined; }
  const o = {};
  for (const [k, x] of Object.entries(v)) {
    if (/email|phone|mail|tel|dni|address|name|surname|photo|birth/i.test(k)) continue;
    if (x !== null && typeof x === 'object') { const s = soloHcp(x, prof + 1); if (s !== undefined) o[k] = s; }
    else if (ES_HCP_O_FECHA.test(k)) o[k] = x;
  }
  return Object.keys(o).length ? o : undefined;
}
async function diagContactos(env) {
  const s = await gdSesion(env); const cl = await gdCliente(s.cookie); const cliente = cl.clubes[0].id;
  const l = await gdLeer(s.cookie, '/consumer/contact?page=1&limit=100&sort=-updatedAt', cliente);
  const d = l.json && l.json.data; const docs = (d && d.docs) || [];
  const out = { lista: { status: l.status, forma: forma(d, 0), total: d && d.totalDocs, contactos: docs.map(x => soloHcp(x)) } };
  if (docs[0]) {
    const h = await gdLeer(s.cookie, '/consumer/contact/' + docs[0]._id + '/history', cliente);
    out.historialPrimero = { status: h.status, forma: forma(h.json && h.json.data, 0), valores: soloHcp(h.json && h.json.data) };
  }
  return out;
}
// Diagnóstico para el modelo de las CSC (2026-12-15): ¿tiene la ficha de contacto campo de DNI, y cómo se sabe
// en qué lista anual («Cuartillos 2026») está cada contacto? Devuelve SOLO nombres de campos y tipos, cuántas
// fichas tienen relleno un campo con pinta de documento, y los nombres de listas o etiquetas con su recuento.
// Ningún valor personal. Solo con DIAGNOSTICO=1 en local.
const PARECE_DOC = /dni|nif|nie|document|identity|idcard|passport/i;
const PARECE_LISTA = /tag|list|group|segment|label/i;
function camposDoc(v, ruta = '', out = {}) {
  if (v === null || typeof v !== 'object') return out;
  for (const [k, x] of Object.entries(v)) {
    const r = ruta ? ruta + '.' + k : k;
    if (PARECE_DOC.test(k)) out[r] = (out[r] || 0) + (x !== null && x !== '' && !(Array.isArray(x) && !x.length) ? 1 : 0);
    if (x && typeof x === 'object' && !Array.isArray(x)) camposDoc(x, r, out);
  }
  return out;
}
function nombresLista(v, out = {}) {
  // Valores de campos tipo lista/etiqueta: nombres de listas (no son datos personales) o ids.
  if (v === null || typeof v !== 'object') return out;
  for (const [k, x] of Object.entries(v)) {
    if (PARECE_LISTA.test(k)) {
      const items = Array.isArray(x) ? x : [x];
      for (const it of items) {
        const n = it && typeof it === 'object' ? (it.name || it.title || it.label || it._id || '(objeto)') : String(it);
        const c = k + ': ' + n; out[c] = (out[c] || 0) + 1;
      }
    } else if (x && typeof x === 'object' && !Array.isArray(x)) nombresLista(x, out);
  }
  return out;
}
async function diagFichas(env) {
  const s = await gdSesion(env); const cl = await gdCliente(s.cookie); const cliente = cl.clubes[0].id;
  const docs = [];
  for (let pag = 1; pag <= 5; pag++) {
    const l = await gdLeer(s.cookie, '/consumer/contact?page=' + pag + '&limit=100&sort=-updatedAt', cliente);
    const d = l.json && l.json.data; if (!d || !Array.isArray(d.docs)) break;
    docs.push(...d.docs); if (docs.length >= (d.totalDocs || 0)) break;
  }
  const out = { contactos: docs.length, formaLista: forma(docs[0], 0) };
  const docLista = {}, listas = {};
  docs.forEach(x => { camposDoc(x, '', docLista); nombresLista(x, listas); });
  out.camposDocumentoEnLista = docLista; out.listasEnLista = listas;
  if (docs[0]) {
    const f = await gdLeer(s.cookie, '/consumer/contact/' + docs[0]._id, cliente);
    const fd = f.json && f.json.data;
    out.ficha = { status: f.status, forma: forma(fd, 0) };
    // Fichas completas: solo recuentos de campos de documento y listas.
    const docFicha = {}, listasFicha = {};
    for (const x of docs) {
      const g = await gdLeer(s.cookie, '/consumer/contact/' + x._id, cliente);
      const gd = g.json && g.json.data; camposDoc(gd, '', docFicha); nombresLista(gd, listasFicha);
    }
    out.camposDocumentoEnFicha = docFicha; out.listasEnFicha = listasFicha;
  }
  // Posibles llamadas de listas/etiquetas del club: estado y nombres.
  out.rutasListas = {};
  for (const r of ['/consumer/contact/tag', '/consumer/contact-tag', '/consumer/tag', '/consumer/contact/list', '/consumer/contact-list']) {
    const t = await gdLeer(s.cookie, r + '?limit=50', cliente);
    const td = t.json && t.json.data; const arr = Array.isArray(td) ? td : (td && td.docs) || [];
    out.rutasListas[r] = { status: t.status, nombres: arr.slice(0, 20).map(i => i && (i.name || i.title || i.label)), forma: forma(arr[0], 0) };
  }
  return out;
}
async function diagGolfdirectoCruce(env, game) {
  // Comprobación del cruce real, sin valores: recuentos y nombres de las preguntas.
  const ins = await gdInscritos(env, game);
  return {
    jugadores: ins.jugadores.length, enExcel: ins.jugadores.filter(j => j.enExcel).length, completadosConApi: ins.jugadores.filter(j => j.completadoConApi).length,
    conDni: ins.jugadores.filter(j => j.dni).length, conLicencia: ins.jugadores.filter(j => j.licencia).length,
    preguntas: ins.preguntas, // Las preguntas que no son el DNI son de opciones («Sí, me quedo» / «No»): se ven las opciones y cuántas.
    opciones: ins.preguntas.map(q => { const c = {}; ins.jugadores.forEach(j => { const v = j.respuestas[q] || '(vacía)'; c[v] = (c[v] || 0) + 1; }); return { pregunta: q, opciones: c }; }),
    excel: ins.excel,
  };
}
async function diagGolfdirectoForma(env, game) {
  const s = await gdSesion(env);
  if (!s.cookie) return { login: s.info, nota: 'sin sesión' };
  const cl = await gdCliente(s.cookie);
  const cliente = cl.clubes.length === 1 ? cl.clubes[0].id : null;
  const pruebas = {};
  const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
  const j0 = pl.json && pl.json.data && pl.json.data[0];
  pruebas['player[0].booking.items[0]'] = forma(j0 && j0.booking && j0.booking.items && j0.booking.items[0], -3);
  const bk = await gdLeer(s.cookie, '/consumer/booking?game=' + game, cliente);
  const b0 = bk.json && bk.json.data && bk.json.data[0];
  pruebas['booking[0].items[0].federated'] = forma(b0 && b0.items && b0.items[0] && b0.items[0].federated, -3);
  pruebas['booking: estados'] = (bk.json && bk.json.data || []).map(b => b.status);
  if (b0) {
    for (const ruta of ['/consumer/booking/' + b0._id + '/detail', '/consumer/booking/detail?booking=' + b0._id + '&game=' + game]) {
      const d = await gdLeer(s.cookie, ruta, cliente);
      pruebas[ruta.replace(b0._id, '<id>')] = { status: d.status, forma: forma(d.json && d.json.data, -3) };
    }
    const x = await fetch(GD + '/api/v2/consumer/export/booking/xlsx?game=' + game, { headers: { ...GD_CAB, Cookie: s.cookie, client: cliente } });
    pruebas['export/booking/xlsx'] = { status: x.status, tipo: x.headers.get('Content-Type'), bytes: (await x.arrayBuffer()).byteLength };
  }
  return { login: s.info, clubes: cl, pruebas };
}

/* ============================== fichas de campos (comité) ============================== */
// GET  /comite/campos            todas las fichas
// POST /comite/campos {campo, correos:[{correo, nota}], telefono, web, notas}   crea o sustituye una
// Privadas: llevan correos de personas del campo, así que solo con clave del comité y sin caché.
async function camposFicha(request, env, cors) {
  if (!env.DB) throw new Fallo(503, 'base de datos no configurada');
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const sinCache = { ...cors, 'Cache-Control': 'no-store' };
  if (request.method === 'POST') {
    const b = await cuerpo(request);
    const txt = (v, max) => (v == null || v === '' ? null : String(v).slice(0, max));
    if (typeof b.campo !== 'string' || !b.campo.trim() || b.campo.length > 80) throw new Fallo(400, 'falta el campo');
    if (!Array.isArray(b.correos) || b.correos.length > 20) throw new Fallo(400, 'correos no válidos');
    const correos = b.correos.map(c => {
      const correo = String((c && c.correo) || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) throw new Fallo(400, 'correo no válido: ' + correo);
      return { correo, nota: txt(c.nota, 120) };
    });
    await env.DB.prepare('INSERT INTO campos_ficha (campo, correos, telefono, web, notas, actualizado, por) VALUES (?, ?, ?, ?, ?, ?, ?) ' +
      'ON CONFLICT (campo) DO UPDATE SET correos = excluded.correos, telefono = excluded.telefono, web = excluded.web, notas = excluded.notas, actualizado = excluded.actualizado, por = excluded.por')
      .bind(b.campo.trim(), JSON.stringify(correos), txt(b.telefono, 40), txt(b.web, 200), txt(b.notas, 2000), new Date().toISOString(), quien).run();
  } else if (request.method !== 'GET') throw new Fallo(405, 'método no permitido');
  const r = await env.DB.prepare('SELECT campo, correos, telefono, web, notas, actualizado, por FROM campos_ficha ORDER BY campo').all();
  return json({ campos: (r.results || []).map(x => ({ ...x, correos: JSON.parse(x.correos || '[]') })) }, 200, sinCache);
}

/* ============================== premios (comité) ============================== */
// Una caja de 3 bolas para el campeón hándicap y otra para el campeón scratch de cada torneo. Quién gana
// lo calcula la app con los resultados del repo; aquí solo se apunta la entrega y las cajas que hay.
// GET  /comite/premios
// POST /comite/premios {accion:'entregar', temporada, torneo, tipo:'handicap'|'scratch'|'equipos'|'liga', jugador, nota?}
//                      {accion:'deshacer', temporada, torneo, tipo, jugador}
//                      {accion:'stock', cajas (entero, negativo para ajustes), custodio?, nota?}
// Quedan = suma de movimientos de stock − entregas apuntadas. Docs: docs/premios.md.
async function premios(request, env, cors) {
  if (!env.DB) throw new Fallo(503, 'base de datos no configurada');
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  if (request.method === 'POST') {
    const b = await cuerpo(request);
    const txt = (v, max) => (v == null || String(v).trim() === '' ? null : String(v).trim().slice(0, max));
    if (b.accion === 'entregar' || b.accion === 'deshacer') {
      const temporada = Number(b.temporada);
      if (!Number.isInteger(temporada) || temporada < 2020 || temporada > 2100) throw new Fallo(400, 'temporada no válida');
      if (typeof b.torneo !== 'string' || !/^\d{4}:\d{1,2}$/.test(b.torneo)) throw new Fallo(400, 'torneo no válido');
      if (b.tipo !== 'handicap' && b.tipo !== 'scratch' && b.tipo !== 'equipos' && b.tipo !== 'liga') throw new Fallo(400, 'tipo no válido');
      const jugador = txt(b.jugador, 80);
      if (!jugador) throw new Fallo(400, 'falta el jugador');
      if (b.accion === 'entregar') {
        await env.DB.prepare('INSERT INTO premios_entregas (temporada, torneo, tipo, jugador, entregado, por, nota) VALUES (?, ?, ?, ?, ?, ?, ?) ' +
          'ON CONFLICT (temporada, torneo, tipo, jugador) DO UPDATE SET entregado = excluded.entregado, por = excluded.por, nota = excluded.nota')
          .bind(temporada, b.torneo, b.tipo, jugador, new Date().toISOString(), quien, txt(b.nota, 200)).run();
      } else {
        await env.DB.prepare('DELETE FROM premios_entregas WHERE temporada = ? AND torneo = ? AND tipo = ? AND jugador = ?')
          .bind(temporada, b.torneo, b.tipo, jugador).run();
      }
    } else if (b.accion === 'stock') {
      const cajas = Number(b.cajas);
      if (!Number.isInteger(cajas) || cajas === 0 || Math.abs(cajas) > 200) throw new Fallo(400, 'número de cajas no válido');
      await env.DB.prepare('INSERT INTO premios_stock (fecha, cajas, custodio, nota, por) VALUES (?, ?, ?, ?, ?)')
        .bind(new Date().toISOString(), cajas, txt(b.custodio, 60), txt(b.nota, 200), quien).run();
    } else throw new Fallo(400, 'acción no válida');
  } else if (request.method !== 'GET') throw new Fallo(405, 'método no permitido');
  const [e, s] = await Promise.all([
    env.DB.prepare('SELECT temporada, torneo, tipo, jugador, entregado, por, nota FROM premios_entregas ORDER BY torneo').all(),
    env.DB.prepare('SELECT id, fecha, cajas, custodio, nota, por FROM premios_stock ORDER BY id').all(),
  ]);
  const entregas = e.results || [], movimientos = s.results || [];
  const comprado = movimientos.reduce((t, m) => t + (m.cajas || 0), 0);
  // «liga» (campeón de la Liga en la Final) es otro premio, no una caja de bolas: no descuenta.
  const cajasEntregadas = entregas.filter(x => x.tipo !== 'liga').length;
  const conCustodio = movimientos.filter(m => m.custodio);
  return json({
    entregas, movimientos,
    stock: { comprado, entregadas: cajasEntregadas, quedan: comprado - cajasEntregadas,
      custodio: conCustodio.length ? conCustodio[conCustodio.length - 1].custodio : null },
  }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

/* ============================== propuestas (comité) ============================== */
// Idea de Alfonso Hidalgo (2026-12-10): un cajón de sastre donde cualquiera del comité apunta una idea
// o mejora para que los demás la comenten y se decida después. Privado: solo con clave del comité.
// GET  /comite/propuestas
// POST /comite/propuestas {accion:'nueva', texto}
//                         {accion:'comentar', id, texto}
//                         {accion:'estado', id, estado: 'abierta'|'aceptada'|'hecha'|'descartada'}
const ESTADOS_PROPUESTA = ['abierta', 'aceptada', 'hecha', 'descartada'];
async function propuestas(request, env, cors) {
  if (!env.DB) throw new Fallo(503, 'base de datos no configurada');
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  if (request.method === 'POST') {
    const b = await cuerpo(request);
    const ahora = new Date().toISOString();
    const texto = () => {
      const t = b.texto == null ? '' : String(b.texto).trim();
      if (!t) throw new Fallo(400, 'falta el texto');
      if (t.length > 4000) throw new Fallo(400, 'texto demasiado largo (máximo 4.000 caracteres)');
      return t;
    };
    const existente = async () => {
      const id = Number(b.id);
      if (!Number.isInteger(id) || id < 1) throw new Fallo(400, 'propuesta no válida');
      const r = await env.DB.prepare('SELECT id FROM propuestas WHERE id = ?').bind(id).first();
      if (!r) throw new Fallo(404, 'no existe esa propuesta');
      return id;
    };
    if (b.accion === 'nueva') {
      await env.DB.prepare('INSERT INTO propuestas (texto, autor, creada, estado) VALUES (?, ?, ?, ?)')
        .bind(texto(), quien, ahora, 'abierta').run();
    } else if (b.accion === 'comentar') {
      const id = await existente();
      await env.DB.prepare('INSERT INTO propuestas_comentarios (propuesta, texto, autor, creado) VALUES (?, ?, ?, ?)')
        .bind(id, texto(), quien, ahora).run();
    } else if (b.accion === 'estado') {
      const id = await existente();
      if (!ESTADOS_PROPUESTA.includes(b.estado)) throw new Fallo(400, 'estado no válido');
      await env.DB.prepare('UPDATE propuestas SET estado = ?, estado_por = ?, estado_fecha = ? WHERE id = ?')
        .bind(b.estado, quien, ahora, id).run();
    } else throw new Fallo(400, 'acción no válida');
  } else if (request.method !== 'GET') throw new Fallo(405, 'método no permitido');
  const [p, c] = await Promise.all([
    env.DB.prepare('SELECT id, texto, autor, creada, estado, estado_por, estado_fecha FROM propuestas ORDER BY id DESC').all(),
    env.DB.prepare('SELECT id, propuesta, texto, autor, creado FROM propuestas_comentarios ORDER BY id').all(),
  ]);
  const com = {};
  for (const x of c.results || []) (com[x.propuesta] = com[x.propuesta] || []).push({ id: x.id, texto: x.texto, autor: x.autor, creado: x.creado });
  return json({ propuestas: (p.results || []).map(x => ({ ...x, comentarios: com[x.id] || [] })) }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

/* ============================== reuniones (comité) ============================== */
// Álvaro, 2026-12-10 (docs/superpowers/specs/2026-12-10-reuniones-design.md): resumen ligero de cada
// reunión (temas tratados con su conclusión) y pendientes vivos, que salen arriba hasta resolverse. Sin
// transcripción: ya la tienen en Teams. Privado: solo con clave del comité. Las sube el Claude de quien
// tenga la transcripción con herramientas/subir_reunion.py.
// GET  /comite/reuniones
// POST /comite/reuniones {accion:'subir', fecha, titulo, asistentes?, tratados:[...], pendientes?:[{texto, quien?, para?, estado?, nota?}]}
//                        {accion:'reemplazar', id, fecha?, titulo?, asistentes?, tratados?}   (no toca pendientes)
//                        {accion:'pendiente', texto, quien?, para?, reunion?}
//                        {accion:'resolver', id, nota?}   (si ya está resuelto, no cambia nada)
//                        {accion:'reabrir', id}
//                        {accion:'editar', id, tema?, quien?, para?}   (solo lo que llega; vacío lo quita)
// tema: uno de TEMAS_REUNION (lista fija, decisión de Álvaro del 2026-12-10) o nada.
const TEMAS_REUNION = ['final', 'premios', 'federacion', 'temporada', 'csc', 'app'];
const FECHA_RE = /^\d{4}-\d{2}-\d{2}$/;
async function reuniones(request, env, cors) {
  if (!env.DB) throw new Fallo(503, 'base de datos no configurada');
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  let id = null;
  if (request.method === 'POST') {
    const b = await cuerpo(request, 100000);
    const ahora = new Date().toISOString();
    const txt = (v, nombre, max, obligatorio) => {
      const t = v == null ? '' : String(v).trim();
      if (obligatorio && !t) throw new Fallo(400, 'falta ' + nombre);
      if (t.length > max) throw new Fallo(400, nombre + ' demasiado largo (máximo ' + max.toLocaleString('es-ES') + ' caracteres)');
      return t || null;
    };
    const fecha = (v, nombre, obligatoria) => {
      const f = txt(v, nombre, 10, obligatoria);
      if (f && !FECHA_RE.test(f)) throw new Fallo(400, nombre + ' no válida (AAAA-MM-DD)');
      return f;
    };
    const tratados = v => {
      if (!Array.isArray(v)) throw new Fallo(400, 'los temas tratados tienen que ser una lista');
      if (v.length > 30) throw new Fallo(400, 'demasiados temas tratados (máximo 30)');
      return JSON.stringify(v.map(x => txt(x, 'un tema tratado', 1000, true)));
    };
    const tema = v => {
      const t = v == null ? '' : String(v).trim();
      if (t && !TEMAS_REUNION.includes(t)) throw new Fallo(400, 'tema no válido (' + TEMAS_REUNION.join(', ') + ')');
      return t || null;
    };
    // Valores de un pendiente, validados: texto, quien, para, estado, nota, creado_por, creado, resuelto_por, resuelto_fecha, tema.
    const pend = p => {
      if (!p || typeof p !== 'object') throw new Fallo(400, 'pendiente no válido');
      const estado = p.estado == null ? 'abierto' : p.estado;
      if (!['abierto', 'resuelto'].includes(estado)) throw new Fallo(400, 'estado de pendiente no válido');
      const r = estado === 'resuelto';
      return [txt(p.texto, 'el texto del pendiente', 1000, true), txt(p.quien, 'quién', 200), fecha(p.para, 'la fecha del pendiente'),
        estado, txt(p.nota, 'la nota', 1000), quien, ahora, r ? quien : null, r ? ahora : null, tema(p.tema)];
    };
    const COLS_P = 'texto, quien, para, estado, nota, creado_por, creado, resuelto_por, resuelto_fecha, tema';
    // Fecha y título repetidos: el índice único reuniones_fecha_titulo lo frena también en una carrera.
    const repetida = e => { if (/UNIQUE constraint failed/i.test(String(e && e.message))) throw new Fallo(409, 'ya hay una reunión con esa fecha y ese título'); throw e; };
    const existe = async (tabla, v) => {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 1) throw new Fallo(400, 'id no válido');
      const r = await env.DB.prepare('SELECT id FROM ' + tabla + ' WHERE id = ?').bind(n).first();
      if (!r) throw new Fallo(404, tabla === 'reuniones' ? 'no existe esa reunión' : 'no existe ese pendiente');
      return n;
    };
    if (b.accion === 'subir') {
      const f = fecha(b.fecha, 'la fecha', true), t = txt(b.titulo, 'el título', 200, true);
      const tr = tratados(b.tratados), as = txt(b.asistentes, 'asistentes', 500);
      const ps = b.pendientes == null ? [] : b.pendientes;
      if (!Array.isArray(ps) || ps.length > 60) throw new Fallo(400, 'los pendientes tienen que ser una lista de 60 como mucho');
      const ya = await env.DB.prepare('SELECT id FROM reuniones WHERE fecha = ? AND titulo = ?').bind(f, t).first();
      if (ya) throw new Fallo(409, 'esa reunión ya está subida (id ' + ya.id + '): para corregirla, «reemplazar»');
      const vals = ps.map(pend); // valida todos antes de escribir nada
      // Todo en un batch, que D1 hace como una transacción: o entra la reunión con sus pendientes, o nada.
      const res = await env.DB.batch([
        env.DB.prepare('INSERT INTO reuniones (fecha, titulo, asistentes, tratados, subida_por, creada) VALUES (?, ?, ?, ?, ?, ?) RETURNING id').bind(f, t, as, tr, quien, ahora),
        ...vals.map(v => env.DB.prepare('INSERT INTO reuniones_pendientes (reunion, ' + COLS_P + ') VALUES ((SELECT id FROM reuniones WHERE fecha = ? AND titulo = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(f, t, ...v)),
      ]).catch(repetida);
      id = res[0].results[0].id;
    } else if (b.accion === 'reemplazar') {
      id = await existe('reuniones', b.id);
      const cambios = [], valores = [];
      if (b.fecha !== undefined) { cambios.push('fecha = ?'); valores.push(fecha(b.fecha, 'la fecha', true)); }
      if (b.titulo !== undefined) { cambios.push('titulo = ?'); valores.push(txt(b.titulo, 'el título', 200, true)); }
      if (b.asistentes !== undefined) { cambios.push('asistentes = ?'); valores.push(txt(b.asistentes, 'asistentes', 500)); }
      if (b.tratados !== undefined) { cambios.push('tratados = ?'); valores.push(tratados(b.tratados)); }
      if (!cambios.length) throw new Fallo(400, 'nada que cambiar');
      await env.DB.prepare('UPDATE reuniones SET ' + cambios.join(', ') + ' WHERE id = ?').bind(...valores, id).run().catch(repetida);
    } else if (b.accion === 'pendiente') {
      const r = b.reunion == null ? null : await existe('reuniones', b.reunion);
      await env.DB.prepare('INSERT INTO reuniones_pendientes (reunion, ' + COLS_P + ') VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(r, ...pend({ texto: b.texto, quien: b.quien, para: b.para, tema: b.tema })).run();
    } else if (b.accion === 'resolver') {
      const n = await existe('reuniones_pendientes', b.id);
      await env.DB.prepare("UPDATE reuniones_pendientes SET estado = 'resuelto', resuelto_por = ?, resuelto_fecha = ?, nota = COALESCE(?, nota) WHERE id = ? AND estado = 'abierto'")
        .bind(quien, ahora, txt(b.nota, 'la nota', 1000), n).run();
    } else if (b.accion === 'editar') {
      const n = await existe('reuniones_pendientes', b.id);
      const cambios = [], valores = [];
      if (b.tema !== undefined) { cambios.push('tema = ?'); valores.push(tema(b.tema)); }
      if (b.quien !== undefined) { cambios.push('quien = ?'); valores.push(txt(b.quien, 'quién', 200)); }
      if (b.para !== undefined) { cambios.push('para = ?'); valores.push(fecha(b.para, 'la fecha del pendiente')); }
      if (!cambios.length) throw new Fallo(400, 'nada que cambiar');
      await env.DB.prepare('UPDATE reuniones_pendientes SET ' + cambios.join(', ') + ' WHERE id = ?').bind(...valores, n).run();
    } else if (b.accion === 'reabrir') {
      const n = await existe('reuniones_pendientes', b.id);
      await env.DB.prepare("UPDATE reuniones_pendientes SET estado = 'abierto', resuelto_por = NULL, resuelto_fecha = NULL WHERE id = ?").bind(n).run();
    } else throw new Fallo(400, 'acción no válida');
  } else if (request.method !== 'GET') throw new Fallo(405, 'método no permitido');
  const [r, p] = await Promise.all([
    env.DB.prepare('SELECT id, fecha, titulo, asistentes, tratados, subida_por, creada FROM reuniones ORDER BY fecha DESC, id DESC').all(),
    env.DB.prepare('SELECT id, reunion, texto, quien, para, estado, nota, creado_por, creado, resuelto_por, resuelto_fecha, tema FROM reuniones_pendientes ORDER BY id').all(),
  ]);
  const salida = { reuniones: (r.results || []).map(x => ({ ...x, tratados: JSON.parse(x.tratados) })), pendientes: p.results || [] };
  if (id) salida.id = id;
  return json(salida, 200, { ...cors, 'Cache-Control': 'no-store' });
}

/* ============================== CSC ============================== */

async function csc(request, ruta, env, datos, cors) {
  if (!env.DB) throw new Fallo(503, 'inscripciones no configuradas');
  const c2 = await leerDatos(datos + 'csc2.json', 300);
  const temporada = c2.temporada;

  if (ruta === '/csc/inscripciones' && request.method === 'GET') {
    return json(await listado(env.DB, temporada), 200, { ...cors, 'Cache-Control': 'no-store' });
  }

  if (ruta.startsWith('/csc/org/')) {
    const quien = organizador(request, env);
    if (!quien) throw new Fallo(401, 'clave de organizador no válida');
    if (ruta === '/csc/org/quien' && request.method === 'GET') return json({ organizador: quien }, 200, cors);
    if (request.method !== 'POST') throw new Fallo(405, 'método no permitido');
    const b = await cuerpo(request);
    const L = liga(c2, b.liga);
    const e = encuentroNuestro(L, b.encuentro);
    if (ruta === '/csc/org/apuntar') {
      elegible(L, b.jugador, false);
      await alta(env.DB, temporada, L.id, claveDe(e), b.jugador, quien);
    } else if (ruta === '/csc/org/quitar') {
      await baja(env.DB, temporada, L.id, claveDe(e), b.jugador, quien);
    } else if (ruta === '/csc/org/parejas') {
      await guardarParejas(env.DB, temporada, L.id, claveDe(e), b.parejas, quien);
    } else throw new Fallo(404, 'no encontrado');
    return json(await listado(env.DB, temporada), 200, { ...cors, 'Cache-Control': 'no-store' });
  }

  if ((ruta === '/csc/apuntar' || ruta === '/csc/quitar') && request.method === 'POST') {
    const b = await cuerpo(request);
    const L = liga(c2, b.liga);
    const ab = abierto(L);
    if (!ab || claveDe(ab) !== b.encuentro) throw new Fallo(409, 'ese encuentro no admite inscripciones');
    if (ab.inscripcionCerrada) throw new Fallo(409, 'la convocatoria está cerrada');
    if (ab.fecha && ab.fecha < hoyMadrid()) throw new Fallo(409, 'el encuentro ya ha pasado');
    if (ruta === '/csc/apuntar') {
      elegible(L, b.jugador, true);
      await alta(env.DB, temporada, L.id, b.encuentro, b.jugador, 'socio');
    } else {
      await baja(env.DB, temporada, L.id, b.encuentro, b.jugador, 'socio');
    }
    return json(await listado(env.DB, temporada), 200, { ...cors, 'Cache-Control': 'no-store' });
  }

  throw new Fallo(404, 'no encontrado');
}

async function cuerpo(request, maximo = 20000) {
  const largo = +(request.headers.get('Content-Length') || 0);
  if (largo > maximo) throw new Fallo(413, 'petición demasiado grande');
  let b;
  try { b = await request.json(); } catch (e) { throw new Fallo(400, 'el cuerpo no es JSON'); }
  if (!b || typeof b !== 'object') throw new Fallo(400, 'el cuerpo no es un objeto');
  return b;
}

function liga(c2, id) {
  if (!LIGAS.includes(id)) throw new Fallo(400, 'liga desconocida');
  const L = (c2.ligas || []).find(x => x.id === id);
  if (!L) throw new Fallo(404, 'liga sin datos');
  return L;
}
const esNuestro = e => (e.equipos || []).some(q => q.nombre === 'Cuartillos');
const claveDe = e => e.insId || e.id;
function abierto(L) {
  return (L.encuentros || []).filter(esNuestro).find(e => !(e.partidos || []).length) || null;
}
function encuentroNuestro(L, clave) {
  const e = (L.encuentros || []).filter(esNuestro).find(x => claveDe(x) === clave);
  if (!e) throw new Fallo(404, 'encuentro desconocido');
  return e;
}
function elegible(L, jugador, exigeAlta) {
  if (typeof jugador !== 'string' || !jugador) throw new Fallo(400, 'falta el jugador');
  const j = (L.elegibles || []).find(x => x.nombre === jugador);
  if (!j) throw new Fallo(403, 'no está en la lista de elegibles de ' + (L.nombre || L.id));
  if (exigeAlta && !j.altaRFGM) throw new Fallo(403, 'falta confirmar que la federación lo tiene en la lista de elegibles');
}

async function alta(db, temporada, ligaId, encuentro, jugador, por) {
  try {
    await db.prepare('INSERT INTO inscripciones (temporada, liga, encuentro, jugador, alta, alta_por) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(temporada, ligaId, encuentro, jugador, new Date().toISOString(), por).run();
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) throw new Fallo(409, 'ya estaba inscrito');
    throw e;
  }
}
async function baja(db, temporada, ligaId, encuentro, jugador, por) {
  if (typeof jugador !== 'string' || !jugador) throw new Fallo(400, 'falta el jugador');
  const r = await db.prepare('UPDATE inscripciones SET baja = ?, baja_por = ? WHERE temporada = ? AND liga = ? AND encuentro = ? AND jugador = ? AND baja IS NULL')
    .bind(new Date().toISOString(), por, temporada, ligaId, encuentro, jugador).run();
  if (!r.meta || !r.meta.changes) throw new Fallo(404, 'no estaba inscrito');
}
async function guardarParejas(db, temporada, ligaId, encuentro, parejas, por) {
  if (!Array.isArray(parejas) || parejas.length > 20) throw new Fallo(400, 'asignación no válida');
  const limpias = parejas.map(p => {
    if (!p || !['fourball', 'individual'].includes(p.tipo) || !Array.isArray(p.jugadores)) throw new Fallo(400, 'asignación no válida');
    const n = p.tipo === 'fourball' ? 2 : 1;
    if (p.jugadores.length !== n || p.jugadores.some(x => typeof x !== 'string' || !x || x.length > 80)) throw new Fallo(400, 'asignación no válida');
    return { tipo: p.tipo, jugadores: p.jugadores };
  });
  await db.prepare('INSERT INTO convocatorias (temporada, liga, encuentro, parejas, actualizado, por) VALUES (?, ?, ?, ?, ?, ?) ' +
    'ON CONFLICT (temporada, liga, encuentro) DO UPDATE SET parejas = excluded.parejas, actualizado = excluded.actualizado, por = excluded.por')
    .bind(temporada, ligaId, encuentro, JSON.stringify(limpias), new Date().toISOString(), por).run();
}

async function listado(db, temporada) {
  const [ins, conv] = await Promise.all([
    db.prepare('SELECT liga, encuentro, jugador, alta FROM inscripciones WHERE temporada = ? AND baja IS NULL ORDER BY COALESCE(alta, \'\'), id').bind(temporada).all(),
    db.prepare('SELECT liga, encuentro, parejas, actualizado, por FROM convocatorias WHERE temporada = ?').bind(temporada).all(),
  ]);
  const out = { temporada, ligas: {} };
  const hueco = (l, e) => {
    out.ligas[l] = out.ligas[l] || {};
    return (out.ligas[l][e] = out.ligas[l][e] || { inscritos: [], parejas: [] });
  };
  (ins.results || []).forEach(r => hueco(r.liga, r.encuentro).inscritos.push({ nombre: r.jugador, alta: r.alta }));
  (conv.results || []).forEach(r => { const h = hueco(r.liga, r.encuentro); h.parejas = JSON.parse(r.parejas); h.parejasPor = r.por; h.parejasFecha = r.actualizado; });
  return out;
}

// GET /comite/resultados/<id>?que=jugadores|handicap|scratch&vista=day|acc&formato=jugador|clasificacion|partidas
// Los tres Excel de resultados de un torneo del calendario, tal cual los da golfdirecto al organizador,
// para cargarlos con herramientas/cargar_torneo.py sin tener que descargarlos a mano (Álvaro,
// 2026-12-15, para la Final). Llamadas leídas del código de la web de golfdirecto (pantalla de
// clasificación del organizador): /consumer/export/score/ranking/entry/xlsx?game=&category=&view=
// (la clasificación de una categoría; view 'day' la ronda, 'acc' acumulada) y
// /consumer/export/player/xlsx?game=&day= (jugadores con la tarjeta hoyo a hoyo).
// La categoría scratch es la de scoreMode 'gross'; la de hándicap, la otra (la de nombre HANDICAP si la hay).
async function resultadosGd(request, env, datos, cors, game, q) {
  if (!organizador(request, env)) throw new Fallo(401, 'clave no válida');
  const cal = await leerDatos(datos + 'calendario.json');
  const enUrl = u => String(u || '').includes('/game/' + game);
  if (!cal.find(t => enUrl(t.urlGolfDirecto) || enUrl(t.urlGolfDirectoR1) || enUrl(t.urlGolfDirectoR2) || enUrl(t.urlGolfDirectoFinalR2)))
    return json({ error: 'torneo no publicado en el calendario del club' }, 404, cors);
  const que = q.get('que') || 'handicap', vista = q.get('vista') === 'acc' ? 'acc' : 'day';
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const act = await gdLeer(s.cookie, '/public/game/' + game + '/active');
  const juego = act.json && act.json.data;
  if (!juego) return json({ error: 'golfdirecto no da el torneo' }, 502, cors);
  let ruta;
  if (que === 'jugadores') ruta = '/consumer/export/player/xlsx?game=' + game + '&day=';
  else {
    const cats = juego.categories || [];
    const cat = que === 'scratch' ? cats.find(c => c.scoreMode === 'gross')
      : (cats.find(c => /handicap|h[aá]ndicap/i.test(c.name || '') && c.scoreMode !== 'gross') || cats.find(c => c.scoreMode !== 'gross'));
    if (!cat) return json({ error: 'sin categoría ' + que, categorias: cats.map(c => ({ nombre: c.name, modo: c.scoreMode })) }, 404, cors);
    // formato 'jugador' (por defecto): /export/score/player/xlsx, una fila por jugador con HCPE, HCPG,
    // Estado y los hoyos, que es el «Resultados HANDICAP/SCRATCH» que lee cargar_torneo.py; 'clasificacion':
    // la tabla de la clasificación (Pos, Total, HCE, HCJ, rondas); 'partidas': por partida.
    const fmt = { clasificacion: 'ranking/entry', partidas: 'group' }[q.get('formato')] || 'player';
    ruta = '/consumer/export/score/' + fmt + '/xlsx?game=' + game + '&category=' + cat._id + '&view=' + vista;
  }
  const x = await fetch(GD + '/api/v2' + ruta, { headers: { ...GD_CAB, Accept: '*/*', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) } });
  const nombre = (juego.name || 'torneo') + ' - ' + (que === 'jugadores' ? 'Jugadores' : 'Resultados ' + que.toUpperCase()) + '.xlsx';
  if (!x.ok) return json({ error: 'golfdirecto respondió ' + x.status, ruta: ruta.replace(/game=[0-9a-f]+/, 'game=…') }, 502, cors);
  return new Response(await x.arrayBuffer(), { status: 200, headers: { ...cors, 'Content-Type': x.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Disposition': 'attachment; filename="' + nombre.replace(/[^\w .()-]/g, '_') + '"', 'Cache-Control': 'no-store' } });
}

// POST /comite/partidas/<id> (con clave del comité): crea las partidas (salidas) de un torneo en golfdirecto
// con la cuenta de organizador (Álvaro, 2026-12-17: «créalas tú», la ronda 1 de la Final). Cuerpo:
// {partidas: [{hora: "11:00", tee: 1, jugadores: ["nombre como en la app", …]}], aplicar: false, referencia: "<id>"}.
// Sin aplicar:true no escribe nada: devuelve lo que mandaría y, con referencia, los campos de una partida de
// otro torneo tal como los guarda la web de golfdirecto (para copiar su forma). Se niega si el torneo ya tiene
// partidas, si un nombre no casa con un inscrito o si alguien sale dos veces. La llamada es la del formulario
// «Crear partida» de su web: POST /api/v2/consumer/card?game=<id>, con los jugadores por su id.
async function crearPartidas(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 50000);
  const pedidas = Array.isArray(b && b.partidas) ? b.partidas : null;
  if (!pedidas || !pedidas.length) throw new Fallo(400, 'faltan partidas');
  const [cal, jugs] = await Promise.all([leerDatos(datos + 'calendario.json', 60), leerDatos(datos + 'jugadores.json', 60)]);
  const enUrl = u => String(u || '').includes('/game/' + game);
  const t = cal.find(x => !x.jugado && (enUrl(x.urlGolfDirecto) || enUrl(x.urlGolfDirectoR1) || enUrl(x.urlGolfDirectoR2) || enUrl(x.urlGolfDirectoFinalR2)));
  if (!t) return json({ error: 'torneo sin jugar no publicado en el calendario del club' }, 404, cors);
  const socios = jugs.filter(j => j.temporada === t.temporada);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const act = await gdLeer(s.cookie, '/public/game/' + game + '/active');
  const juego = act.json && act.json.data;
  if (!juego) return json({ error: 'golfdirecto no da el torneo' }, 502, cors);
  const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
  const lista = (pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || [];
  if (!lista.length) return json({ error: 'sin jugadores en golfdirecto', status: pl.status }, 502, cors);
  const porNombre = {};
  lista.forEach(p => { const gd = ((p.firstName || '') + ' ' + (p.surname || '')).trim(); const n = casar(gd, socios) || titulo(gd);
    (porNombre[palabras(n).join(' ')] = porNombre[palabras(n).join(' ')] || []).push(p._id); });
  const ya = await gdLeer(s.cookie, '/consumer/card?game=' + game, cliente);
  const existentes = (ya.json && ya.json.data && (Array.isArray(ya.json.data) ? ya.json.data : ya.json.data.docs)) || [];
  const dia = String(juego.scheduleStartDate || '').slice(0, 10) || t.fecha;
  const errores = [], usados = {};
  const docs = pedidas.map((q, i) => {
    const ids = (q.jugadores || []).map(n => { const c = porNombre[palabras(n).join(' ')] || [];
      if (c.length !== 1) { errores.push((c.length ? 'nombre repetido en golfdirecto: ' : 'no casa con ningún inscrito: ') + n); return null; }
      if (usados[c[0]]) errores.push('sale dos veces: ' + n); usados[c[0]] = 1; return c[0]; });
    const m = String(q.hora || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) errores.push('hora no válida en la partida ' + (i + 1));
    // La misma forma que las partidas que guarda su web (medido con el T10): sin número, grupos vacíos.
    return { teeNumber: +q.tee || 1, teeTime: m ? madridAUtc(dia, +m[1], +m[2]) : null, players: ids, groups: [] };
  });
  const sinPartida = lista.filter(p => !usados[p._id]).map(p => ((p.firstName || '') + ' ' + (p.surname || '')).trim());
  let referencia = null;
  if (b.referencia && /^[0-9a-f]{24}$/.test(b.referencia)) {
    const r = await gdLeer(s.cookie, '/consumer/card?game=' + b.referencia, cliente);
    const c0 = ((r.json && r.json.data && (Array.isArray(r.json.data) ? r.json.data : r.json.data.docs)) || [])[0];
    if (c0) { referencia = {}; for (const [k, v] of Object.entries(c0)) referencia[k] = v === null || typeof v !== 'object' ? v
      : Array.isArray(v) ? 'array(' + v.length + ')' + (v.length ? ':' + (typeof v[0] === 'object' ? 'objeto' : typeof v[0]) : '') : 'objeto'; }
  }
  const resumen = { torneo: juego.name, dia, inscritos: lista.length, enPartidas: Object.keys(usados).length, sinPartida,
    partidasYaEnGolfdirecto: existentes.length, errores, enviaria: docs, referencia };
  // reemplazar:true (Álvaro, 2026-12-18: rehacer las partidas de la ronda 2 tras las bajas): borra antes las
  // partidas que haya. Solo en la ronda 2 de una Final (urlGolfDirectoFinalR2), nunca en la de inscripción.
  const puedeReemplazar = b.reemplazar && t.tipoTorneo === 1 && enUrl(t.urlGolfDirectoFinalR2) && !enUrl(t.urlGolfDirecto);
  if (b.reemplazar && !puedeReemplazar) return json({ error: 'reemplazar solo vale en la ronda 2 de una Final', ...resumen }, 409, cors);
  resumen.reemplazaria = puedeReemplazar ? existentes.length : 0;
  if (!b.aplicar) return json({ simulacion: true, ...resumen }, 200, { ...cors, 'Cache-Control': 'no-store' });
  if (errores.length || (existentes.length && !puedeReemplazar) || sinPartida.length)
    return json({ error: 'no se crea nada: hay errores, partidas ya creadas o inscritos sin partida', ...resumen }, 409, cors);
  if (existentes.length && puedeReemplazar) {
    const del = await fetch(GD + '/api/v2/consumer/card?game=' + game, { method: 'DELETE',
      headers: { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) }, body: JSON.stringify(existentes.map(c => c._id)) });
    let dj = null; try { dj = await del.json(); } catch (e) { /* */ }
    if (!del.ok) return json({ error: 'golfdirecto no dejó borrar las partidas; no se ha creado nada', status: del.status, detalle: JSON.stringify(dj).slice(0, 400) }, 502, cors);
    const quedan = await gdLeer(s.cookie, '/consumer/card?game=' + game, cliente);
    const n = ((quedan.json && quedan.json.data && (Array.isArray(quedan.json.data) ? quedan.json.data : quedan.json.data.docs)) || []).length;
    if (n) return json({ error: 'quedan ' + n + ' partidas tras borrar; no se crea nada' }, 502, cors);
  }
  const hechas = [];
  for (const d of docs) {
    const r = await fetch(GD + '/api/v2/consumer/card?game=' + game, { method: 'POST',
      headers: { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) }, body: JSON.stringify({ ...d, players: d.players.map(id => ({ _id: id })) }) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ }
    hechas.push({ partida: docs.indexOf(d) + 1, status: r.status, id: j && j.data && j.data._id || null, error: r.ok ? null : (j && (j.message || j.error)) || null, detalle: r.ok ? null : JSON.stringify(j).slice(0, 1500) });
    if (!r.ok) break;
  }
  return json({ aplicado: true, por: quien, hechas, ...resumen }, hechas.every(h => h.status < 300) ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}
// POST /comite/importar-resultados/<id> (con clave del comité): importa golpes hoyo a hoyo en golfdirecto, como
// «Jugadores → Opciones → Sólo resultados» de su web (Álvaro, 2026-12-17: la ronda ficticia de la Final con los
// golpes de ventaja, docs/golfdirecto.md). Cuerpo: {xlsx: <base64 del fichero de golfdirecto_ronda_ventaja.py>,
// aplicar: false}. Solo para la ronda de inscripción de una Final (tipoTorneo 1) del calendario. Sin aplicar:true
// sube el fichero y devuelve la vista previa que da golfdirecto (no cambia nada); con aplicar:true la confirma.
// Las llamadas, leídas en su JavaScript: POST /api/v2/user/upload/file (multipart) → nombre del fichero;
// POST /api/v2/consumer/import/player/results/upload-file {fileName} → vista previa;
// POST /api/v2/consumer/import/player/results/finish con esa vista previa → aplica.
async function importarResultados(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 300000);
  if (b.plantilla) {
    // Las columnas de la plantilla actual de golfdirecto (cambia: el 2026-12-17 ya llevaba «Partida»).
    const s0 = await gdSesion(env); if (!s0.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
    const c0 = await gdCliente(s0.cookie), cli0 = c0.clubes[0] && c0.clubes[0].id;
    const x = await fetch(GD + '/api/v2/consumer/player/import/template', { headers: { ...GD_CAB, Accept: '*/*', Cookie: s0.cookie, ...(cli0 ? { client: cli0 } : {}) } });
    if (!x.ok) return json({ error: 'golfdirecto respondió ' + x.status }, 502, cors);
    const filas = await leerXlsx(await x.arrayBuffer());
    return json({ cabecera: filas[0] || [], filas: filas.length }, 200, { ...cors, 'Cache-Control': 'no-store' });
  }
  if (!b.xlsx || typeof b.xlsx !== 'string') throw new Fallo(400, 'falta el fichero (xlsx en base64)');
  const cal = await leerDatos(datos + 'calendario.json', 60);
  const t = cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirecto || '').includes('/game/' + game));
  if (!t) return json({ error: 'solo para la ronda de inscripción de una Final sin jugar del calendario' }, 404, cors);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const cab = { ...GD_CAB, Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const bin = Uint8Array.from(atob(b.xlsx), c => c.charCodeAt(0));
  const fd = new FormData();
  fd.append('file', new Blob([bin], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'ronda1-ventaja.xlsx');
  const up = await fetch(GD + '/api/v2/user/upload/file', { method: 'POST', headers: cab, body: fd });
  let uj = null; try { uj = await up.json(); } catch (e) { /* */ }
  const fileName = uj && (uj.filename || (uj.data && uj.data.filename));
  if (!up.ok || !fileName) return json({ error: 'no se pudo subir el fichero', status: up.status, respuesta: JSON.stringify(uj).slice(0, 500) }, 502, cors);
  const pv = await fetch(GD + '/api/v2/consumer/import/player/results/upload-file?game=' + game, { method: 'POST',
    headers: { ...cab, 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName }) });
  let pj = null; try { pj = await pv.json(); } catch (e) { /* */ }
  const previa = pj && Array.isArray(pj.data) ? pj.data : null;
  if (!pv.ok || !previa) return json({ error: 'golfdirecto no dio la vista previa', status: pv.status, respuesta: JSON.stringify(pj).slice(0, 800) }, 502, cors);
  // Resumen sin datos de contacto: nombre, licencia y los campos de resultado.
  const fuera = /email|phone|mail|tel|dni|address|birth|photo|document/i;
  const plano = (o, pre = '', out = {}) => { if (!o || typeof o !== 'object') return out;
    for (const [k, v] of Object.entries(o)) { if (fuera.test(k)) continue; const r = pre ? pre + '.' + k : k;
      if (v !== null && typeof v === 'object' && !Array.isArray(v) && pre.split('.').length < 3) plano(v, r, out);
      else if (v === null || typeof v !== 'object') out[r] = v; } return out; };
  const resumen = previa.map(x => plano(x));
  if (!b.aplicar) return json({ simulacion: true, fileName, filas: previa.length, previa: resumen }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const fin = await fetch(GD + '/api/v2/consumer/import/player/results/finish?game=' + game, { method: 'POST',
    headers: { ...cab, 'Content-Type': 'application/json' }, body: JSON.stringify(previa) });
  let fj = null; try { fj = await fin.json(); } catch (e) { /* */ }
  return json({ aplicado: fin.ok, por: quien, status: fin.status, filas: previa.length, respuesta: fin.ok ? plano(fj && fj.data) : JSON.stringify(fj).slice(0, 1500) },
    fin.ok ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}
// POST /comite/finalizar-ronda/<id> (con clave del comité): pone todas las tarjetas del torneo en «Finalizada» y
// el torneo en «Finalizado», como el paso 4 del proceso de la Final (docs/golfdirecto.md): así cuenta la ronda
// ficticia importada. Solo para la ronda de inscripción de una Final del calendario. Sin aplicar:true devuelve el
// estado actual. Llamadas de su web: POST /api/v2/consumer/game/<id>/tee-sheet/board/status {card, status} y
// POST /api/v2/consumer/game/<id>/status {status}. No toca «Enviar tarjetas» (online-card/send-by-email).
async function finalizarRonda(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const cal = await leerDatos(datos + 'calendario.json', 60);
  if (!cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirecto || '').includes('/game/' + game)))
    return json({ error: 'solo para la ronda de inscripción de una Final sin jugar del calendario' }, 404, cors);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const cab = { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const leer = async () => {
    const c = await gdLeer(s.cookie, '/consumer/card?game=' + game, cliente);
    const cards = (c.json && c.json.data && (Array.isArray(c.json.data) ? c.json.data : c.json.data.docs)) || [];
    const g = await gdLeer(s.cookie, '/public/game/' + game + '/active');
    return { torneo: g.json && g.json.data && g.json.data.status, tarjetas: cards.map(x => ({ id: x._id, hora: hora(x.teeTime), estado: x.status, jugadores: (x.players || []).length })) };
  };
  const antes = await leer();
  if (!b.aplicar) return json({ simulacion: true, ...antes }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const hechas = [];
  for (const t of antes.tarjetas) {
    if (t.estado === 'finished') { hechas.push({ id: t.id, ya: true }); continue; }
    const r = await fetch(GD + '/api/v2/consumer/game/' + game + '/tee-sheet/board/status', { method: 'POST', headers: cab, body: JSON.stringify({ card: t.id, status: 'finished' }) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ }
    hechas.push({ id: t.id, status: r.status, detalle: r.ok ? null : JSON.stringify(j).slice(0, 400) });
    if (!r.ok) return json({ error: 'golfdirecto no dejó finalizar una tarjeta; el torneo no se ha tocado', hechas }, 502, cors);
  }
  let torneo = null;
  if (antes.torneo !== 'finished') {
    const r = await fetch(GD + '/api/v2/consumer/game/' + game + '/status', { method: 'POST', headers: cab, body: JSON.stringify({ status: 'finished' }) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ }
    torneo = { status: r.status, detalle: r.ok ? null : JSON.stringify(j).slice(0, 400) };
  }
  return json({ aplicado: true, por: quien, hechas, torneo, despues: await leer() }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/anadir-ronda/<id> (con clave del comité): añade la ronda 2 a la Final cuya ronda de inscripción
// es <id> y le importa los jugadores de la ronda 1 (pasos 5 y 6 de docs/golfdirecto.md). Cuerpo: {aplicar: false}.
// Ronda 2 (Álvaro, 2026-12-17): mismo día y hora que la 1, procesable (isRfegProcessable), Live Scoring, tarjeta
// online y marcador encendidos, sin inscripción. Llamadas de su web: GET /consumer/tournament/<t>/game/<g>/isolated
// (la ronda nueva que propone), POST /consumer/tournament/<t>/game (la crea), POST /consumer/import/player/previous/
// availability y /consumer/import/player/previous {currentGameId, previousGameId, options}. Sin aplicar no escribe.
// Si la ronda 2 ya existe, no crea otra: solo importa los jugadores si le faltan.
async function anadirRonda(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const cal = await leerDatos(datos + 'calendario.json', 60);
  if (!cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirecto || '').includes('/game/' + game)))
    return json({ error: 'solo para la ronda de inscripción de una Final sin jugar del calendario' }, 404, cors);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const cab = { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const post = async (ruta, body) => { const r = await fetch(GD + '/api/v2' + ruta, { method: 'POST', headers: cab, body: JSON.stringify(body) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ } return { status: r.status, ok: r.ok, json: j }; };
  const act = await gdLeer(s.cookie, '/public/game/' + game + '/active');
  const r1 = act.json && act.json.data;
  if (!r1) return json({ error: 'golfdirecto no da el torneo' }, 502, cors);
  const tid = r1.tournament && (r1.tournament._id || r1.tournament);
  const rondas = r1.__gameRounds || [];
  const clave = o => { const out = {}; const mira = (v, pre) => { if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    for (const [k, x] of Object.entries(v)) { const r = pre ? pre + '.' + k : k;
      if (/rfeg|process|liveScoring|marker|onlineCard|booking\.isEnabled|^booking$|scheduleStartDate|scheduleEndDate|^status$|^name$|^order$|^lap$|privacy/i.test(r) && (x === null || typeof x !== 'object')) out[r] = x;
      else if (x && typeof x === 'object' && !Array.isArray(x) && pre.split('.').length < 2 && /^(liveScoring|booking|privacy|gameConfig)$/.test(k)) mira(x, r); } };
    mira(o, ''); return out; };
  let r2id = (rondas.find(x => x._id !== game && (x.order || 0) > (r1.order || 1)) || {})._id || null;
  let nueva = null, plantilla = null, cambios = null;
  if (!r2id) {
    const iso = await gdLeer(s.cookie, '/consumer/tournament/' + tid + '/game/' + game + '/isolated', cliente);
    plantilla = iso.json && iso.json.data;
    if (!plantilla) return json({ error: 'golfdirecto no dio la ronda nueva', status: iso.status }, 502, cors);
    nueva = JSON.parse(JSON.stringify(plantilla));
    nueva.scheduleStartDate = r1.scheduleStartDate;
    if (r1.scheduleEndDate) nueva.scheduleEndDate = r1.scheduleEndDate;
    nueva.isRfegProcessable = true;
    nueva.liveScoring = { ...(nueva.liveScoring || {}), isEnabled: true, isMarkerEnabled: true };
    if ('onlineCardEnabled' in nueva) nueva.onlineCardEnabled = true;
    if (nueva.liveScoring && 'onlineCardEnabled' in nueva.liveScoring) nueva.liveScoring.onlineCardEnabled = true;
    if (nueva.booking && typeof nueva.booking === 'object') nueva.booking.isEnabled = false;
    cambios = { antes: clave(plantilla), despues: clave(nueva) };
  }
  let ronda2Config = null;
  if (r2id) { const g2 = await gdLeer(s.cookie, '/consumer/game/' + r2id, cliente); ronda2Config = { status: g2.status, ...clave(g2.json && g2.json.data) }; }
  if (!b.aplicar) return json({ simulacion: true, ronda1: { id: game, estado: r1.status, rondas: rondas.length }, ronda2Existente: r2id, ronda2Config, cambios,
    camposPlantilla: plantilla ? Object.keys(plantilla) : null }, 200, { ...cors, 'Cache-Control': 'no-store' });
  let creada = null;
  if (!r2id) {
    // La ronda que propone /isolated trae campos de solo lectura que el alta rechaza («Unknown property name»;
    // su web los quita al validar con sus clases). Se quitan exactamente los que señala golfdirecto y se
    // reintenta: un 400 de validación no crea nada.
    const quitados = [];
    const limpiar = (obj, errs, ruta) => { for (const e of errs || []) { if (!obj || typeof obj !== 'object') continue; const k = e.property, r = ruta + '.' + k;
      if ((e.errors || []).some(x => /Unknown property name/i.test(x))) { delete obj[k]; quitados.push(r.slice(1)); }
      else if (e.children && e.children.length) limpiar(obj[k], e.children, r); } };
    let c = null;
    for (let intento = 0; intento < 5; intento++) {
      c = await post('/consumer/tournament/' + tid + '/game', nueva);
      if (c.ok || c.status !== 400 || !c.json || c.json.code !== 19 || !Array.isArray(c.json.data)) break;
      const antes = quitados.length; limpiar(nueva, c.json.data, '');
      if (quitados.length === antes) break;
    }
    if (!c.ok) return json({ error: 'golfdirecto no creó la ronda 2', status: c.status, quitados, detalle: JSON.stringify(c.json).slice(0, 3000) }, 502, cors);
    r2id = c.json && c.json.data && c.json.data._id;
    creada = { id: r2id, status: c.status, quitados, resumen: clave(c.json && c.json.data) };
  }
  const disp = await post('/consumer/import/player/previous/availability', { currentGameId: r2id, previousGameId: game });
  if (!disp.ok) return json({ error: 'sin disponibilidad para importar', creada, status: disp.status, detalle: JSON.stringify(disp.json).slice(0, 800) }, 502, cors);
  const d = (disp.json && disp.json.data) || {};
  const opciones = {}; ['teeTimes', 'country', 'weekShift', 'dayShift', 'team', 'linkNumber'].forEach(k => { opciones[k] = (d[k] || 0) > 0; });
  const imp = await post('/consumer/import/player/previous', { currentGameId: r2id, previousGameId: game, options: opciones });
  return json({ aplicado: true, por: quien, creada, ronda2: r2id, disponibilidad: d, opciones, importacion: { status: imp.status, datos: imp.ok ? imp.json && imp.json.data : JSON.stringify(imp.json).slice(0, 800) } },
    imp.ok ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/torneo-hcp (con clave del comité). Plan B de Álvaro (2026-12-20) para tener al día el hándicap de
// TODOS los socios: un torneo oculto y no procesable en golfdirecto, solo para eso, con los contactos de la lista
// de la temporada y «actualizar hándicap»; después se relee la lista de contactos (leerHandicaps) para la D1.
// Nunca envía nada a nadie. Pasos, cada uno simula salvo aplicar:true:
//   {paso:'crear', plantilla?:<id>}  clona la configuración de un torneo jugado (por defecto el último del calendario)
//   {paso:'importar', game, tag?}    mete los contactos de la lista (por defecto «Cuartillos <año>»)
//   {paso:'hcp', game}               actualiza hándicaps (RFEG) y relee los contactos
//   {paso:'borrar', game}            borra el torneo (Álvaro, 2026-12-21: aunque esté oculto, a los socios les sale
//                                    en su app de golfdirecto como próximo torneo; hay que quitarlo al acabar)
//   {paso:'todo'}                    crear + importar + hcp + borrar, de una vez (lo normal desde el 2026-12-21)
// importar, hcp y borrar solo aceptan un torneo cuyo nombre empieza por «Hándicaps».
// Calendario de la temporada en preparación (Álvaro, 2026-12-25): borrador de torneos que el comité (David y Álvaro)
// va cerrando antes de publicarlo en calendario.json. Privado hasta publicarse; lo de evitar (festivos, Federación,
// viajes) es público y vive en datos/eventos_<año>.json.
// GET  /comite/calendario?temporada=AAAA
// POST /comite/calendario {accion:'guardar', fila:{id?, temporada, orden, nombre, fecha, fecha2?, campo, alternativas,
//                          tipoTorneo, estado, precio, notas}} | {accion:'borrar', id} | {accion:'sembrar', temporada, filas:[...]}
const CAL_ESTADOS = ['idea', 'pedido', 'confirmado', 'publicado'];
async function calendarioBorrador(request, env, cors) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  if (!env.DB) throw new Fallo(503, 'base de datos no configurada');
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS calendario_borrador (id INTEGER PRIMARY KEY AUTOINCREMENT, temporada INTEGER NOT NULL, orden INTEGER, nombre TEXT, fecha TEXT, fecha2 TEXT, campo TEXT, alternativas TEXT, tipoTorneo INTEGER, estado TEXT, precio TEXT, notas TEXT, actualizado TEXT, por TEXT)').run();
  const nc = { ...cors, 'Cache-Control': 'no-store' };
  const txt = (v, max) => (v == null || String(v).trim() === '' ? null : String(v).trim().slice(0, max));
  const fecha = v => { const t = txt(v, 10); if (t && !/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Fallo(400, 'fecha no válida'); return t; };
  const listar = async temp => (await env.DB.prepare('SELECT * FROM calendario_borrador WHERE temporada = ? ORDER BY fecha IS NULL, fecha, orden, id').bind(temp).all()).results || [];
  if (request.method === 'GET') {
    const temp = Number(new URL(request.url).searchParams.get('temporada')) || new Date().getUTCFullYear() + 1;
    return json({ temporada: temp, filas: await listar(temp) }, 200, nc);
  }
  if (request.method !== 'POST') throw new Fallo(405, 'método no permitido');
  const b = await cuerpo(request, 40000);
  const ahora = new Date().toISOString();
  const limpia = f => {
    const temporada = Number(f.temporada);
    if (!Number.isInteger(temporada) || temporada < 2020 || temporada > 2100) throw new Fallo(400, 'temporada no válida');
    const estado = CAL_ESTADOS.includes(f.estado) ? f.estado : 'idea';
    const tipo = [1, 2, 3, 4].includes(Number(f.tipoTorneo)) ? Number(f.tipoTorneo) : 2; // 4: asamblea u otro acto del club
    return [temporada, Number(f.orden) || null, txt(f.nombre, 40), fecha(f.fecha), fecha(f.fecha2), txt(f.campo, 80), txt(f.alternativas, 200), tipo, estado, txt(f.precio, 60), txt(f.notas, 1000), ahora, quien];
  };
  if (b.accion === 'guardar') {
    const v = limpia(b.fila || {});
    if (b.fila.id) {
      await env.DB.prepare('UPDATE calendario_borrador SET temporada=?, orden=?, nombre=?, fecha=?, fecha2=?, campo=?, alternativas=?, tipoTorneo=?, estado=?, precio=?, notas=?, actualizado=?, por=? WHERE id=?').bind(...v, Number(b.fila.id)).run();
    } else {
      await env.DB.prepare('INSERT INTO calendario_borrador (temporada, orden, nombre, fecha, fecha2, campo, alternativas, tipoTorneo, estado, precio, notas, actualizado, por) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(...v).run();
    }
    return json({ ok: true, filas: await listar(v[0]) }, 200, nc);
  }
  if (b.accion === 'borrar') {
    const r = await env.DB.prepare('SELECT temporada FROM calendario_borrador WHERE id = ?').bind(Number(b.id)).first();
    if (!r) throw new Fallo(404, 'no existe');
    await env.DB.prepare('DELETE FROM calendario_borrador WHERE id = ?').bind(Number(b.id)).run();
    return json({ ok: true, filas: await listar(r.temporada) }, 200, nc);
  }
  if (b.accion === 'sembrar') {
    const temp = Number(b.temporada);
    if ((await listar(temp)).length) throw new Fallo(409, 'esa temporada ya tiene borrador');
    const filas = (Array.isArray(b.filas) ? b.filas : []).slice(0, 30).map(f => limpia({ ...f, temporada: temp }));
    await env.DB.batch(filas.map(v => env.DB.prepare('INSERT INTO calendario_borrador (temporada, orden, nombre, fecha, fecha2, campo, alternativas, tipoTorneo, estado, precio, notas, actualizado, por) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(...v)));
    return json({ ok: true, filas: await listar(temp) }, 200, nc);
  }
  throw new Fallo(400, 'acción no válida');
}

// POST /comite/contactos-socio {numeros:{licencia: nº}, dniDe?: <game>, aplicar?} (con clave del comité). Álvaro,
// 2026-12-25: golfdirecto es la fuente de verdad de los datos de cada socio. Pone el número de socio
// (membershipNumber) en la ficha de contacto de cada licencia y, si se da dniDe, rellena el DNI (idNumber) que
// está vacío con el que dio el socio al inscribirse en ese torneo. Los DNI no salen nunca del Worker: la respuesta
// solo dice si se pone, si ya estaba o si falta. Sin aplicar, simula. Nunca cambia un DNI que ya tenga la ficha.
async function contactosSocio(request, env, cors) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 20000);
  const numeros = b.numeros && typeof b.numeros === 'object' ? b.numeros : {};
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const cab = { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const contactos = [];
  for (let pag = 1; pag <= 10; pag++) {
    const l = await gdLeer(s.cookie, '/consumer/contact?page=' + pag + '&limit=100', cliente);
    const d = l.json && l.json.data;
    if (l.status !== 200 || !d || !Array.isArray(d.docs)) throw new Fallo(502, 'lista de contactos: ' + l.status);
    contactos.push(...d.docs);
    if (contactos.length >= (d.totalDocs || 0) || !d.docs.length) break;
  }
  const dni = {};
  if (b.dniDe) {
    if (!/^[0-9a-f]{24}$/.test(String(b.dniDe))) throw new Fallo(400, 'dniDe no válido');
    const ins = await gdInscritos(env, b.dniDe);
    (ins.jugadores || ins || []).forEach(j => { if (j && j.licencia && j.dni) dni[j.licencia] = String(j.dni).trim().toUpperCase(); });
  }
  const plan = contactos.map(c => {
    const lic = c.federated && c.federated.license;
    const nombre = titulo([c.firstName || (c.federated && c.federated.firstName), c.surname || (c.federated && c.federated.surname)].filter(Boolean).join(' '));
    const nuevoN = lic && numeros[lic] != null ? String(numeros[lic]) : null;
    const actN = c.membershipNumber == null ? null : String(c.membershipNumber);
    const tieneDni = !!(c.idNumber && String(c.idNumber).trim());
    return { id: c._id, licencia: lic || null, nombre, numero: { actual: actN, nuevo: nuevoN, cambia: !!nuevoN && nuevoN !== actN },
      dni: tieneDni ? 'ya tiene' : (lic && dni[lic] ? 'se pone' : 'sin dato'), _dni: !tieneDni && lic ? dni[lic] : null };
  });
  const resumen = { contactos: plan.length, numerosQueCambian: plan.filter(p => p.numero.cambia).length,
    sinNumero: plan.filter(p => !p.numero.nuevo).map(p => p.nombre), dniSePone: plan.filter(p => p.dni === 'se pone').length,
    dniYaTiene: plan.filter(p => p.dni === 'ya tiene').length, dniSinDato: plan.filter(p => p.dni === 'sin dato').length,
    licenciasSinFicha: Object.keys(numeros).filter(l => !plan.some(p => p.licencia === l)) };
  // La lista de contactos no trae idNumber: con verificar, se lee la ficha de cada uno (de 12 en 12, desde «desde»)
  // y se dice solo si tiene DNI, nunca cuál.
  if (b.verificar) {
    const desde = Number(b.desde) || 0, trozo = plan.slice(desde, desde + 12), out = [];
    for (const p of trozo) { const g = await gdLeer(s.cookie, '/consumer/contact/' + p.id, cliente); const d = g.json && g.json.data;
      out.push({ nombre: p.nombre, tieneDni: !!(d && d.idNumber && String(d.idNumber).trim()), coincide: d && p._dni ? String(d.idNumber || '').trim().toUpperCase() === p._dni : null, numero: d ? d.membershipNumber : null }); }
    return json({ verificacion: out, siguiente: desde + 12 < plan.length ? desde + 12 : null }, 200, { ...cors, 'Cache-Control': 'no-store' });
  }
  const publico = plan.map(({ _dni, id, ...r }) => r);
  if (!b.aplicar) return json({ simulacion: true, resumen, plan: publico }, 200, { ...cors, 'Cache-Control': 'no-store' });
  // En tandas (límite de 50 llamadas por petición del plan gratuito): se repite hasta que pendientes sea 0.
  const lote = Math.min(Math.max(Number(b.lote) || 10, 1), 12);
  const todos = plan.filter(p => p.numero.cambia || p.dni === 'se pone');
  const hechos = [], fallos = [];
  // La lista no trae idNumber: se lee cada ficha y se salta la que ya lo tiene. Por tandas desde «desde».
  const desde = Number(b.desde) || 0; let i = desde, escritos = 0, saltados = 0;
  for (; i < todos.length && escritos < lote && (i - desde) < 18; i++) {
    const p = todos[i];
    const g = await gdLeer(s.cookie, '/consumer/contact/' + p.id, cliente);
    const doc = g.json && g.json.data;
    if (!doc) { fallos.push({ nombre: p.nombre, error: 'no se pudo leer la ficha (' + g.status + ')' }); continue; }
    if (!p.numero.cambia && doc.idNumber && String(doc.idNumber).trim()) { saltados++; continue; }
    escritos++;
    if (p.numero.cambia) doc.membershipNumber = p.numero.nuevo;
    if (p.dni === 'se pone' && !(doc.idNumber && String(doc.idNumber).trim())) doc.idNumber = p._dni;
    const quitados = [];
    const limpiar = (obj, errs, ruta) => { for (const e of errs || []) { if (!obj || typeof obj !== 'object') continue; const k = e.property;
      if ((e.errors || []).some(x => /Unknown property name/i.test(x))) { delete obj[k]; quitados.push((ruta + '.' + k).slice(1)); }
      else if (e.children && e.children.length) limpiar(obj[k], e.children, ruta + '.' + k); } };
    let r = null, j = null;
    for (let i = 0; i < 6; i++) {
      r = await fetch(GD + '/api/v2/consumer/contact/' + p.id, { method: 'POST', headers: cab, body: JSON.stringify(doc) });
      j = null; try { j = await r.json(); } catch (e) { /* */ }
      if (r.ok || r.status !== 400 || !j || j.code !== 19 || !Array.isArray(j.data)) break;
      const n0 = quitados.length; limpiar(doc, j.data, ''); if (quitados.length === n0) break;
    }
    const vuelta = j && j.data && typeof j.data === 'object' ? j.data : null;
    if (r.ok) hechos.push({ nombre: p.nombre, numero: p.numero.cambia ? p.numero.nuevo : undefined, dni: p.dni === 'se pone' ? 'puesto' : undefined,
      quitados});
    else fallos.push({ nombre: p.nombre, status: r.status, error: JSON.stringify(j).replace(/\b[0-9XYZ]\d{7}[A-Z]\b/g, '[DNI]').slice(0, 400) });
  }
  return json({ aplicado: true, por: quien, hechos, saltados, fallos, siguiente: i < todos.length ? i : null }, fallos.length ? 207 : 200, { ...cors, 'Cache-Control': 'no-store' });
}

// GET /comite/gd-juegos[?page=n: los 50·n últimos] (con clave del comité, solo lee): los torneos del club en golfdirecto, con id, nombre,
// fecha, campo y el texto de información (donde va el precio). Para encontrar torneos sin enlace en el calendario.
async function gdJuegos(request, env, cors, url) {
  if (!organizador(request, env)) throw new Fallo(401, 'clave no válida');
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const r = await gdLeer(s.cookie, '/consumer/game?limit=' + (50 * page) + '&sort=-scheduleStartDate', cliente);
  const d = r.json && (r.json.data ?? r.json);
  const docs = d && (d.docs || (Array.isArray(d) ? d : null));
  if (!docs) return json({ status: r.status, error: 'respuesta inesperada de golfdirecto' }, 502, cors);
  const txt = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  return json({ page, total: d.totalDocs ?? d.total, juegos: docs.map(g => ({ id: g._id, nombre: g.name, fecha: g.scheduleStartDate,
    campo: g.club && g.club.name, info: txt(g.microsite && g.microsite.information).slice(0, 600) })) }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// GET /comite/gd-meta/<id> (con clave del comité, solo lee): quién y cuándo tocó un torneo de golfdirecto y su estado
// ante la RFEG (Álvaro, 2026-12-20: la ronda 1 de la Final llegó a la Federación). Fechas y campos de configuración y
// procesado; las peticiones a la RFEG que mencionen el torneo.
async function gdMeta(request, env, cors, game) {
  if (!organizador(request, env)) throw new Fallo(401, 'clave no válida');
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const leer = async r => { try { const x = await gdLeer(s.cookie, r, cliente); return { status: x.status, data: x.json && (x.json.data ?? x.json) }; } catch (e) { return { error: String(e.message || e) }; } };
  const g = await leer('/consumer/game/' + game);
  const filtra = (o, n) => { const out = {}; if (!o || typeof o !== 'object' || n > 3) return out;
    for (const [k, v] of Object.entries(o)) { if (Array.isArray(v)) continue;
      if (v && typeof v === 'object') { const sub = filtra(v, n + 1); for (const [k2, v2] of Object.entries(sub)) out[k + '.' + k2] = v2; }
      else if (/(At|Date|By|By_|user|User|rfeg|Rfeg|process|Process|status|privacy|clubMaster|forced|Forced|sent|Sent|name$)/.test(k)) out[k] = v; }
    return out; };
  const [st, disp, lista] = await Promise.all([leer('/consumer/rfeg-action/game/' + game + '/status'), leer('/consumer/rfeg-action/game/' + game + '/availability'),
    leer('/consumer/rfeg-action?limit=50&sort=-createdAt')]);
  const docs = lista.data && (lista.data.docs || (Array.isArray(lista.data) ? lista.data : null));
  const ids = []; JSON.stringify(st.data || {}).replace(/"lastRfegAction":\{[^]*?"_id":"([0-9a-f]{24})"\}/g, (m, id) => { ids.push(id); return m; });
  const acc = st.data && st.data.fullGameOption; const ultima = acc && acc.lastRfegAction && acc.lastRfegAction._id;
  const detalle = ultima ? await leer('/consumer/rfeg-action/' + ultima) : null;
  return json({ game, juego: g.status === 200 ? filtra(g.data, 0) : g, rfegEstado: st, rfegAccion: detalle, rfegDisponibilidad: disp,
    rfegPeticiones: docs ? docs.filter(d => JSON.stringify(d).includes(game)) : lista }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// Registro de auditoría de golfdirecto (Álvaro, 2026-12-20: «que quede un registro claro de cómo estaba configurado el
// torneo», por si hay una reclamación). POST /comite/auditoria/<id> {nota}: guarda en D1 (tabla auditoria_gd, privada,
// solo con clave del comité) la foto cruda de la configuración del torneo y de su estado ante la RFEG, con fecha, quién
// y una nota. GET /comite/auditoria lista las fotos (sin el contenido); GET /comite/auditoria/<id> las de ese torneo, enteras.
async function auditoria(request, env, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  if (!env.DB) throw new Fallo(503, 'base de datos no configurada');
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS auditoria_gd (id INTEGER PRIMARY KEY AUTOINCREMENT, game TEXT NOT NULL, tomada TEXT NOT NULL, por TEXT NOT NULL, nota TEXT, contenido TEXT NOT NULL)').run();
  const nc = { ...cors, 'Cache-Control': 'no-store' };
  if (request.method === 'GET') {
    if (!game) { const l = await env.DB.prepare('SELECT id, game, tomada, por, nota, length(contenido) bytes FROM auditoria_gd ORDER BY id').all(); return json({ fotos: l.results }, 200, nc); }
    const l = await env.DB.prepare('SELECT * FROM auditoria_gd WHERE game = ? ORDER BY id').bind(game).all();
    return json({ fotos: (l.results || []).map(f => ({ ...f, contenido: JSON.parse(f.contenido) })) }, 200, nc);
  }
  if (request.method !== 'POST' || !game) throw new Fallo(405, 'método no permitido');
  const b = await cuerpo(request, 4000);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const leer = async r => { try { const x = await gdLeer(s.cookie, r, cliente); return { ruta: r, status: x.status, data: x.json }; } catch (e) { return { ruta: r, error: String(e.message || e) }; } };
  const partes = await Promise.all(['/consumer/game/' + game, '/public/game/' + game + '/active', '/consumer/rfeg-action/game/' + game + '/status',
    '/consumer/rfeg-action/game/' + game + '/availability'].map(leer));
  const tomada = new Date().toISOString();
  const contenido = JSON.stringify({ game, tomada, fuente: 'golfdirecto, cuenta del club (lectura)', partes });
  const r = await env.DB.prepare('INSERT INTO auditoria_gd (game, tomada, por, nota, contenido) VALUES (?, ?, ?, ?, ?)')
    .bind(game, tomada, quien, b.nota ? String(b.nota).slice(0, 2000) : null, contenido).run();
  return json({ guardada: true, id: r.meta && r.meta.last_row_id, game, tomada, bytes: contenido.length, estados: partes.map(p => [p.ruta, p.status || p.error]) }, 200, nc);
}

// POST /comite/soporte-gd {mensaje, aplicar?} (con clave del comité): la consulta de «Ayuda y soporte › General» de
// golfdirecto (POST /consumer/client/support-you {clientName, userName, userEmail, message}), con la cuenta del club. Como
// su web: contestan al email de notificaciones del club o, si no tiene, al de la cuenta. Solo con el OK de Álvaro para
// ese envío (CLAUDE.md). Sin aplicar, dice qué enviaría (el email, enmascarado).
async function soporteGd(request, env, cors) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 20000);
  const mensaje = String(b.mensaje || '').trim();
  if (mensaje.length < 20) throw new Fallo(400, 'falta el mensaje');
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const c = await gdLeer(s.cookie, '/user/client?limit=5');
  const club = (c.json && c.json.data && c.json.data.docs || [])[0];
  if (!club) throw new Fallo(502, 'sin club en golfdirecto');
  const act = await gdLeer(s.cookie, '/public/user/active');
  const u = (act.json && act.json.data && (act.json.data.user || act.json.data)) || {};
  const nombre = u._fullName || [u.firstName || u.name, u.surname || u.lastName].filter(Boolean).join(' ') || null;
  const notify = club.config && club.config.notifyEmail;
  const email = notify || u.email || null;
  const tapa = e => e ? e.replace(/^(.).*(@.*)$/, '$1***$2') : null;
  const carga = { clientName: club.name, userName: nombre, userEmail: email, message: mensaje };
  if (!b.aplicar || !email || !nombre) return json({ simulacion: true, clientName: club.name, userName: nombre, respondenA: tapa(email),
    origenEmail: notify ? 'email de notificaciones del club' : 'email de la cuenta', caracteres: mensaje.length,
    camposUsuario: Object.keys(u) }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const r = await fetch(GD + '/api/v2/consumer/client/support-you', { method: 'POST',
    headers: { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, client: club._id }, body: JSON.stringify(carga) });
  let j = null; try { j = await r.json(); } catch (e) { /* */ }
  return json({ enviado: r.ok, status: r.status, por: quien, respondenA: tapa(email), respuesta: JSON.stringify(j).slice(0, 300) }, r.ok ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/renombrar-jugador {de, a, aplicar?} (con clave del comité): cambia el nombre de un socio en las tablas
// de D1 que lo guardan tal cual (inscripciones CSC, convocatorias, entregas de premios), cuando se cambia en los datos
// del repo (Álvaro, 2026-12-20: «GLEZ JUAN JOSÉ» → «Juanjo Gonzalez Salvador»). Sin aplicar, cuenta lo que cambiaría.
async function renombrarJugador(request, env, cors) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const de = String(b.de || '').trim(), a = String(b.a || '').trim();
  if (!de || !a || de === a || a.length > 80) throw new Fallo(400, 'nombres no válidos');
  const like = '%' + JSON.stringify(de).slice(1, -1) + '%';
  const [i, c, p] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) n FROM inscripciones WHERE jugador = ?').bind(de),
    env.DB.prepare('SELECT COUNT(*) n FROM convocatorias WHERE parejas LIKE ?').bind(like),
    env.DB.prepare('SELECT COUNT(*) n FROM premios_entregas WHERE jugador = ?').bind(de)]);
  const cuenta = { inscripciones: i.results[0].n, convocatorias: c.results[0].n, premios: p.results[0].n };
  if (!b.aplicar) return json({ simulacion: true, de, a, cuenta }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const ja = JSON.stringify(a).slice(1, -1), jd = JSON.stringify(de).slice(1, -1);
  await env.DB.batch([
    env.DB.prepare('UPDATE inscripciones SET jugador = ? WHERE jugador = ?').bind(a, de),
    env.DB.prepare('UPDATE convocatorias SET parejas = REPLACE(parejas, ?, ?) WHERE parejas LIKE ?').bind(jd, ja, like),
    env.DB.prepare('UPDATE premios_entregas SET jugador = ? WHERE jugador = ?').bind(a, de)]);
  return json({ aplicado: true, por: quien, de, a, cuenta }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/handicaps/borrar {fecha, licencias, aplicar?} (con clave del comité): quita de handicap_socios las filas
// de esa fecha de esas licencias, solo de fuente golfdirecto. Sin aplicar, dice cuáles quitaría.
async function borrarHandicaps(request, env, cors) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 20000);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.fecha || ''))) throw new Fallo(400, 'fecha no válida');
  const lic = (Array.isArray(b.licencias) ? b.licencias : []).map(String).filter(x => /^[A-Za-z0-9]{6,16}$/.test(x));
  if (!lic.length || lic.length > 100) throw new Fallo(400, 'licencias no válidas');
  const q = lic.map(() => '?').join(',');
  const filas = await env.DB.prepare(`SELECT licencia, fecha, hcp, variacion FROM handicap_socios WHERE fuente = 'golfdirecto' AND fecha = ? AND licencia IN (${q})`).bind(b.fecha, ...lic).all();
  if (!b.aplicar) return json({ simulacion: true, filas: filas.results }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const r = await env.DB.prepare(`DELETE FROM handicap_socios WHERE fuente = 'golfdirecto' AND fecha = ? AND licencia IN (${q})`).bind(b.fecha, ...lic).run();
  return json({ aplicado: true, por: quien, borradas: r.meta && r.meta.changes, filas: filas.results }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

const NOMBRE_HCP = 'Hándicaps socios (interno, no se juega)';
async function torneoHcp(request, env, datos, cors, ctx) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const cab = { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const post = async (ruta, body, q) => { const r = await fetch(GD + '/api/v2/consumer' + ruta + (q || ''), { method: 'POST', headers: cab, body: JSON.stringify(body) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ } return { status: r.status, ok: r.ok, json: j }; };
  const nc = { 'Cache-Control': 'no-store' };
  const esNuestro = async game => { if (!/^[0-9a-f]{24}$/.test(String(game || ''))) throw new Fallo(400, 'falta game');
    const g = await gdLeer(s.cookie, '/consumer/game/' + game, cliente); const d = g.json && g.json.data;
    const nombre = d && ((d.tournament && d.tournament.name) || d.name);
    if (!d || !/^Hándicaps/.test(String(nombre || ''))) throw new Fallo(400, 'ese torneo no es el de hándicaps: ' + nombre);
    return d; };
  const plano = o => { const out = {}; const mira = (v, pre, n) => { if (!v || typeof v !== 'object' || Array.isArray(v) || n > 2) return;
    for (const [k, x] of Object.entries(v)) { const r = pre ? pre + '.' + k : k;
      if (x === null || typeof x !== 'object') { if (/name|date|status|rfeg|process|booking|liveScoring|privacy|visib|public|hidden|onlineCard|profile|gameMode|isEnabled/i.test(r)) out[r] = x; }
      else if (!Array.isArray(x)) mira(x, r, n + 1); } }; mira(o, '', 0); return out; };

  if (b.paso === 'crear') {
    const cal = await leerDatos(datos + 'calendario.json', 60);
    const gid = u => (String(u || '').match(/game\/([0-9a-f]{24})/) || [])[1];
    const ult = cal.filter(t => t.jugado && t.tipoTorneo !== 1 && !t.dobleVuelta && gid(t.urlGolfDirecto)).sort((x, y) => (x.fecha < y.fecha ? -1 : 1)).pop();
    const plantillaId = b.plantilla || gid(ult && ult.urlGolfDirecto);
    const g = await gdLeer(s.cookie, '/consumer/game/' + plantillaId, cliente);
    const orig = g.json && g.json.data;
    if (!orig) return json({ error: 'golfdirecto no dio la plantilla', status: g.status }, 502, cors);
    const nuevo = JSON.parse(JSON.stringify(orig));
    const fuera = ['_id', 'id', 'createdAt', 'updatedAt', '__v', 'status', 'players', 'groups', 'cards', 'results', 'ads'];
    fuera.forEach(k => delete nuevo[k]);
    if (nuevo.tournament && typeof nuevo.tournament === 'object') { ['_id', 'id', 'createdAt', 'updatedAt', '__v', 'games'].forEach(k => delete nuevo.tournament[k]); nuevo.tournament.name = NOMBRE_HCP; }
    if ('name' in nuevo) nuevo.name = NOMBRE_HCP;
    const hoy = new Date(); hoy.setUTCDate(hoy.getUTCDate() + 14); hoy.setUTCHours(9, 0, 0, 0);
    nuevo.scheduleStartDate = hoy.toISOString(); if ('scheduleEndDate' in nuevo) nuevo.scheduleEndDate = hoy.toISOString();
    nuevo.isRfegProcessable = false;
    if (nuevo.liveScoring && typeof nuevo.liveScoring === 'object') nuevo.liveScoring.isEnabled = false;
    if ('onlineCardEnabled' in nuevo) nuevo.onlineCardEnabled = false;
    if (nuevo.booking && typeof nuevo.booking === 'object') nuevo.booking.isEnabled = false;
    // Oculto: todo lo que diga público/visible a false; «visibility» a HIDDEN.
    const ocultar = (o, n) => { if (!o || typeof o !== 'object' || n > 3) return; for (const [k, x] of Object.entries(o)) {
      if (typeof x === 'boolean' && /^(is)?(public|visible|showInCalendar|isPublished|published)/i.test(k)) o[k] = false;
      else if (/visibility$/i.test(k) && typeof x === 'string') o[k] = 'HIDDEN';
      else if (x && typeof x === 'object' && !Array.isArray(x)) ocultar(x, n + 1); } };
    ocultar(nuevo, 0);
    // «hidden»: según su web, solo lo ve el organizador en su calendario. Sin tarjetas en línea ni equipos.
    if (nuevo.privacy && typeof nuevo.privacy === 'object') nuevo.privacy.privacy = 'hidden';
    if (nuevo.liveScoring && typeof nuevo.liveScoring === 'object') { nuevo.liveScoring.onlineCardEnabled = false; nuevo.liveScoring.onlineCardAvailableInApp = false; nuevo.liveScoring.isMarkerEnabled = false; }
    const sinIds = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(sinIds); return; } delete o._id; Object.values(o).forEach(sinIds); };
    sinIds(nuevo.booking); sinIds(nuevo.categories);
    nuevo.teams = [];
    if (!b.aplicar) return json({ simulacion: true, plantilla: plantillaId, antes: plano(orig), despues: plano(nuevo), claves: Object.keys(nuevo) }, 200, { ...cors, ...nc });
    const quitados = [];
    const limpiar = (obj, errs, ruta) => { for (const e of errs || []) { if (!obj || typeof obj !== 'object') continue; const k = e.property, r = ruta + '.' + k;
      if ((e.errors || []).some(x => /Unknown property name/i.test(x))) { delete obj[k]; quitados.push(r.slice(1)); }
      else if (e.children && e.children.length) limpiar(obj[k], e.children, r); } };
    let c = null;
    for (let i = 0; i < 6; i++) {
      c = await post('/game', nuevo);
      if (c.ok || c.status !== 400 || !c.json || c.json.code !== 19 || !Array.isArray(c.json.data)) break;
      const n0 = quitados.length; limpiar(nuevo, c.json.data, ''); if (quitados.length === n0) break;
    }
    if (!c.ok) return json({ error: 'golfdirecto no creó el torneo', status: c.status, quitados, detalle: JSON.stringify(c.json).slice(0, 3000) }, 502, cors);
    const d = c.json.data || {};
    return json({ aplicado: true, por: quien, game: d._id, quitados, resumen: plano(d) }, 200, { ...cors, ...nc });
  }

  if (b.paso === 'importar') {
    await esNuestro(b.game);
    const tg = await gdLeer(s.cookie, '/consumer/tag', cliente);
    const tags = ((tg.json && tg.json.data && (tg.json.data.docs || tg.json.data)) || []).map(t => ({ id: t._id, nombre: t.name, tipo: t.type }));
    const quiero = b.tag || ('Cuartillos ' + new Date().getUTCFullYear());
    const tag = tags.find(t => t.id === b.tag) || tags.find(t => String(t.nombre).trim() === quiero);
    if (!tag) return json({ error: 'no encuentro la lista ' + quiero, tags }, 404, cors);
    const r = await post('/player/import/contact', { gameId: b.game, tagIds: [tag.id] }, b.aplicar ? '?commit=true' : '');
    return json({ simulacion: !b.aplicar, tag, status: r.status, datos: r.ok ? r.json && r.json.data : JSON.stringify(r.json).slice(0, 800) }, r.ok ? 200 : 502, { ...cors, ...nc });
  }

  if (b.paso === 'hcp') {
    await esNuestro(b.game);
    const leer = async () => { const pl = await gdLeer(s.cookie, '/consumer/player?game=' + b.game, cliente);
      const lista = (pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || [];
      const out = {}; lista.forEach(p => { out[p._id] = { nombre: titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim()), hcp: p.hcpExact ?? null }; }); return out; };
    const antes = await leer();
    if (!b.aplicar) return json({ simulacion: true, jugadores: Object.keys(antes).length }, 200, { ...cors, ...nc });
    const r = await fetch(GD + '/api/v2/consumer/rfeg/hcp-update?game=' + b.game, { headers: { ...GD_CAB, Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) } });
    let j = null; try { j = await r.json(); } catch (e) { /* */ }
    if (!r.ok) return json({ error: 'golfdirecto (rfeg): ' + r.status, detalle: JSON.stringify(j).slice(0, 400) }, 502, cors);
    const d = (j && j.data) || {};
    const despues = await leer();
    const cambios = Object.keys(despues).filter(id => antes[id] && antes[id].hcp !== despues[id].hcp)
      .map(id => ({ nombre: despues[id].nombre, antes: antes[id].hcp, despues: despues[id].hcp }));
    const sinActualizar = ['notUpdatedPlayers', 'notFoundPlayers', 'invalidHcpPlayers', 'inactivePlayers'].reduce((o, k) => { o[k] = (d[k] || []).length; return o; }, {});
    let lectura = null; try { lectura = await leerHandicaps(env); } catch (e) { lectura = { error: String(e.message || e) }; }
    return json({ aplicado: true, por: quien, jugadores: Object.keys(despues).length, cambios, sinActualizar, lectura }, 200, { ...cors, ...nc });
  }
  if (b.paso === 'borrar') {
    const g = await esNuestro(b.game);
    if (!b.aplicar) return json({ simulacion: true, game: b.game, nombre: (g.tournament && g.tournament.name) || g.name }, 200, { ...cors, ...nc });
    const r = await fetch(GD + '/api/v2/consumer/game/' + b.game, { method: 'DELETE', headers: cab });
    let j = null; try { j = await r.json(); } catch (e) { /* */ }
    return json({ aplicado: r.ok, borrado: b.game, status: r.status, respuesta: JSON.stringify(j).slice(0, 300) }, r.ok ? 200 : 502, { ...cors, ...nc });
  }

  if (b.paso === 'todo') {
    const llamar = async body => { const rq = new Request(request.url, { method: 'POST', headers: request.headers, body: JSON.stringify(body) });
      const resp = await torneoHcp(rq, env, datos, cors, ctx); return resp.json(); };
    if (!b.aplicar) return json({ simulacion: true, crear: await llamar({ paso: 'crear' }) }, 200, { ...cors, ...nc });
    const out = { crear: await llamar({ paso: 'crear', aplicar: true }) };
    const game = out.crear && out.crear.game;
    if (!game) return json({ error: 'no se creó el torneo', ...out }, 502, { ...cors, ...nc });
    try {
      out.importar = await llamar({ paso: 'importar', game, aplicar: true });
      out.hcp = await llamar({ paso: 'hcp', game, aplicar: true });
    } finally {
      out.borrar = await llamar({ paso: 'borrar', game, aplicar: true });
    }
    return json({ aplicado: true, por: quien, game, lectura: out.hcp && out.hcp.lectura, cambios: out.hcp && out.hcp.cambios,
      importados: out.importar && out.importar.datos, borrado: out.borrar && out.borrar.aplicado }, 200, { ...cors, ...nc });
  }
  throw new Fallo(400, 'paso no válido (crear, importar, hcp, borrar o todo)');
}

// POST /comite/actualizar-hcp/<id> (con clave del comité): «actualizar hándicap» de golfdirecto en la ronda 2 de
// la Final (Álvaro, 2026-12-18: antes de enviar las tarjetas). Solo acepta el torneo de urlGolfDirectoFinalR2 de una
// Final sin jugar; nunca la ronda de inscripción, cuyo hándicap sostiene el neto ficticio de la ventaja. Cada ronda
// tiene sus propios jugadores, así que no toca la 1. Sin aplicar:true devuelve los hándicaps actuales. Llamada de su
// web: POST /api/v2/consumer/player-lookup/hcp-update?game=<id> {day, weekShift, dayShift, offset, limit}, primero
// con limit 0 (el total) y luego por páginas de 3. Se comparan los hándicaps antes y después.
async function actualizarHcp(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const [cal, jugs] = await Promise.all([leerDatos(datos + 'calendario.json', 60), leerDatos(datos + 'jugadores.json', 60)]);
  const t = cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirectoFinalR2 || '').includes('/game/' + game));
  if (!t || String(t.urlGolfDirecto || '').includes('/game/' + game))
    return json({ error: 'solo para la ronda 2 de una Final sin jugar del calendario' }, 404, cors);
  const socios = jugs.filter(j => j.temporada === t.temporada);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const leer = async () => { const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
    const lista = (pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || [];
    const out = {}; lista.forEach(p => { const gd = ((p.firstName || '') + ' ' + (p.surname || '')).trim();
      out[p._id] = { nombre: casar(gd, socios) || titulo(gd), hcpExacto: p.hcpExact ?? null, hcpJuego: p.hcpGame ?? null }; }); return out; };
  const antes = await leer();
  if (!Object.keys(antes).length) return json({ error: 'sin jugadores en la ronda 2' }, 502, cors);
  if (!b.aplicar) return json({ simulacion: true, jugadores: Object.values(antes).sort((x, y) => x.nombre.localeCompare(y.nombre)) }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const cab = { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const filtro = { day: null, weekShift: null, dayShift: null };
  const pedir = async (offset, limit) => { const r = await fetch(GD + '/api/v2/consumer/player-lookup/hcp-update?game=' + game, { method: 'POST', headers: cab, body: JSON.stringify({ ...filtro, offset, limit }) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ } if (!r.ok) throw new Fallo(502, 'golfdirecto: ' + r.status + ' ' + JSON.stringify(j).slice(0, 300)); return (j && j.data) || {}; };
  const resumen = { noActualizados: 0, noEncontrados: 0, hcpNoValido: 0, inactivos: 0, invitados: 0 };
  // Su web usa la consulta paginada solo si el club la tiene (si no, golfdirecto responde «Access denied», código
  // 24, sin tocar nada); entonces el botón llama a GET /consumer/rfeg/hcp-update?game=<id>, que consulta la RFEG.
  let d, total = 0, off = 0, vueltas = 0, via = 'player-lookup';
  try { d = await pedir(0, 0); total = d.total || 0; }
  catch (e) {
    if (!/Access denied/.test(e.message)) throw e;
    via = 'rfeg';
    const r = await fetch(GD + '/api/v2/consumer/rfeg/hcp-update?game=' + game, { headers: { ...GD_CAB, Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) } });
    let j = null; try { j = await r.json(); } catch (e2) { /* */ }
    if (!r.ok) return json({ error: 'golfdirecto (rfeg): ' + r.status, detalle: JSON.stringify(j).slice(0, 400) }, 502, cors);
    d = (j && j.data) || {};
    resumen.noActualizados += (d.notUpdatedPlayers || []).length; resumen.noEncontrados += (d.notFoundPlayers || []).length;
    resumen.hcpNoValido += (d.invalidHcpPlayers || []).length; resumen.inactivos += (d.inactivePlayers || []).length; resumen.invitados += (d.guestPlayers || []).length;
  }
  while (via === 'player-lookup' && off < total && vueltas++ < 30) {
    d = await pedir(off, 3);
    resumen.noActualizados += (d.notUpdatedPlayers || []).length; resumen.noEncontrados += (d.notFoundPlayers || []).length;
    resumen.hcpNoValido += (d.invalidHcpPlayers || []).length; resumen.inactivos += (d.inactivePlayers || []).length; resumen.invitados += (d.guestPlayers || []).length;
    total = d.total ?? total; if (!(d.nextOffset > off)) break; off = d.nextOffset;
  }
  const despues = await leer();
  const cambios = Object.keys(despues).filter(id => antes[id] && (antes[id].hcpExacto !== despues[id].hcpExacto || antes[id].hcpJuego !== despues[id].hcpJuego))
    .map(id => ({ nombre: despues[id].nombre, exacto: [antes[id].hcpExacto, despues[id].hcpExacto], juego: [antes[id].hcpJuego, despues[id].hcpJuego] }))
    .sort((x, y) => x.nombre.localeCompare(y.nombre));
  return json({ aplicado: true, por: quien, via, total, resumen, cambios }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/cambiar-equipo/<id> (con clave del comité): cambia el equipo de golfdirecto de unos jugadores de un
// torneo sin jugar del calendario (Álvaro, 2026-12-18: Lucas Arcos, invitado, a «SIN EQUIPO» en la Final). Cuerpo:
// {cambios: [{jugador: "nombre como en la app", equipo: "nombre del equipo en golfdirecto"}], aplicar: false}. Sin
// aplicar enseña el equipo actual y el nuevo; se niega si un nombre o un equipo no casa. Llamada de su web:
// POST /api/v2/consumer/player/team/change?game=<id> {playerIds, teamId}.
async function cambiarEquipo(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 20000);
  const cambios = Array.isArray(b.cambios) ? b.cambios : [];
  if (!cambios.length) throw new Fallo(400, 'faltan cambios');
  const [cal, jugs] = await Promise.all([leerDatos(datos + 'calendario.json', 60), leerDatos(datos + 'jugadores.json', 60)]);
  const enUrl = u => String(u || '').includes('/game/' + game);
  const t = cal.find(x => !x.jugado && (enUrl(x.urlGolfDirecto) || enUrl(x.urlGolfDirectoR1) || enUrl(x.urlGolfDirectoR2) || enUrl(x.urlGolfDirectoFinalR2)));
  if (!t) return json({ error: 'torneo sin jugar no publicado en el calendario del club' }, 404, cors);
  const socios = jugs.filter(j => j.temporada === t.temporada);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const act = await gdLeer(s.cookie, '/public/game/' + game + '/active');
  const equipos = (act.json && act.json.data && act.json.data.teams) || [];
  const leer = async () => { const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
    return ((pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || []).map(p => ({ id: p._id,
      nombre: casar(((p.firstName || '') + ' ' + (p.surname || '')).trim(), socios) || titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim()),
      equipo: (p.team && (p.team.name || p.team)) || null })); };
  const antes = await leer(), errores = [], plan = [];
  for (const c of cambios) {
    const p = antes.filter(x => palabras(x.nombre).join(' ') === palabras(c.jugador).join(' '));
    const e = equipos.filter(x => palabras(x.name).join(' ') === palabras(c.equipo).join(' '));
    if (p.length !== 1) errores.push('jugador no encontrado: ' + c.jugador);
    if (e.length !== 1) errores.push('equipo no encontrado: ' + c.equipo + ' (hay: ' + equipos.map(x => x.name).join(', ') + ')');
    if (p.length === 1 && e.length === 1) plan.push({ jugador: p[0].nombre, id: p[0].id, de: p[0].equipo, a: e[0].name, teamId: e[0]._id });
  }
  if (!b.aplicar || errores.length) return json({ simulacion: !b.aplicar, errores, plan: plan.map(({ id, teamId, ...r }) => r) }, errores.length ? 400 : 200, { ...cors, 'Cache-Control': 'no-store' });
  const hechos = [];
  for (const x of plan) {
    const r = await fetch(GD + '/api/v2/consumer/player/team/change?game=' + game, { method: 'POST',
      headers: { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) },
      body: JSON.stringify({ playerIds: [x.id], teamId: x.teamId }) });
    let j = null; try { j = await r.json(); } catch (e) { /* */ }
    hechos.push({ jugador: x.jugador, status: r.status, detalle: r.ok ? null : JSON.stringify(j).slice(0, 300) });
  }
  const despues = await leer();
  return json({ aplicado: true, por: quien, hechos, ahora: plan.map(x => ({ jugador: x.jugador, equipo: (despues.find(d => d.id === x.id) || {}).equipo })) },
    200, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/enviar-tarjetas/<id> (con clave del comité): «Enviar tarjetas» (Horarios → Live Scoring) de la ronda 2
// de la Final: manda a cada jugador por correo el enlace de su tarjeta digital (Álvaro, 2026-12-18: a las 16:00 del
// día antes). Solo acepta el torneo de urlGolfDirectoFinalR2 de una Final sin jugar, nunca la ronda de inscripción.
// Se niega si ya se enviaron (lastEmailCardsAt) salvo con reenviar:true, o si el Live Scoring está apagado. Sin
// aplicar:true devuelve el estado. Llamada de su web: GET /api/v2/consumer/game/<id>/online-card/send-by-email.
async function enviarTarjetas(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const cal = await leerDatos(datos + 'calendario.json', 60);
  const t = cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirectoFinalR2 || '').includes('/game/' + game));
  if (!t || String(t.urlGolfDirecto || '').includes('/game/' + game))
    return json({ error: 'solo para la ronda 2 de una Final sin jugar del calendario' }, 404, cors);
  const estado = async () => { const g = await gdLeer('', '/public/game/' + game + '/active'); const d = (g.json && g.json.data) || {};
    return { ronda: d.name, estado: d.status, partidas: d.__cardsCount, liveScoring: d.liveScoring || null, correosEnviados: d.emailCardsCount ?? null, ultimoEnvio: d.lastEmailCardsAt || null }; };
  const antes = await estado();
  if (!b.aplicar) {
    // Marcas que impiden el envío a un jugador (baja de comunicaciones, rebote, bloqueo…): solo el nombre del
    // campo y su valor si es sí/no o una fecha; nunca correos ni teléfonos (2026-12-18: Nacho González sin tarjeta).
    let marcas = null;
    try { const s0 = await gdSesion(env); const c0 = await gdCliente(s0.cookie), cli0 = c0.clubes[0] && c0.clubes[0].id;
      const pl = await gdLeer(s0.cookie, '/consumer/player?game=' + game, cli0);
      const lista = (pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || [];
      const RX = /unsub|bounc|blacklist|optout|opt_out|block|notif|mailing|spam|invalidEmail|emailValid|emailStatus|canReceive|disabled|inactive/i;
      const busca = (o, r, d, out) => { if (!o || typeof o !== 'object' || d > 3) return out; for (const [k, v] of Object.entries(o)) { const rr = r ? r + '.' + k : k;
        if (RX.test(k) && (typeof v === 'boolean' || v === null || (typeof v === 'string' && /^\d{4}-\d\d-\d\d/.test(v)))) out[rr] = v;
        else if (v && typeof v === 'object' && !Array.isArray(v)) busca(v, rr, d + 1, out); } return out; };
      marcas = {}; lista.forEach(p => { marcas[titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim())] = busca(p, '', 0, {}); });
      marcas.__conUsuarioGolfdirecto = lista.filter(p => p.user).map(p => titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim()));
    } catch (e) { marcas = 'no se pudo leer: ' + e.message; }
    return json({ simulacion: true, ...antes, marcas }, 200, { ...cors, 'Cache-Control': 'no-store' });
  }
  if (!antes.liveScoring || !antes.liveScoring.isEnabled) return json({ error: 'la ronda tiene el Live Scoring apagado', ...antes }, 409, cors);
  if (antes.ultimoEnvio && !b.reenviar && !(Array.isArray(b.jugadores) && b.jugadores.length)) return json({ error: 'ya se enviaron; para volver a enviar, reenviar:true', ...antes }, 409, cors);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  // jugadores: [nombres] → solo a esos (su web: POST con los ids de los seleccionados). Si no, a todos (GET).
  let r;
  if (Array.isArray(b.jugadores) && b.jugadores.length) {
    const cal2 = await leerDatos(datos + 'jugadores.json', 60); const socios = cal2.filter(j => j.temporada === t.temporada);
    const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
    const lista = (pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || [];
    const ids = b.jugadores.map(n => lista.find(p => palabras(casar(((p.firstName || '') + ' ' + (p.surname || '')).trim(), socios) || titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim())).join(' ') === palabras(n).join(' ')));
    if (ids.some(x => !x)) return json({ error: 'jugador no encontrado: ' + b.jugadores.filter((n, i) => !ids[i]).join(', ') }, 400, cors);
    const rr = await fetch(GD + '/api/v2/consumer/game/' + game + '/online-card/send-by-email', { method: 'POST',
      headers: { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) }, body: JSON.stringify(ids.map(p => p._id)) });
    let jj = null; try { jj = await rr.json(); } catch (e) { /* */ } r = { status: rr.status, json: jj };
  } else r = await gdLeer(s.cookie, '/consumer/game/' + game + '/online-card/send-by-email', cliente);
  const despues = await estado();
  const dd = (r.json && r.json.data) || {};
  // Solo recuentos: la respuesta trae la ficha de cada jugador (licencia, foto…), que no hace falta.
  const cuenta = Object.fromEntries(Object.entries(dd).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length]));
  // A quién no le llegó (golfdirecto no tiene su correo): solo el nombre. La lista de jugadores no trae correos.
  const sinEnviar = (dd.undonePlayers || []).map(p => titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim()));
  // Por qué no se envió: los campos del jugador no enviado que no son datos personales (sí/no, números, estados).
  const fuera = /mail|phone|tel|dni|address|birth|photo|license|licencia|firstName|surname|name/i;
  const motivo = (dd.undonePlayers || []).map(p => { const o = {}; const mira = (v, r, d) => { if (!v || typeof v !== 'object' || d > 2) return;
    for (const [k, x] of Object.entries(v)) { const rr = r ? r + '.' + k : k; if (fuera.test(k)) continue;
      if (x === null || typeof x === 'boolean' || typeof x === 'number' || (typeof x === 'string' && x.length < 40 && !x.includes('@'))) o[rr] = x;
      else if (typeof x === 'object' && !Array.isArray(x)) mira(x, rr, d + 1); } }; mira(p, '', 0); return o; });
  const otrasClaves = Object.keys(dd).filter(k => !Array.isArray(dd[k]));
  return json({ aplicado: r.status < 300, por: quien, status: r.status, recuentos: cuenta, sinEnviar, motivo, otrasClaves, error: r.status < 300 ? null : JSON.stringify(r.json).slice(0, 400), antes, despues },
    r.status < 300 ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/quitar-jugador/<id> (con clave del comité): quita a un jugador de la ronda 2 de la Final, por una baja
// de última hora (Álvaro, 2026-12-18: Ruslan Kochman, lesionado). Cuerpo: {jugador: "nombre como en la app",
// aplicar: false}. Solo la ronda 2: en la 1 está su inscripción y borrarlo podría cancelarla y avisarle por correo.
// Sin aplicar enseña al jugador y su partida. Llamada de su web («Eliminar» en Jugadores):
// DELETE /api/v2/consumer/player?game=<id> con [ids]. Su hueco en la partida queda libre; no se recoloca a nadie.
async function quitarJugador(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const [cal, jugs] = await Promise.all([leerDatos(datos + 'calendario.json', 60), leerDatos(datos + 'jugadores.json', 60)]);
  const t = cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirectoFinalR2 || '').includes('/game/' + game));
  if (!t || String(t.urlGolfDirecto || '').includes('/game/' + game))
    return json({ error: 'solo para la ronda 2 de una Final sin jugar del calendario' }, 404, cors);
  const socios = jugs.filter(j => j.temporada === t.temporada);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const estado = async () => {
    const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
    const lista = ((pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || []).map(p => ({ id: p._id,
      nombre: casar(((p.firstName || '') + ' ' + (p.surname || '')).trim(), socios) || titulo(((p.firstName || '') + ' ' + (p.surname || '')).trim()) }));
    const nom = {}; lista.forEach(p => { nom[p.id] = p.nombre; });
    const c = await gdLeer(s.cookie, '/consumer/card?game=' + game, cliente);
    const cards = ((c.json && c.json.data && (Array.isArray(c.json.data) ? c.json.data : c.json.data.docs)) || [])
      .map(x => ({ hora: hora(x.teeTime), jugadores: (x.players || []).map(p => nom[typeof p === 'string' ? p : p._id] || '?') }))
      .sort((x, y) => (x.hora || '').localeCompare(y.hora || ''));
    return { lista, cards };
  };
  const antes = await estado();
  const p = antes.lista.filter(x => palabras(x.nombre).join(' ') === palabras(b.jugador || '').join(' '));
  if (p.length !== 1) return json({ error: 'jugador no encontrado en la ronda 2: ' + b.jugador }, 400, cors);
  const suPartida = antes.cards.find(c => c.jugadores.includes(p[0].nombre)) || null;
  if (!b.aplicar) return json({ simulacion: true, jugador: p[0].nombre, jugadores: antes.lista.length, suPartida }, 200, { ...cors, 'Cache-Control': 'no-store' });
  const r = await fetch(GD + '/api/v2/consumer/player?game=' + game, { method: 'DELETE',
    headers: { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) }, body: JSON.stringify([p[0].id]) });
  let j = null; try { j = await r.json(); } catch (e) { /* */ }
  const despues = await estado();
  return json({ aplicado: r.ok, por: quien, status: r.status, detalle: r.ok ? null : JSON.stringify(j).slice(0, 400),
    jugadores: despues.lista.length, partidas: despues.cards }, r.ok ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}

// POST /comite/mover-jugador/<id> (con clave del comité): pasa a un jugador de su partida a la de otra hora en la
// ronda 2 de la Final (Álvaro, 2026-12-18: Javier Cervera a las 11:30 tras la baja de Enrique González). Cuerpo:
// {jugador: "nombre como en la app", hora: "11:30", aplicar: false}. Edita las dos partidas como el formulario
// «Editar partida» de su web: POST /api/v2/consumer/card/<cardId>?game=<id> {teeNumber, teeTime, players: [{_id}],
// groups: []}; primero la de origen (sin él) y luego la de destino (con él al final). Se niega si la de destino
// está llena (4).
async function moverJugador(request, env, datos, cors, game) {
  const quien = organizador(request, env);
  if (!quien) throw new Fallo(401, 'clave no válida');
  const b = await cuerpo(request, 2000);
  const [cal, jugs] = await Promise.all([leerDatos(datos + 'calendario.json', 60), leerDatos(datos + 'jugadores.json', 60)]);
  const t = cal.find(x => !x.jugado && x.tipoTorneo === 1 && String(x.urlGolfDirectoFinalR2 || '').includes('/game/' + game));
  if (!t || String(t.urlGolfDirecto || '').includes('/game/' + game))
    return json({ error: 'solo para la ronda 2 de una Final sin jugar del calendario' }, 404, cors);
  const socios = jugs.filter(j => j.temporada === t.temporada);
  const s = await gdSesion(env);
  if (!s.cookie) throw new Fallo(502, 'sin sesión en golfdirecto');
  const cl = await gdCliente(s.cookie), cliente = cl.clubes[0] && cl.clubes[0].id;
  const leer = async () => {
    const pl = await gdLeer(s.cookie, '/consumer/player?game=' + game, cliente);
    const nom = {}; ((pl.json && pl.json.data && (Array.isArray(pl.json.data) ? pl.json.data : pl.json.data.docs)) || []).forEach(p => {
      const gd = ((p.firstName || '') + ' ' + (p.surname || '')).trim(); nom[p._id] = casar(gd, socios) || titulo(gd); });
    const c = await gdLeer(s.cookie, '/consumer/card?game=' + game, cliente);
    const cards = ((c.json && c.json.data && (Array.isArray(c.json.data) ? c.json.data : c.json.data.docs)) || []).map(x => ({ id: x._id, teeNumber: x.teeNumber,
      teeTime: x.teeTime, hora: hora(x.teeTime), ids: (x.players || []).map(p => typeof p === 'string' ? p : p._id) }));
    return { nom, cards: cards.sort((x, y) => String(x.teeTime).localeCompare(String(y.teeTime))) };
  };
  const ver = e => e.cards.map(c => ({ hora: c.hora, jugadores: c.ids.map(i => e.nom[i] || '?') }));
  const e = await leer();
  const pid = Object.keys(e.nom).find(i => palabras(e.nom[i]).join(' ') === palabras(b.jugador || '').join(' '));
  if (!pid) return json({ error: 'jugador no encontrado en la ronda 2: ' + b.jugador }, 400, cors);
  const origen = e.cards.find(c => c.ids.includes(pid)), destino = e.cards.find(c => c.hora === String(b.hora || '').replace(/^0/, ''));
  if (!origen || !destino) return json({ error: 'no encuentro su partida o la de las ' + b.hora }, 400, cors);
  if (origen === destino) return json({ error: 'ya está en esa partida' }, 400, cors);
  if (destino.ids.length >= 4) return json({ error: 'la partida de las ' + b.hora + ' ya tiene 4' }, 409, cors);
  const plan = { jugador: e.nom[pid], de: origen.hora, a: destino.hora };
  if (!b.aplicar) { const sim = JSON.parse(JSON.stringify(e)); const o = sim.cards.find(c => c.id === origen.id), d = sim.cards.find(c => c.id === destino.id);
    o.ids = o.ids.filter(i => i !== pid); d.ids.push(pid); return json({ simulacion: true, ...plan, quedarian: ver(sim) }, 200, { ...cors, 'Cache-Control': 'no-store' }); }
  const cab = { ...GD_CAB, 'Content-Type': 'application/json', Cookie: s.cookie, ...(cliente ? { client: cliente } : {}) };
  const guardar = async (c, ids) => { const r = await fetch(GD + '/api/v2/consumer/card/' + c.id + '?game=' + game, { method: 'POST', headers: cab,
    body: JSON.stringify({ teeNumber: c.teeNumber, teeTime: c.teeTime, players: ids.map(i => ({ _id: i })), groups: [] }) });
    let j = null; try { j = await r.json(); } catch (x) { /* */ } return { status: r.status, ok: r.ok, detalle: r.ok ? null : JSON.stringify(j).slice(0, 400) }; };
  const r1 = await guardar(origen, origen.ids.filter(i => i !== pid));
  if (!r1.ok) return json({ error: 'golfdirecto no dejó editar la partida de origen; no se ha tocado nada más', r1 }, 502, cors);
  const r2 = await guardar(destino, destino.ids.concat([pid]));
  const despues = await leer();
  return json({ aplicado: r2.ok, por: quien, ...plan, r1, r2, partidas: ver(despues) }, r2.ok ? 200 : 502, { ...cors, 'Cache-Control': 'no-store' });
}

// Fecha (AAAA-MM-DD) y hora de Madrid → ISO en UTC, con el desfase que tenga ese día.
function madridAUtc(dia, h, mi) {
  const guess = new Date(dia + 'T' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ':00Z');
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(guess).map(x => [x.type, x.value]));
  const desfase = (+p.hour * 60 + +p.minute) - (h * 60 + mi);
  return new Date(guess.getTime() - desfase * 60000).toISOString();
}

// GET /comite/ritmo?temporada=AAAA (con clave del comité). Minutos que pierde cada partida frente a la
// de delante, acumulados por jugador (Álvaro, 2026-12-06; docs/golfdirecto.md, «Jugadores lentos»).
// - La de delante: la anterior por el mismo tee; a tiro, si no la hay, la que salió a la vez del hoyo
//   siguiente y sin otra posterior por ese hoyo. Sin comparación limpia, la partida no cuenta.
// - Una partida de 4 tras una de 3 no se compara; tras la primera, si fue más rápida que lo previsto, la
//   referencia es lo previsto. La primera de unas sucesivas se mide contra lo previsto (no tiene a nadie
//   delante), con el mismo máximo de 15 min.
// - Solo cuenta lo perdido: un valor negativo es 0 (no se puede adelantar a la de delante; si tardó
//   más, se retrasó por otra cosa).
// - Modelo: lo perdido por una partida ≈ media de lo que aporta cada jugador; mínimos cuadrados con
//   penalización (ridge, λ = 1) para separar a cada uno de sus compañeros.
async function ritmoJugadores(request, env, datos, cors, ctx) {
  if (!organizador(request, env)) throw new Fallo(401, 'clave no válida');
  const cal = await leerDatos(datos + 'calendario.json');
  const temp = Number(new URL(request.url).searchParams.get('temporada')) || Math.max(...cal.filter(t => t.jugado).map(t => t.temporada));
  const gid = u => (String(u || '').match(/game\/([0-9a-f]{24})/) || [])[1];
  const juegos = [];
  cal.filter(t => t.temporada === temp && t.jugado).sort((a, b) => a.nTorneo - b.nTorneo).forEach(t => {
    if (t.dobleVuelta) [1, 2].forEach(r => { const g = gid(t['urlGolfDirectoR' + r]); if (g) juegos.push({ t, g, nombre: 'T' + t.nTorneo + ' ' + r + 'ª' }); });
    else { const g = gid((t.tipoTorneo === 1 && t.urlGolfDirectoFinalR2) || t.urlGolfDirecto); if (g) juegos.push({ t, g, nombre: 'T' + t.nTorneo }); }
  });
  const mins = h => { const m = String(h || '').match(/(\d+):(\d+)/); return m ? +m[1] * 60 + +m[2] : null; };
  const rondas = [], obs = [];
  for (const j of juegos) {
    let d = null;
    try { const r = await ritmo(j.g, env, datos, {}, ctx); if (r.ok) d = await r.json(); } catch (e) { d = null; }
    if (!d || !Array.isArray(d.partidas)) continue;
    const ps = d.partidas.filter(p => !p.sinDatos && !p.retirada && p.duracion > 0);
    const aTiro = new Set(ps.map(p => p.tee)).size > 1;
    const partidas = ps.map(p => {
      let de = ps.filter(q => q !== p && q.tee === p.tee && mins(q.salida) < mins(p.salida)).sort((a, b) => mins(b.salida) - mins(a.salida))[0];
      if (!de && aTiro) {
        const sig = ps.filter(q => q.tee === (p.tee % 18) + 1), ig = sig.find(q => q.salida === p.salida);
        if (ig && !sig.some(q => mins(q.salida) > mins(p.salida))) de = ig;
      }
      // 4 tras 3 no se compara; tras la primera partida, si fue más rápida que lo previsto, la referencia es lo previsto.
      if (de && p.jugadores.length > de.jugadores.length) de = null;
      let ref = de ? de.duracion : null;
      const prev = d.previsto && d.previsto.total;
      if (de && !aTiro && prev && !ps.some(q => q.tee === de.tee && mins(q.salida) < mins(de.salida))) ref = Math.max(ref, prev);
      // La primera de unas sucesivas no tiene a nadie delante: contra el tiempo previsto, con el mismo máximo.
      const primera = !de && !aTiro && prev && !ps.some(q => q.tee === p.tee && mins(q.salida) < mins(p.salida));
      const dif = de ? p.duracion - ref : primera ? p.duracion - prev : null;
      const pierde = dif == null ? null : Math.max(0, dif);
      if (pierde != null) obs.push({ jugadores: p.jugadores, pierde, ronda: j.nombre });
      return { salida: p.salida, tee: p.tee, duracion: p.duracion, dif, pierde, jugadores: p.jugadores };
    });
    rondas.push({ nombre: j.nombre, torneo: j.t.id, campo: d.ronda === 2 ? j.t.campoR2 : d.ronda === 1 ? j.t.campoR1 : j.t.campo, partidas });
  }
  const nom = [...new Set(obs.flatMap(o => o.jugadores))].sort(), ix = Object.fromEntries(nom.map((n, i) => [n, i])), n = nom.length;
  // (XᵀX + λI) b = XᵀY, con X[k][j] = 1/tamaño de la partida si j juega en ella.
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), B = new Array(n).fill(0);
  obs.forEach(o => { const w = 1 / o.jugadores.length; o.jugadores.forEach(a => { B[ix[a]] += w * o.pierde; o.jugadores.forEach(c => { A[ix[a]][ix[c]] += w * w; }); }); });
  for (let i = 0; i < n; i++) A[i][i] += 1;
  for (let c = 0; c < n; c++) {
    let pv = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[pv][c])) pv = r;
    [A[c], A[pv]] = [A[pv], A[c]]; [B[c], B[pv]] = [B[pv], B[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) { for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; } }
  }
  const jugadores = nom.map((nm, i) => {
    const mias = obs.filter(o => o.jugadores.includes(nm));
    const tot = mias.reduce((a, o) => a + o.pierde, 0);
    return { nombre: nm, partidas: mias.length, total: tot, media: Math.round(tot / mias.length * 10) / 10,
      // Sensibilidad (Álvaro, 2026-12-06): la media quitando su peor vuelta, para ver quién está arriba por una sola.
      sinPeor: mias.length > 1 ? Math.round((tot - Math.max(...mias.map(o => o.pierde))) / (mias.length - 1) * 10) / 10 : null,
      mas15: mias.filter(o => o.pierde > 15).length, modelo: Math.round(B[i] / A[i][i] * 10) / 10,
      detalle: mias.map(o => ({ ronda: o.ronda, pierde: o.pierde })) };
  }).sort((a, b) => b.media - a.media || b.total - a.total);
  return json({ temporada: temp, rondas, partidasMedidas: obs.length, jugadores, actualizado: ahoraMadrid() }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// Una clave por miembro del comité: cada secreto CLAVE_<NOMBRE> de Cloudflare es la clave de <nombre>.
// Alta de alguien nuevo: `npx wrangler secret put CLAVE_<NOMBRE>`; baja: `npx wrangler secret delete`.
// Peticiones que el propio Worker se hace (el cron): no viajan por la red, así que nadie de fuera puede estar aquí.
const INTERNAS = new WeakSet();
async function refrescoProgramado(env) {
  const rq = new Request('https://interno/comite/torneo-hcp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paso: 'todo', aplicar: true }) });
  INTERNAS.add(rq);
  try {
    const r = await torneoHcp(rq, env, env.DATOS_URL || DATOS, {}, { waitUntil: () => {} });
    const j = await r.json();
    if (!j.aplicado || !(j.lectura && j.lectura.fecha)) throw new Error('refresco sin lectura: ' + JSON.stringify(j).slice(0, 300));
    if (!j.borrado) console.error('refrescoProgramado: el torneo oculto no se borró', j.game);
    return j;
  } catch (e) {
    console.error('refrescoProgramado', e && e.message);
    return leerHandicaps(env);   // lo de antes: al menos, lo que tengan los contactos
  }
}
function organizador(request, env) {
  if (INTERNAS.has(request)) return 'cron';
  const m = (request.headers.get('Authorization') || '').match(/^Bearer\s+(.+)$/);
  if (!m) return null;
  const dada = m[1].trim();
  for (const [k, clave] of Object.entries(env)) {
    if (/^CLAVE_[A-Z0-9_]+$/.test(k) && typeof clave === 'string' && clave.length >= 12 && iguales(dada, clave)) return k.slice(6).toLowerCase();
  }
  return null;
}
// Comparación sin atajos, para no dar pistas por el tiempo de respuesta.
function iguales(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0;
}

/* ============================== utilidades ============================== */

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
}
function conCors(resp, cors) {
  const r = new Response(resp.body, resp);
  Object.entries(cors).forEach(([k, v]) => r.headers.set(k, v));
  return r;
}
