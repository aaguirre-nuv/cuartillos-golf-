# Reuniones del comité · plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apartado «Comité → Reuniones» en `app.html`: pendientes vivos de todas las reuniones arriba, lista de reuniones con su ficha (tratados, pendientes, transcripción plegada), todo en D1 y solo con clave del comité; y subir las reuniones del 2026-11-25 y del 2026-12-10.

**Architecture:** Igual que «Propuestas e ideas»: dos tablas en D1, una función `reuniones()` en `worker/worker.js` tras `/comite/reuniones`, y una vista en `app.html`. Las reuniones las sube el Claude de quien tenga la transcripción con `herramientas/subir_reunion.py`, que llama al Worker con la clave del comité.

**Tech Stack:** Cloudflare Worker + D1 (wrangler), `app.html` (JavaScript ES5 en un fichero), Python 3 (solo biblioteca estándar), PowerShell 7 y playwright-core para las pruebas.

**Spec:** [`docs/superpowers/specs/2026-12-10-reuniones-design.md`](../specs/2026-12-10-reuniones-design.md)

## Global Constraints

- Nada de esto al repo: resúmenes, transcripciones y la clave se preparan en `privado/` (ignorado por git). En el repo solo código, esquema y documentación sin datos.
- Solo con clave del comité (`organizador(request, env)`); sin clave, 401.
- Estados de un pendiente: `abierto` | `resuelto`.
- Límites: texto de pendiente ≤ 1.000; transcripción ≤ 500.000 caracteres; título ≤ 200; tratados ≤ 50 puntos de ≤ 1.000.
- Fechas `AAAA-MM-DD`; `para` opcional.
- Cifras que lea una persona con punto de miles (1.000) y fechas cortas con `fCorta()`.
- Sin `prompt()`, `confirm()` ni `alert()` nuevos: lo que haya que confirmar, en la pantalla.
- Desplegar (migración remota y `wrangler deploy`) y subir a la D1 publicada, solo con aprobación explícita de Álvaro.

## Review Focus

1. **Transcripción grande con tildes y saltos de línea** (la real son unos 80 KB): se guarda y vuelve intacta; una de más de 500.000 se rechaza con 400.
2. **Textos con `<` o `&`** (en resúmenes y pendientes): la app los escapa con `esc()`, no los pinta como HTML.
3. **Subir dos veces la misma reunión** (misma fecha y título): 409, para no duplicar; corregir es `reemplazar`.
4. **Resolver un pendiente ya resuelto** (dos personas a la vez): 200 sin cambiar quién lo resolvió.
5. **Pendientes sin fecha y vencidos**: primero los que tienen fecha, por fecha; luego los sin fecha, por antigüedad; vencido (`para` < hoy y abierto) en rojo.

---

### Task 1: Tablas y `/comite/reuniones` en el Worker

**Files:**
- Modify: `worker/esquema.sql` (al final, tras propuestas)
- Create: `worker/migraciones/2026-12-10-reuniones.sql` (mismas dos tablas, con la cabecera de cómo aplicarla, como `2026-12-10-propuestas.sql`)
- Modify: `worker/worker.js` (ruta junto a `/comite/propuestas`, línea ~66; función nueva tras `propuestas()`; cabecera de rutas, línea ~18)
- Create: `worker/probar-reuniones.ps1` (copia de la estructura de `probar-propuestas.ps1`: puerto 8789, carpeta `cuartillos-prueba-reuniones`)

**Interfaces:**
- Produces (tablas):
  - `reuniones(id INTEGER PK AUTOINCREMENT, fecha TEXT NOT NULL, titulo TEXT NOT NULL, asistentes TEXT, tratados TEXT NOT NULL /* JSON lista */, transcripcion TEXT, subida_por TEXT NOT NULL, creada TEXT NOT NULL)`
  - `reuniones_pendientes(id INTEGER PK AUTOINCREMENT, reunion INTEGER REFERENCES reuniones(id), texto TEXT NOT NULL, quien TEXT, para TEXT, estado TEXT NOT NULL DEFAULT 'abierto', nota TEXT, creado_por TEXT NOT NULL, creado TEXT NOT NULL, resuelto_por TEXT, resuelto_fecha TEXT)`
- Produces (API, todas con `Authorization: Bearer <clave>` y `Cache-Control: no-store`):
  - `GET /comite/reuniones` → `{reuniones:[{id,fecha,titulo,asistentes,tratados:[str],subida_por,creada}] (fecha desc), pendientes:[{id,reunion,texto,quien,para,estado,nota,creado_por,creado,resuelto_por,resuelto_fecha}]}` (sin transcripción)
  - `GET /comite/reuniones?id=n` → `{reunion:{…, transcripcion}}`; 404 si no existe
  - `POST {accion:'subir', fecha, titulo, asistentes?, tratados:[str], transcripcion?, pendientes?:[{texto, quien?, para?, estado?, nota?}]}` → listado + `id`; 409 si ya hay una con la misma fecha y título; los pendientes con `estado:'resuelto'` quedan resueltos por quien sube
  - `POST {accion:'reemplazar', id, fecha?, titulo?, asistentes?, tratados?, transcripcion?}` → no toca pendientes
  - `POST {accion:'pendiente', texto, quien?, para?, reunion?}`
  - `POST {accion:'resolver', id, nota?}` (idempotente) y `{accion:'reabrir', id}`

- [ ] **Step 1: Escribir `worker/probar-reuniones.ps1` con estos casos** (función `Comprobar` y `Pedir` como en propuestas; `Pedir` acepta además una query `?id=n`):
  - sin clave 401; vacía al empezar (`reuniones` y `pendientes` con 0)
  - `subir` con tratados de 2, transcripción de 450.000 caracteres con `"ñandú`n<b>&"` dentro y 2 pendientes (uno `resuelto` con nota) → 200, `subida_por = 'alvaro'`, el resuelto con `resuelto_por = 'alvaro'`
  - `GET ?id` devuelve la transcripción idéntica (longitud y contenido); el `GET` sin id no la trae
  - misma fecha y título otra vez → 409; transcripción de 500.001 → 400; fecha `10/12/2026` → 400; `para` `mañana` → 400; pendiente de 1.001 → 400; tratados que no son lista → 400
  - `pendiente` suelto de Alfonso sin reunión → `creado_por = 'alfonso'`, `reunion` nulo
  - `resolver` por Alfonso → `resuelto`, `resuelto_por = 'alfonso'`; `resolver` otra vez por Álvaro → 200 y sigue `alfonso`; `reabrir` → `abierto` y `resuelto_por` nulo
  - `reemplazar` cambia el título y conserva los pendientes; id inexistente → 404; acción inventada → 400

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pwsh -File worker/probar-reuniones.ps1`
Expected: falla desde «vacía al empezar» (la ruta no existe: 404).

- [ ] **Step 3: Implementar** las tablas en `esquema.sql` y la migración, y `async function reuniones(request, env, cors)` en `worker/worker.js`, con `Fallo`, `cuerpo()` y `json()` como `propuestas()`. `subir` inserta la reunión y sus pendientes en un `env.DB.batch()`.

- [ ] **Step 4: Ejecutar y ver que pasa**

Run: `pwsh -File worker/probar-reuniones.ps1`
Expected: `Todas las comprobaciones bien.`

- [ ] **Step 5: Commit** (`feat(worker): reuniones del comité en D1 y /comite/reuniones`), con `esquema.sql`, la migración, `worker.js` y la prueba.

### Task 2: Pantalla «Comité → Reuniones» en la app

**Files:**
- Modify: `app.html` (tarjeta en `herr` tras «Propuestas e ideas», línea ~2231; ruta en `VISTAS.comite`, junto a `propuestas`; funciones nuevas tras `comitePropuestas()`; acciones en el manejador de clics)
- Create: `worker/probar-app-reuniones.mjs` (como `probar-app-propuestas.mjs`); Modify: `worker/probar-reuniones.ps1` (añadir `-Pantalla`, que vacía las tablas, sube una reunión de prueba con 2 pendientes —uno vencido, uno sin fecha— y lanza el recorrido)

**Interfaces:**
- Consumes: la API de la Task 1.
- Produces: `reunFetch(cuerpo, id)` → promesa con el JSON; `comiteReuniones()` (ruta `#/comite/reuniones`) y `comiteReunion(id)` (ruta `#/comite/reuniones/<id>`); acciones `reunResolver`, `reunReabrir`, `reunNuevo` (con `#reun-texto`, `#reun-quien`, `#reun-para`).

- [ ] **Step 1: Escribir `probar-app-reuniones.mjs`** con viewport 390×844 y estos casos:
  - la tarjeta «Reuniones» sale en el comité y abre la pantalla
  - arriba «Pendientes abiertos (2)»: el de fecha va primero y en rojo (vencido); el sin fecha, después
  - «Resuelto» en uno → baja la cuenta a 1 y la vista no sube arriba (`scrollY` igual)
  - «+ Añadir pendiente» con texto `Probar <b>negrita</b>`, quién y fecha → sale tal cual, sin negrita
  - la ficha de la reunión enseña tratados y pendientes, con el resuelto y su «reabrir»; «Ver transcripción» la despliega y contiene `ñandú`
  - capturas `reuniones.png` y `reunion.png` en la carpeta de capturas

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pwsh -File worker/probar-reuniones.ps1 -Pantalla`
Expected: la API bien; el recorrido falla en «la tarjeta Reuniones».

- [ ] **Step 3: Implementar** en `app.html`, con el estilo de Premios: pendiente abierto con «Resuelto» como botón dorado; resuelto como etiqueta verde con «quién · fecha · nota» y «reabrir» como enlace pequeño. Orden y vencido según Review Focus 5. La transcripción se pide con `?id=` solo al abrir la ficha, dentro de `<details>` con `white-space:pre-wrap`. Todo texto pasa por `esc()`.

- [ ] **Step 4: Ejecutar y ver que pasa; mirar las dos capturas**

Run: `pwsh -File worker/probar-reuniones.ps1 -Pantalla`
Expected: `Todas las comprobaciones bien.` y capturas legibles a tamaño de móvil.

- [ ] **Step 5: Commit** (`feat(app): Reuniones del comité con pendientes vivos`).

### Task 3: Guion de subida y resúmenes de las dos reuniones

**Files:**
- Create: `herramientas/subir_reunion.py`
- Modify: `worker/probar-reuniones.ps1` (un caso que lance el guion contra el Worker local)
- Create (fuera del repo): `privado/2026-11-25-reunion.json` y `privado/2026-12-10-reunion.json`

**Interfaces:**
- Produces: `python herramientas/subir_reunion.py --resumen <json> [--transcripcion <txt>] [--worker URL] [--clave-fichero privado/clave-comite.txt] [--simular]`. El JSON tiene `{fecha, titulo, asistentes, tratados:[str], pendientes:[{texto, quien?, para?, estado?, nota?}]}`. Por defecto `--worker https://cuartillos.cuartillos-golf.workers.dev`. `--simular` valida (mismos límites que el Worker) e imprime fecha, título, número de tratados, pendientes abiertos y resueltos, y tamaño de la transcripción con punto de miles, sin llamar a nadie. La clave se lee del fichero y nunca se imprime. Código de salida distinto de 0 si el Worker no devuelve 200, con su mensaje.

- [ ] **Step 1: Añadir a `probar-reuniones.ps1`** un caso que escribe un JSON y un `.txt` de prueba en la carpeta temporal, lanza el guion con `--worker http://127.0.0.1:8789 --clave-fichero <tmp>\clave.txt`, y comprueba que el `GET` tiene esa reunión; y otro con `--simular` que no la sube.
- [ ] **Step 2: Ejecutar y ver que falla** (`pwsh -File worker/probar-reuniones.ps1`: el guion no existe).
- [ ] **Step 3: Implementar `herramientas/subir_reunion.py`** con `urllib.request` (sin dependencias).
- [ ] **Step 4: Ejecutar y ver que pasa.**
- [ ] **Step 5: Escribir los dos resúmenes en `privado/`.** Del 2026-12-10, de la transcripción compacta y de «Resultado» en `docs/reunion-2026-12-10-presentacion-app.md`; del 2026-11-25, sus ocho apartados y sus 13 tareas: «cuadrar el stock de bolas» resuelta con nota «recuento de David en la reunión del 10 de diciembre»; «fecha, campo y precio de la Final» y «explicar GitHub» resueltas con nota «sigue en la reunión del 10 de diciembre». El resto, abiertas con su responsable («Por asignar» → `quien` vacío). Pasar los dos por `--simular` y enseñar la salida a Álvaro.
- [ ] **Step 6: Commit** (`feat(herramientas): subir_reunion.py`), solo el guion y la prueba.

### Task 4: Publicar, subir y documentar (con aprobación de Álvaro)

**Files:**
- Modify: `docs/worker.md`, `docs/organizacion-2027.md` (herramienta del comité y el punto pendiente «dónde queda lo decidido» → decidido), `CLAUDE.md` (área del comité: «Reuniones» y cómo subir una), `docs/ESTADO.md`, `docs/reunion-2026-12-10-presentacion-app.md` (línea que apunta a la app)

- [ ] **Step 1: Pedir a Álvaro aprobación para publicar**: migración remota, `wrangler deploy` y subir las dos reuniones a la D1 publicada.
- [ ] **Step 2: Aplicar**: `npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-10-reuniones.sql` y `npx wrangler deploy` desde `worker/`. Expected: versión nueva y el cron de lunes y viernes intacto en la salida.
- [ ] **Step 3: Comprobar sin clave**: `GET https://cuartillos.cuartillos-golf.workers.dev/comite/reuniones` → 401.
- [ ] **Step 4: Subir** las dos reuniones con el guion (necesita `privado/clave-comite.txt`, que crea Álvaro). Expected: 200 y el `GET` con clave lista 2 reuniones.
- [ ] **Step 5: Documentar** en los ficheros de arriba y commit + push (`docs: Reuniones del comité publicadas`). Que Álvaro lo vea en su móvil.
