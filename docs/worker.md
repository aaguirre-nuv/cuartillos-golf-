# El Worker del microsite (Cloudflare)

Código: [`worker/worker.js`](../worker/worker.js), configuración: [`worker/wrangler.toml`](../worker/wrangler.toml).
Por qué existe y qué hará en el futuro (inscripciones CSC, área de organizadores):
[`organizacion-2027.md`](organizacion-2027.md).

**En producción desde el 2026-12-05: <https://cuartillos.cuartillos-golf.workers.dev>**, y `app.html`
ya lo usa (`var WORKER`).

## Qué hace hoy

`GET /golfdirecto/<id>` devuelve los inscritos y las partidas de un torneo de golfdirecto, con el mismo
formato que la foto `datos/golfdirecto/<id>.json`. `app.html` lo pide al abrir la portada y la ficha del
torneo (constante `WORKER` al principio del script) y, si falla o tarda más de 5 segundos, usa la foto.
Detalles de golfdirecto: [`golfdirecto.md`](golfdirecto.md).

- Solo sirve torneos **sin jugar que estén en `calendario.json`**: no es una puerta abierta a golfdirecto.
- Devuelve solo nombre (el del club), hándicap de juego, equipo y partida.
- Guarda cada respuesta **5 minutos**; la app, 2 minutos por pantalla abierta.
- Lee `calendario.json` y `jugadores.json` de la web publicada (GitHub Pages), con caché de 1 hora.
- Responde solo a `https://aaguirre-nuv.github.io` (CORS). Desde otro origen, incluido un servidor
  local, el navegador bloquea la respuesta y la app cae a la foto: para probar el Worker de verdad hay
  que hacerlo en la web publicada.

### Comprobado al desplegarlo (2026-12-05, 11:28)

- La Final (`/golfdirecto/6b12fb960becdadb32a85a2d`): **200**, cabecera CORS de GitHub Pages, «CUARTILLOS
  LIGA 2026 - THE FINAL», estado `scheduled`, **9 inscritos** (los mismos 9 que la foto de las 10:56) y
  0 partidas. Los 9 casan con su nombre del club (Juan José González sale como «GLEZ JUAN JOSÉ», que es
  su `nombre` en `jugadores.json`).
- El T10 de Layos, ya jugado: **404** «torneo no publicado en el calendario del club».
- Otra ruta: **404** «no encontrado».
- La app publicada (`app.html#/torneo/2026%3A11`, cargada en Edge sin ventana a las 11:41): «Inscritos
  según golfdirecto, 5/12 a las 11:41». Es la hora del Worker; la foto habría dado las 10:56. Así se
  comprueba en adelante si la app tira del Worker o de la foto.

### Comité (desde el 2026-12-05)

`GET /comite/quien` (a quién pertenece una clave) y `GET|POST /comite/campos` (fichas de los campos,
tabla `campos_ficha` de D1). Todo con clave del comité (`CLAVE_<NOMBRE>`) y sin caché.

`GET|POST /comite/propuestas` (2026-12-10, idea de Alfonso Hidalgo): propuestas e ideas del comité, con
comentarios y estado (`abierta`, `aceptada`, `hecha`, `descartada`); el autor sale de la clave. Tablas
`propuestas` y `propuestas_comentarios`; para la base publicada, `migraciones/2026-12-10-propuestas.sql`.
Pruebas en local: `worker/probar-propuestas.ps1` (API, 13 casos) y con `-Pantalla` también la app (6 casos).
**Desplegado el 2026-12-10** con aprobación de Álvaro: migración aplicada en la D1 remota (comprobado que
existen las dos tablas) y versión `3e14d1d7`, con el cron de lunes y viernes intacto. Comprobado sin clave:
`/comite/propuestas` da 401 (una ruta inventada da 404). Con clave real, probado por Álvaro en su móvil el mismo día: funciona.

`GET|POST /comite/reuniones` (2026-12-10, Álvaro; diseño en
`docs/superpowers/specs/2026-12-10-reuniones-design.md`): resumen de cada reunión del comité (temas
tratados con su conclusión) y pendientes vivos. Sin transcripción (decisión de Álvaro: ya está en Teams).
`POST` con `accion`: `subir` (reunión y pendientes en un solo batch; 409 si ya hay una con esa fecha y
título, índice único `reuniones_fecha_titulo`), `reemplazar` (fecha, título, asistentes o tratados de una ya
subida, sin tocar sus pendientes; así se corrige una reunión), `pendiente`, `resolver` (con nota opcional;
si ya estaba resuelto no cambia nada) y `reabrir`. Cuerpo hasta 100.000 bytes (las demás rutas, 20.000).
Tablas `reuniones` y `reuniones_pendientes`; para la base publicada, `migraciones/2026-12-10-reuniones.sql`.
Las reuniones se suben con `herramientas/subir_reunion.py --resumen privado/<fecha>-reunion.json`
(`--simular` primero), que lee la clave de `privado/clave-comite.txt`. Pruebas en local:
`worker/probar-reuniones.ps1` (API y guion, 27 casos) y con `-Pantalla` también la app (15 casos).
**Desplegado el 2026-12-10** con aprobación de Álvaro: migración aplicada en la D1 remota y versión
`7070f979`, con el cron de lunes y viernes intacto y los cinco secretos en su sitio. Comprobado sin clave:
`/comite/reuniones` da 401.
**Temas y `editar`** (2026-12-10, Álvaro: «así a lo bestia no hay forma de hacerse una idea»): cada
pendiente lleva un `tema` de una lista fija (`final`, `premios`, `federacion`, `temporada`, `csc`, `app`;
diseño en `docs/superpowers/specs/2026-12-10-reuniones-temas-design.md`) y la acción `editar` cambia tema,
quién o fecha. La app agrupa los abiertos por responsable (por defecto), por tema o por fecha. Columna
añadida con `migraciones/2026-12-10-reuniones-tema.sql` (**antes** del despliegue; comprobada con
`PRAGMA table_info`). Cambios en bloque: `subir_reunion.py --editar <json>`. Desplegado el mismo día con
aprobación de Álvaro: versión `ca876572`, cron y cinco secretos intactos; los 23 pendientes que había,
con tema puesto por Claude (`privado/2026-12-10-temas.json`). Pruebas: `probar-reuniones.ps1 -Pantalla`,
60 comprobaciones.

### Inscripciones CSC (desde el 2026-12-05)

Rutas `/csc/...` sobre la base D1 `cuartillos`: diseño, API, claves de organizador y estado en
[`inscripciones-csc.md`](inscripciones-csc.md). Pruebas en local: `worker/probar-csc.ps1` (API) y
`worker/probar-app-csc.ps1` (pantalla de la app). Esquema: `worker/esquema.sql`.

### Hándicap de los socios (desde el 2026-12-08)

**Cron lunes y viernes a las 05:00 UTC** (`[triggers]` de `wrangler.toml`, `0 5 * * MON,FRI`):
`scheduled` → `leerHandicaps`, que entra en golfdirecto con `GD_USUARIO`/`GD_CLAVE`, lee los contactos
del club (`GET /api/v2/consumer/contact`, solo lectura) y apunta en D1:

- `handicap_socios (licencia, fecha, hcp, variacion, leido)`: **una fila solo cuando cambia** el hándicap
  de esa licencia (`federated.hcpExact`), con el **valor** y la **variación** respecto al anterior,
  redondeada a una décima (`null` en la primera fila de cada licencia). Si hay dos lecturas con cambio
  el mismo día, la fila del día se reescribe y la variación sigue contando desde el día anterior.
  Sin nombres ni datos de contacto. La columna `variacion` se añadió el 2026-12-08 con
  `worker/migraciones/2026-12-08-variacion-handicap.sql`.
  **Columna `fuente`** (2026-12-08, `migraciones/2026-12-08-fuente-handicap.sql`): `golfdirecto` (lo que
  apunta el Worker), `historico` (`datos/handicaps.json`) y `torneo` (tarjetas). **El histórico desde 2018
  está cargado en esta misma tabla** (Álvaro, 2026-12-08) con `herramientas/handicap_historico.py`: ahí
  cada punto conocido es una fila aunque no cambie (variación 0); las del Worker, solo cuando cambia.
  Detalle y cifras en [`fuentes-rfeg.md`](fuentes-rfeg.md), «Histórico juntado».
- `handicap_lecturas (leido, fecha, contactos, cambios, estado, error)`: cada lectura, haya cambios o no,
  y los fallos con su mensaje.

**Ruta pública `GET /handicaps/<licencia>`** (2026-12-08; caché de 10 minutos): la serie de un socio,
`{licencia, serie: [{f, h, v, o}], lecturas: {primera, ultima}}` (fecha, hándicap exacto, variación,
fuente; y la primera y la última lectura buena del Worker). Traduce `4401188458` a `CM00188458` (Carlos
Maestro, pendiente 7). La usa la gráfica de la ficha del jugador de `app.html`. Pruebas:
`probar-handicaps.mjs` (16 casos, también la ruta) y `probar-app-handicap.mjs` (la app en Edge sin
ventana contra el Worker publicado, 14 casos).

Lectura fuera del cron: `POST /diag/handicaps/leer` con el secreto temporal `DIAG_TOKEN` en `X-Diag`
(`npx wrangler secret put DIAG_TOKEN`, y borrarlo después con `npx wrangler secret delete DIAG_TOKEN`).
Sin el secreto, la ruta no existe.

**Desplegado el 2026-12-08** (versión `34fb2aaf`, sobre el despliegue del 2026-12-06 del commit `a265783`,
que coincidía con el repo); tablas creadas con `esquema.sql`. **Primera lectura** a las 17:56 UTC por la
ruta temporal: 48 contactos y 48 filas, iguales licencia a licencia a la foto leída esa tarde con
`/diag/contactos`; `DIAG_TOKEN` borrado después (comprobado con `wrangler secret list`).
**Variación añadida y desplegada el mismo día** (versión `54ff2c26`, aprobada por Álvaro): prueba local
`node probar-handicaps.mjs` desde `worker/` (D1 falsa en SQLite y golfdirecto simulado: primera lectura,
sin cambios, subida y bajada con su variación, dos lecturas el mismo día y fallo registrado; 10 de 10,
tres veces), y en producción una segunda lectura a las 18:20 UTC: **48 contactos, 0 cambios**. **Sin
probar todavía: el propio cron**; el primero, el viernes 2026-12-11. Para mirarlo:
`npx wrangler d1 execute cuartillos --remote --command "SELECT * FROM handicap_lecturas"`.
Por qué y para qué: [`fuentes-rfeg.md`](fuentes-rfeg.md), «Prueba con el Worker».

## Dónde vive

- **Cuenta de Cloudflare de Álvaro** (personal, no de Nuvirta), plan gratuito. Creada el 2026-12-05.
- Worker `cuartillos`, subdominio de la cuenta **`cuartillos-golf`** (de ahí
  `cuartillos.cuartillos-golf.workers.dev`). *(El subdominio lo eligió Claude, por el nombre del repo,
  porque wrangler no pudo reservar el suyo; revisable. Cambiarlo cambia la dirección de todos los
  Workers de la cuenta y obliga a tocar `WORKER` en `app.html`.)*
- **Secretos**: `CLAVE_ALVARO` y `CLAVE_DAVID` (claves de organizador), como secretos de Cloudflare
  (`npx wrangler secret put <NOMBRE>`), nunca al repo. Ya no hace falta la clave de JSONBin.
- **Para 2027**: invitar a David como miembro de la cuenta (Manage Account → Members), para que pueda
  desplegar sin depender de Álvaro.

## Cómo se despliega un cambio

Desde la carpeta `worker/`, con Node instalado:

```powershell
npx wrangler deploy
```

La primera vez en una máquina hace falta `npx wrangler login`, que abre el navegador para entrar en la
cuenta de Cloudflare y autorizar a wrangler (aplicación de la propia Cloudflare; se revoca en My Profile
→ Access Management → Connected Applications). Después, comprobar con la URL de la Final de arriba.

**Lo que costó la primera vez**, por si se repite con otra cuenta: wrangler intenta reservar un
subdominio de `workers.dev` y falla si el nombre está cogido (se reserva en el panel, en Workers →
onboarding, o por la API); y Cloudflare **no deja desplegar hasta verificar el correo de la cuenta**
(error 10034).

**Desde una sesión de Claude en la nube** (sin el ordenador de Álvaro): el entorno «Aaguirre» tiene
guardado como secreto de red un token de la API de Cloudflare (`cuartillos-claude`: Workers Scripts,
D1 y lo que trae la plantilla «Edit Cloudflare Workers»; sin caducidad, se revoca en My Profile → API
Tokens). Se lanza wrangler con `CLOUDFLARE_API_TOKEN=proxy-injected` y
`CLOUDFLARE_ACCOUNT_ID=275930ca303ec7637dce51d113bd3085`: el proxy pone el token de verdad. Usado por
primera vez el 2026-12-05 para los premios. Desde la nube no se llega a `workers.dev`, así que se
comprueba bajando el script desplegado por la API.

Alternativa sin wrangler: en el panel de Cloudflare, Workers & Pages → `cuartillos` → **Edit code**,
pegar entero `worker/worker.js` y **Deploy**.

## Límites

Plan gratuito: unas 100.000 peticiones al día. Con la caché de 5 minutos, golfdirecto recibe como mucho
una llamada cada 5 minutos por torneo, aunque entren todos los socios a la vez.

## Pendiente

- `herramientas/golfdirecto_inscritos.py` deja de ser necesario para el día a día; la foto sigue valiendo
  como respaldo si el Worker falla, así que conviene relanzarlo al cerrar la inscripción de cada torneo.
- Siguientes operaciones: inscripciones CSC y área de organizadores
  ([`organizacion-2027.md`](organizacion-2027.md)).


## Resultados de golfdirecto para cargar torneos (2026-12-15)

`GET /comite/resultados/<id>?que=jugadores|handicap|scratch&vista=day|acc&formato=jugador|clasificacion`,
con clave del comité: los Excel de resultados de un torneo del calendario (también la ronda 2 de la Final,
`urlGolfDirectoFinalR2`). Llamadas y columnas en `golfdirecto.md`, «Exportar resultados». Las sesiones de
Claude en la nube llaman con la clave de Álvaro, guardada como credencial del entorno para este host (el
proxy la pone; no está en el repo ni en variables).

## Calendario para el móvil (2026-12-25)

`GET /calendario.ics` (público) sirve el calendario del club en iCalendar, a partir de lo publicado en `datos/`:
tres calendarios: por defecto los torneos de `calendario.json` desde el año pasado (la doble jornada, un evento por
ronda); con `?que=ES` o `?que=FS`, solo los partidos de Cuartillos en esa liga CSC (`csc.json`). Los calendarios CSC llevan además las jornadas ya
cerradas por la Federación (`eventos_<año>.json`, tipos `cscES` y `cscFS`, este año y el siguiente), aunque aún no se
sepa rival; si ese día hay partido en `csc.json`, sale el partido. `?que=todo` lo junta
todo (primera versión, por si alguien se suscribió). `?torneo=<id>` da un solo torneo (botón «Añadir a mi
calendario» de la ficha del torneo sin jugar). Nunca el borrador del comité. Con hora de salida, evento de 5 h; sin
ella, día entero. El lugar sale de `LUGARES` (nombre del campo como lo busca un mapa): un campo nuevo se añade ahí.
En la app, «Calendario → Añadir a mi calendario»: tres filas (Liga, CSC entre semana, CSC fin de semana), cada una con suscripción `webcal://` (iPhone, Mac, Outlook) o Google Calendar;
el móvil lo vuelve a leer solo (cada 12 h, o cuando decida Google), así que un cambio le llega a todos.

