# Pendientes por responsable y por tema · plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agrupar los pendientes abiertos de «Comité → Reuniones» por responsable, por tema (lista fija de seis) o por fecha, y poder cambiar tema, responsable y fecha de un pendiente desde la app.

**Architecture:** Columna `tema` en `reuniones_pendientes`, acción `editar` en `reuniones()` del Worker, botones de agrupación y edición en la fila en `app.html`, y `--editar` en `herramientas/subir_reunion.py`.

**Tech Stack:** Cloudflare Worker + D1, `app.html` (ES5), Python 3 estándar, PowerShell 7 y playwright-core.

**Spec:** [`docs/superpowers/specs/2026-12-10-reuniones-temas-design.md`](../specs/2026-12-10-reuniones-temas-design.md)

## Global Constraints

- Temas, exactos: `final` «La Final y fin de año», `premios` «Premios y material», `federacion` «Federación», `temporada` «Temporada 2027», `csc` «Ligas CSC», `app` «App y organización»; sin tema, «Sin tema».
- Sin `prompt()`, `confirm()` ni `alert()`; todo texto por `esc()`.
- Desplegar y editar los pendientes publicados, solo con aprobación explícita de Álvaro.

## Review Focus

1. Responsable compartido («Álvaro y David», «Álvaro, David») sale en los dos grupos y cuenta una vez en «Pendientes abiertos (n)».
2. Tema desconocido (`cena`) → 400 en `subir`, `pendiente` y `editar`; tema vacío en `editar` lo quita.
3. `editar` sin nada que cambiar → 400; de un pendiente que no existe → 404; no toca `estado` ni `texto`.
4. La agrupación elegida se recuerda al recargar.
5. Pendientes ya subidos sin tema (los 23 publicados antes de la columna) salen en «Sin tema» sin errores.

---

### Task 1: Tema y `editar` en el Worker y en el guion

**Files:** Modify `worker/esquema.sql`, `worker/worker.js` (`reuniones()`), `herramientas/subir_reunion.py`, `worker/probar-reuniones.ps1`; Create `worker/migraciones/2026-12-10-reuniones-tema.sql`.

**Interfaces — Produces:** `TEMAS_REUNION = ['final','premios','federacion','temporada','csc','app']` en `worker.js`; pendientes con `tema` en `GET`; `POST {accion:'editar', id, tema?, quien?, para?}`; `subir_reunion.py --editar <json>` (lista de `{id, tema?, quien?, para?}`, sin `--resumen`), que valida y llama a `editar` por cada uno, con `--simular`.

- [ ] **Step 1: Casos en `probar-reuniones.ps1`:** `subir` con un pendiente `tema='final'` → vuelve con `tema='final'`; con `tema='cena'` → 400; `pendiente` con `tema='premios'`; `editar` tema y quién → cambian y `estado`/`texto` no; `editar` con `tema=''` → `tema` nulo; `editar` sin campos → 400; `editar` id 999 → 404; `editar` tema `cena` → 400; guion `--editar` con dos cambios → los dos aplicados; `--editar --simular` con tema `cena` → falla sin llamar.
- [ ] **Step 2: Ejecutar y ver que falla** (`pwsh -File worker/probar-reuniones.ps1`).
- [ ] **Step 3: Implementar** (columna en esquema y migración; validación de tema; `editar` con UPDATE de lo que llegue, nombres de columna literales).
- [ ] **Step 4: Ejecutar y ver que pasa**, y `probar-propuestas.ps1` sigue bien.
- [ ] **Step 5: Commit** (`feat(worker): tema y editar en los pendientes de reuniones`).

### Task 2: Agrupar y cambiar en la app

**Files:** Modify `app.html` (`comiteReuniones`, `reunFila`, acciones), `worker/probar-app-reuniones.mjs`, `worker/probar-reuniones.ps1` (la reunión de prueba de `-Pantalla` con temas y un pendiente de «Álvaro y David»).

**Interfaces — Consumes:** lo de la Task 1. **Produces:** `TEMAS_REUN` (claves y nombres) en `app.html`; `reunGrupos(abiertos, modo)` → `[{titulo, lista}]`; acciones `reunModo` (`data-v` = `responsable|tema|fecha`, en `localStorage` `cuartillos_reun_modo`), `reunEditarSi`, `reunEditarNo`, `reunGuardar`.

- [ ] **Step 1: Casos en `probar-app-reuniones.mjs`:** por defecto «Por responsable» con grupos y el de «Álvaro y David» en los dos; «Por tema» enseña «La Final y fin de año» con su pendiente y «Sin tema»; recargar mantiene «Por tema»; «cambiar» en un pendiente → poner tema «Premios y material» y quién «Alfonso» → Guardar → sale en ese grupo; el formulario de añadir tiene selector de tema.
- [ ] **Step 2: Ejecutar y ver que falla** (`pwsh -File worker/probar-reuniones.ps1 -Pantalla`).
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Ejecutar y ver que pasa; mirar la captura.**
- [ ] **Step 5: Commit** (`feat(app): pendientes por responsable y por tema`).

### Task 3: Publicar y poner temas (con aprobación)

- [ ] Pedir aprobación; migración remota y `wrangler deploy`; comprobar secretos, cron y 401.
- [ ] Unir a `main` y publicar.
- [ ] Temas de los 23 pendientes con `--editar` (fichero en `privado/`), `--simular` antes; releer; añadir `tema` a los resúmenes de `privado/`.
- [ ] `docs/worker.md`, `docs/ESTADO.md`; commit y push.
