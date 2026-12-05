# Inscripciones a las CSC por el Worker

Diseño del 2026-12-05. Sustituye a la inscripción del microsite viejo, que leía y reescribía un bin de
JSONBin con la clave maestra escrita en el HTML (ver [`organizacion-2027.md`](organizacion-2027.md) §2 y §3).

## Decisiones (Álvaro, 2026-12-05)

1. **Se guardan en D1**, la base de datos gratuita de Cloudflare, en la misma cuenta del Worker. Cada
   inscripción es una fila: dos socios que se apuntan a la vez no se pisan, y queda quién y cuándo.
   Esta aplicación deja de usar la clave maestra de JSONBin; las demás aplicaciones de esa cuenta no se
   tocan (la clave se regenera cuando estén todas migradas, `organizacion-2027.md` §3).
2. **El socio se identifica por su nombre**, como hasta ahora («Soy…»), sin PIN. El Worker comprueba que
   está en la lista de elegibles de esa liga con `altaRFGM`, y que el encuentro está abierto. Cada alta y
   baja queda con su hora, y los organizadores pueden corregir.
3. **La inscripción va en la app** (`app.html`), con el área de organizadores. El microsite viejo deja de
   escribir: enseña los inscritos leyéndolos del Worker y sus botones llevan a la app. Se le quitan la
   clave de JSONBin y el PIN de organizador. **El microsite viejo se abandona** (Álvaro, 2026-12-05): no
   se le hacen más cambios; este se hizo solo para que nadie se apunte allí a un sitio que ya no se lee.

## Estado (2026-12-05)

- Worker desplegado con las rutas de CSC y D1 creada (`cuartillos`, id en `worker/wrangler.toml`), con el
  esquema y el histórico de 2026: 86 inscripciones (46 ES, 40 FS) en 14 encuentros y 4 asignaciones,
  las mismas que tenía el bin.
- Probado en local con `worker/probar-csc.ps1` (24 casos de la API) y `worker/probar-app-csc.ps1`
  (13 pasos de la pantalla en Edge sin ventana, a 390 px): todo bien y sin errores de consola. En
  producción: el listado sale, apuntarse a un encuentro jugado da 409 y las rutas de organizador, 401.
- **Falta**: que Álvaro ponga las claves de organizador (`npx wrangler secret put CLAVE_ALVARO` y
  `CLAVE_DAVID`, desde `worker/`); hasta entonces el área de organizadores no deja entrar. Y probarlo
  de verdad con la primera convocatoria de 2027.
- *(Decidido por Claude, revisable)*: la clave de organizador se guarda en el `localStorage` del
  móvil para no pedirla cada vez; «Salir» la borra. Si se pierde el móvil, se cambia la clave en
  Cloudflare. Y un jugador asignado a un partido que luego se da de baja se ve tachado en la
  asignación, sin quitarlo solo: lo reasigna el organizador.

## Qué encuentro está abierto

La misma regla que ya usa el microsite sobre `datos/csc2.json`, aplicada en el Worker y en la app:

- En cada liga (`ES`, `FS`), el **primer encuentro de Cuartillos sin partidos** (`partidos` vacío).
- Su clave de inscripción es `insId` si lo tiene, si no `id`; la temporada sale de `csc2.json`.
- Admite altas y bajas de socios **hasta el mismo día del encuentro incluido** (hora de Madrid) y si no
  lleva `inscripcionCerrada: true`. Los organizadores pueden tocarlo también después.

## Modelo en D1 (`worker/esquema.sql`)

- `inscripciones`: temporada, liga, encuentro (la clave), jugador, `alta` y `alta_por`, `baja` y
  `baja_por`. Una baja no borra la fila, la marca: queda el histórico. Un índice único impide que un
  jugador esté dos veces activo en el mismo encuentro.
- `convocatorias`: la asignación de partidos (fourball e individuales) de cada encuentro, en JSON, con
  quién la guardó y cuándo.

`alta_por` / `baja_por`: `socio` si lo hizo el propio jugador desde la app, el nombre del organizador
(`alvaro`, `david`) si lo hizo él, `jsonbin` en lo migrado de 2026.

## API del Worker

Públicas (CORS solo `https://aaguirre-nuv.github.io`):

- `GET /csc/inscripciones` → para la temporada de `csc2.json`, por liga y encuentro: inscritos activos
  (nombre y hora de alta) y asignación.
- `POST /csc/apuntar` `{liga, encuentro, jugador}` y `POST /csc/quitar` `{liga, encuentro, jugador}`.

De organizador, con cabecera `Authorization: Bearer <clave>`:

- `GET /csc/org/quien` → a quién pertenece la clave (para entrar en el área).
- `POST /csc/org/apuntar`, `POST /csc/org/quitar`: a cualquier elegible, también con el encuentro ya
  pasado o cerrado.
- `POST /csc/org/parejas` `{liga, encuentro, parejas}`.

**Claves de organizador**: una por persona del comité, como secretos de Cloudflare `CLAVE_<NOMBRE>`
(cualquiera que empiece por `CLAVE_`; el nombre es lo que se registra en `alta_por`/`baja_por`). Las pone
Álvaro en su terminal con `npx wrangler secret put CLAVE_ALVARO`, para que no pasen por Claude ni por el
repo, y se las da a cada uno en privado. Revocar una es volver a ponerla con otro valor o borrarla
(`npx wrangler secret delete`). Se entra por «Más → Comité de dirección» (`GET /comite/quien`).

> **Provisional.** Las CSC se van a reformar por completo (freno de Álvaro del 2026-12-05 en
> `CLAUDE.md`): no se amplía esta pantalla ni este flujo hasta definir la reforma.

## Migración de lo de 2026

`herramientas/migrar_inscripciones_jsonbin.py` lee el bin de JSONBin (clave en la variable de entorno
`JSONBIN_KEY`, nunca en el guion) y genera el SQL de las inscripciones y asignaciones de 2026 como
histórico, con `alta_por = 'jsonbin'` y sin hora. Es una sola vez.

## Lo que no cambia

- El ranking de selección y las plazas «por ranking» siguen siendo un cálculo de la página, no del Worker.
- Los resultados de las CSC siguen entrando por git en `csc.json` / `csc2.json` (área de Álvaro).
- El resultado G/P/E que el microsite guardaba en JSONBin (`_res`) no se migra: los resultados salen de
  las actas desde el 2026-10-26.
