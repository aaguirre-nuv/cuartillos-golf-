# Premios de cada torneo

Pedido por Álvaro el 2026-12-05: en cada torneo del circuito hay **una caja de 3 bolas para el campeón
hándicap y otra para el campeón scratch**, y llevar el control de quién la tiene pendiente y cuántas
quedan era un lío. Vive en la app, **Más → Comité de dirección → Premios** (`#/comite/premios`), con la
clave del comité.

**En la Final (Álvaro, 2026-12-19) las cajas hándicap y scratch son del torneo del día** (la ronda 2 de
golfdirecto, sin golpes de ventaja): hándicap, el 1º socio por `posicionDia`; scratch, `rankingScratch` 1,
que ya sale de la ronda 2. **El campeón de la Liga** (neto − ventaja, `clasificacionGeneral` 1) tiene su
premio aparte: se apunta como tipo `liga` y no descuenta cajas. **Además, una caja de 3 bolas a cada jugador del equipo campeón** de la liga de equipos de la
temporada (Álvaro, 2026-12-19; en 2026, La Orden del Swing Sagrado: 5 cajas). Son los socios de su
plantilla en `jugadores.json`, jugasen o no la Final. Tipo `equipos` en `premios_entregas`.

## Quién gana (lo calcula la app con los resultados del repo)

Decisiones de Álvaro (2026-12-05):

- **Solo socios.** Si un invitado hace el mejor resultado, el premio es para el mejor socio.
- **Si el mismo jugador gana los dos, se lleva las dos cajas.** En 2026 pasó en el T3 (Álvaro) y el T4
  (José Pablo Guil).
- **Hándicap**: el 1º entre socios (`rankingSocios` 1 de `clasificacion_<año>.json`), que ya trae el
  desempate de [`desempates.md`](desempates.md) aplicado por el guion de carga.
- **Scratch: el orden de golfdirecto** (decisión de Álvaro, 2026-12-05). Es la columna `Pos` del Excel
  `Resultados SCRATCH`, que ya viene desempatada. `cargar_torneo.py` la guarda al cargar cada torneo en
  `posicionScratch` (entre los clasificados) y `rankingScratch` (entre los socios; 0 los invitados), y
  el campeón es el socio con `rankingScratch` 1. Para torneos cargados antes,
  `herramientas/orden_scratch.py --temp <año> --torneo <n> --carpeta <carpeta> [--aplicar]` añade esos
  campos con el Excel SCRATCH del torneo (comprueba antes que el bruto cuadra). **Hecho con el T10 de
  2026** (golfdirecto deja a Alfonso Hidalgo 2º y a Ángel Santana 3º, empatados a 80).
  **Torneos sin ese campo** (T1 a T9 de 2026 y anteriores, hasta pasarles el guion): la app usa el mejor
  bruto entre socios y, si empatan, la **regla de desempate scratch** de Álvaro (2026-12-05,
  [`desempates.md`](desempates.md)): hándicap de juego más alto y, si coincide, los mejores últimos 9
  hoyos en bruto (después 12, 15, 16 y 17). Contrastada con el T10: el orden de golfdirecto de los 18
  coincide entero con ella. Caso real: el T3 de 2026, Álvaro (HJ 8) y Carlos Maestro (HJ 1) con 80:
  **gana Álvaro**.

## Qué se apunta (D1, privado de verdad no es, pero solo lo escribe el comité)

- **Entregas** (`premios_entregas`): torneo, premio (`handicap` o `scratch`), jugador, cuándo y quién
  lo apuntó, y una nota. Un botón «Entregado» por campeón, «Deshacer» si fue un error, y «Marcar todos
  como entregados» para poner al día lo atrasado.
- **Cajas** (`premios_stock`): compras (en positivo) y ajustes (en negativo), con quién las guarda.
  **Quedan = suma de movimientos − entregas apuntadas.** Si quedan menos de 2, avisa de que toca comprar.

API en el Worker: `GET|POST /comite/premios` ([`worker.md`](worker.md)). Esquema: `worker/esquema.sql`.

## Probado (2026-12-05, en la sesión en la nube)

El Worker con una D1 falsa (SQLite en memoria con `esquema.sql`): 9 casos de la API (vacío, sin clave
401, compra, entrega, entrega repetida sin duplicar, deshacer, torneo, cajas y acción no válidos). La app
en Chromium a 390 px contra ese Worker: los 20 premios de 2026, el doble premio del T3, el empate
scratch del T3 con su aviso, entregar uno (descuenta una caja y queda firmado) y marcar todos. Sin
errores de consola.

## Puesto en marcha el 2026-12-05

Tablas creadas y Worker desplegado desde la sesión en la nube, con un token de la API de Cloudflare
(`cuartillos-claude`, sin caducidad, guardado como secreto de red del entorno «Aaguirre», nunca en el
repo; se revoca en My Profile → API Tokens). D1 queda con 5 tablas y las 86 inscripciones CSC intactas;
el código desplegado lleva `/comite/premios` (comprobado bajando el script por la API). Falta en la app:
apuntar las cajas que haya y, si lo de 2026 está entregado, «Marcar todos como entregados».

## Para repetirlo a mano (desde `worker/`)

```powershell
npx wrangler d1 execute cuartillos --remote --file esquema.sql
npx wrangler deploy
```

El primero crea las dos tablas nuevas (es idempotente, no toca lo que hay). Después, en la app:
apuntar las cajas que haya ahora y quién las guarda, y «Marcar todos como entregados» si lo de 2026
ya está entregado.

## Pendiente

- Pasar `orden_scratch.py` a los torneos de 2026 anteriores al T10 si aparecen sus Excel SCRATCH (ya no
  es urgente: la regla da lo mismo que golfdirecto).
- Avisar en el torneo de que hay premios pendientes de entregar (por ejemplo, en «Inscritos para el
  campo», para llevar la caja ese día).
