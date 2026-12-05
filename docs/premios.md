# Premios de cada torneo

Pedido por Álvaro el 2026-12-05: en cada torneo del circuito hay **una caja de 3 bolas para el campeón
hándicap y otra para el campeón scratch**, y llevar el control de quién la tiene pendiente y cuántas
quedan era un lío. Vive en la app, **Más → Comité de dirección → Premios** (`#/comite/premios`), con la
clave del comité.

## Quién gana (lo calcula la app con los resultados del repo)

Decisiones de Álvaro (2026-12-05):

- **Solo socios.** Si un invitado hace el mejor resultado, el premio es para el mejor socio.
- **Si el mismo jugador gana los dos, se lleva las dos cajas.** En 2026 pasó en el T3 (Álvaro) y el T4
  (José Pablo Guil).
- **Hándicap**: el 1º entre socios (`rankingSocios` 1 de `clasificacion_<año>.json`), que ya trae el
  desempate de [`desempates.md`](desempates.md) aplicado por el guion de carga.
- **Scratch**: el mejor bruto entre socios clasificados. **Si hay empate, criterio PENDIENTE DE
  CONFIRMAR**: Álvaro pidió «el criterio de desempate que debe estar definido», pero `desempates.md`
  solo define el de hándicap. Mientras tanto la app aplica ese mismo criterio pasado a bruto (golpes
  brutos de los últimos 9, 12, 15, 16 y 17 hoyos del campo, de la última vuelta), lo dice en pantalla
  junto al torneo, y si el empate sigue enseña a los empatados para que decida el comité. Caso real:
  el T3 de 2026, Álvaro y Carlos Maestro con 80; con ese criterio sale Carlos Maestro.
  **No es una regla deducida del dato**: es una propuesta a confirmar. Lo mejor sería guardar el orden
  scratch que da golfdirecto (el Excel `Resultados SCRATCH`) al cargar cada torneo.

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

## Para ponerlo en marcha (Álvaro, desde `worker/`)

```powershell
npx wrangler d1 execute cuartillos --remote --file esquema.sql
npx wrangler deploy
```

El primero crea las dos tablas nuevas (es idempotente, no toca lo que hay). Después, en la app:
apuntar las cajas que haya ahora y quién las guarda, y «Marcar todos como entregados» si lo de 2026
ya está entregado.

## Pendiente

- Confirmar el desempate scratch.
- Avisar en el torneo de que hay premios pendientes de entregar (por ejemplo, en «Inscritos para el
  campo», para llevar la caja ese día).
