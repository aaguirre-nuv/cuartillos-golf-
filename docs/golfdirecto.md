# golfdirecto · inscritos, salidas y datos de cada torneo

**Medido el 2026-12-03** con el T10 de Layos (`6afb2024ffca647eb1bf557b`). golfdirecto es donde se
inscriben los socios a los torneos del circuito interno; el enlace de cada torneo está en
`urlGolfDirecto` de `datos/calendario.json` (`https://www.golfdirecto.com/micro/game/<id>/summary`).

## Lo que se puede leer sin iniciar sesión

El micrositio de cada torneo usa una API pública. Se encontró abriendo las páginas `entries`,
`tee-times` y `groups` del micrositio con un navegador y anotando sus llamadas. Ninguna pide sesión:

| Llamada | Qué trae |
|---|---|
| `GET https://www.golfdirecto.com/api/v2/public/game/<id>/active` | El torneo: nombre, `scheduleStartDate`, `status` (`finished`…), barras y slope, equipos con sus colores, recuentos (`__playersCount`, `__bookingCount`, `__cardsCount`), `privacy` y el texto del organizador en `microsite.information`, que es de donde salen hora y precio (`herramientas/info_golfdirecto.py`) |
| `GET https://www.golfdirecto.com/api/v2/public/player?game=<id>` | **Inscritos**: `firstName`, `surname`, `hcpExact`, `hcpGame`, `team` (nombre y colores), `gameTee` (barras) y `card` (la partida: `teeNumber`, `teeTime`) |
| `GET https://www.golfdirecto.com/api/v2/public/card?game=<id>` | **Partidas y salidas**: una por partida, con `teeNumber` (hoyo de salida), `teeTime` (UTC) y `players` (ids de la lista anterior) |
| `GET https://www.golfdirecto.com/api/v2/public/group?game=<id>` | Grupos; en el T10 venía vacío |

En el T10: 18 inscritos y 5 partidas. Salida a tiro: cuatro partidas a las 9:00 por los tees 11 a 14
y una quinta a las 9:10 por el 14. `teeTime` viene en UTC (`08:00Z` son las 9:00 en Madrid).

> **Actualizado el 2026-12-04 · decisión de Álvaro: los torneos del club van en «Oculto».** Solo se
> comparte el enlace; no se quiere que quien no lo tenga lo encuentre, pida inscribirse o vea los
> inscritos. El T10 estaba en «Público» (medido arriba), así que salía en los listados de golfdirecto;
> la Final ya está en «Oculto». Medido con la Final oculta: se inscribe quien tiene el enlace y está en
> la lista de contactos «Cuartillos 2026», y la API pública **sigue respondiendo** (`active` y
> `player`, HTTP 200), así que la foto de inscritos de la app funciona igual. Sin sesión, `player`
> devolvió **un jugador (David) de los dos inscritos**; la inscripción que falta es la de Álvaro, a la
> que le faltan las respuestas obligatorias. Sin explicar todavía: volver a medir cuando se reinscriba.
> Ojo: la app es pública en internet, así que lo que se copie de golfdirecto a `datos/` lo puede ver
> cualquiera que tenga la dirección de la app, como ya pasa con las clasificaciones. **Decidido por
> Álvaro el mismo día: la app enseña los inscritos**; a la app solo se llega si alguien te da la
> dirección, que no es lo mismo que salir en los listados de golfdirecto.

**Privacidad.** El torneo trae `privacy: {privacy: "public", publicEntries: true, publicTeeTimes: true,
publicResults: true}`: el organizador ha hecho públicos inscritos, salidas y resultados, y el propio
micrositio los enseña a cualquiera. Mostrarlos en el microsite no expone nada nuevo. Aun así, **se
pasan solo los campos que se usan**: la lista de jugadores trae también `__licenseKey`, foto y otros
que no hacen falta y no deben reenviarse.

## Por qué el microsite no puede llamar directamente

La API **solo admite llamadas desde la propia web de golfdirecto**: con `Origin:
https://www.golfdirecto.com` responde `access-control-allow-origin` con ese origen, y con el del
microsite (`https://aaguirre-nuv.github.io`) no lo manda. El navegador del socio bloquea entonces la
respuesta. Desde un servidor (o desde un guion como `info_golfdirecto.py`) sí se puede leer.

## Diseño previsto: datos al abrir la ficha del torneo

Lo que se quiere (Álvaro, 2026-12-03): **cada vez que alguien abre la ficha de un torneo, se
actualizan los inscritos y las salidas**. Los resultados no: se cargan después del torneo con
`herramientas/cargar_torneo.py`, como ahora; durante el torneo, el enlace a golfdirecto sigue siendo
el directo.

Va dentro del **Worker** de [`organizacion-2027.md`](organizacion-2027.md), como una operación
pública más:

1. La ficha del torneo pide `GET <worker>/golfdirecto/<id>`, con el id sacado de `urlGolfDirecto`.
2. El Worker llama a `active`, `player` y `card` y devuelve un JSON reducido: hora y precio, número
   de inscritos, y por jugador nombre, hándicap de juego, equipo y partida (hora en hora de Madrid y
   tee). Los golpes de ventaja para la Final los añade el microsite desde `clas_matrix`.
3. **Caché de unos 5 minutos** en el Worker: si veinte socios abren la ficha a la vez, golfdirecto
   recibe una llamada, no veinte.
4. **Solo para torneos sin jugar**: con `jugado` en el calendario, o con `status` `finished` en
   golfdirecto, la ficha enseña lo cargado en el repo y no llama.
5. **Si golfdirecto falla o tarda**, la ficha se pinta igual con lo que hay en `calendario.json` y un
   aviso de que las inscripciones no se han podido actualizar. Nunca se queda en blanco.

Como la API no es un servicio documentado ni pensado para terceros, **puede cambiar sin aviso**. Por
eso el Worker es el único sitio que la conoce: si cambia, se arregla ahí sin tocar el microsite.

**Desplegado el 2026-12-05** en <https://cuartillos.cuartillos-golf.workers.dev>: ver
[`worker.md`](worker.md). Los puntos 4 y 5 quedan así: el Worker solo mira `jugado` en el calendario
(no el `status` de golfdirecto), y si falla, la app usa la foto de abajo sin aviso.

## La foto: el respaldo del Worker

`herramientas/golfdirecto_inscritos.py` hace lo mismo que el Worker, pero una vez: lee
`active`, `player` y `card` y escribe `datos/golfdirecto/<id de golfdirecto>.json` con nombre (el del
club, casado por `nombreCompleto` de `jugadores.json`), hándicap de juego, equipo y partida, y las
partidas con hora de Madrid, tee y jugadores. `app.html` lo lee en la ficha de un torneo sin jugar
si existe y el Worker no responde. Con el Worker en marcha ya no hace falta para el día a día, pero
conviene relanzarlo al cerrar la inscripción y al salir las salidas, para que el respaldo esté al día.
Probado el 2026-12-03 con el T10: los 18 inscritos casan y salen las 5 partidas.

## La Final a dos rondas: la ventaja de la liga como ronda ficticia

**Probado el 2026-12-04** en el área de organizador del club (cuenta de Álvaro), con dos torneos
privados de prueba en Santander y tres jugadores (Álvaro, Alfonso Hidalgo y David Sequera).

**La idea.** La Final se monta en golfdirecto a **dos rondas**. La primera es ficticia: a cada jugador
se le importa un resultado cuyo neto es `par − golpes de ventaja`. La segunda es la que se juega.
golfdirecto suma las rondas en la vista **«Totales»** de Resultados, así que la clasificación en directo
del día ya sale con la ventaja aplicada. A Álvaro solo le hace falta pasar después el resultado de la
segunda ronda para cargarlo en el repo.

### Lo que se midió

| | Resultado |
|---|---|
| El organizador escribe golpes a mano en Resultados | **No se puede**, ni con el torneo en marcha. Los golpes solo entran por la tarjeta digital o por importación |
| Importar resultados desde fichero | **Sí**: Jugadores → Opciones → **Sólo resultados** (`/player/import/results`). Enseña una vista previa (actual/nuevo por jugador) antes de aplicar |
| Formato del fichero | La plantilla oficial de jugadores, `import-player-template-es.xlsx` (Jugadores → Opciones → Cargar archivo → Plantilla): `Licencia`, …, `h1`…`h18`. Con otras columnas da «Plantilla incorrecta». Basta rellenar `Licencia` y `h1`…`h18` |
| Importar sin enviar tarjetas, con Live Scoring apagado y el torneo en «Programado» | **Sí**, se guarda |
| Que salga en la clasificación | Solo cuando el jugador tiene **salida** y su tarjeta está **Abierta o Finalizada**. Crear la salida y finalizar la tarjeta no manda nada |
| Añadir ronda | Configuración → Añadir ronda. Recomienda tener la ronda anterior **Finalizada**. Al crearla ofrece **«importar jugadores desde una jornada anterior… acumularán su resultado»**: copia a todos (3 de 3, 0 omitidos, 0 correos) |
| Configuración por ronda | Cada ronda tiene la suya. Medido: ronda 1 con procesable, Live Scoring, tarjeta online y jugador marcador **apagados**; ronda 2 con todo **encendido**. Solo la ronda 2 enseña «Solicitar procesado» |
| Acumulado | Vista «Totales»: R1 61/62/62 + R2 72/66/70 → −11, −16, −12, ordenado por el total |

**Lo que manda correos.** Solo **Horarios → Live Scoring → Enviar tarjetas** (pide confirmación: «se
enviarán las tarjetas de todos los jugadores por email»). En el primer torneo de prueba se usó una vez;
en el segundo, que es el proceso bueno, no.

### Proceso para la Final

1. **Crear el torneo** (ronda 1): Santander, amarillas y rojas, individual stroke play, **sin
   procesable**; en Live Scoring, **todo apagado**; inscripción online **activada**, para que los
   socios se apunten aquí.
2. **Al cerrar la inscripción**, leer el hándicap de juego de cada inscrito en la ronda 1 y generar el
   fichero con `herramientas/golfdirecto_ronda_ventaja.py`: bruto = `par + hándicap de juego −
   ventaja`, repartido hoyo a hoyo. La ventaja sale de la general (`clas_matrix_<año>.json`).
3. **Importarlo** en Sólo resultados y revisar la vista previa: un bruto por jugador, que cuadre.
4. **Crear una salida** con todos (da igual cuál: es la ronda ficticia) y poner su tarjeta en
   **Finalizada**. Pasar la ronda 1 a **Finalizado**.
5. **Añadir la ronda 2**: misma fecha y campo, **procesable**, Live Scoring, tarjeta online y
   **jugador marcador encendidos**. Aceptar «importar jugadores desde la jornada anterior» → Ronda 1.
6. Salidas de la ronda 2 y, el día de antes, **Enviar tarjetas** de la ronda 2.
7. Comprobar en Resultados → Totales que cada uno sale con su ventaja antes de jugar.

### Decidido por Álvaro (2026-12-04)

- **La inscripción solo se abre en la ronda 1.** La 2 copia la lista al crearla. Quien se apunte
  después de crear la 2 habría que añadirlo a mano en las dos.
- **El socio verá de la ronda 1 todos los datos que se importen** (una vuelta de 60 y pocos golpes),
  y se da por bueno.

### Fechas de cada ronda

Cada ronda tiene su **día y hora de comienzo** en su propio formulario. En la prueba, la ronda 1 se
creó con el día que propone el formulario (el siguiente, 05/12) y, al añadir la 2, golfdirecto
propuso el día después (06/12), editable. **Que las dos rondas vayan el mismo día no está probado.**
Lo seguro es poner la ronda 1 en un día anterior a la Final (por ejemplo, el del cierre de la
inscripción).

### Riesgo sin medir

- **El hándicap de la ronda 1 no se debe actualizar después de importar.** El neto ficticio es bruto −
  hándicap de juego. Si alguien pulsa «actualizar hándicap» en la ronda 1, cambia su neto y con él la
  ventaja. Si hay que actualizar, se hace **antes** de generar el fichero, o se regenera e importa otra
  vez.

### Preguntas obligatorias en la inscripción

Los **productos** de la inscripción (Inscripciones → Productos → Añadir → «Otro producto») solo tienen
nombre y cantidad; con el cobro desactivado no hay forma de hacerlos obligatorios. **Medido el
2026-12-04 en el formulario de la Final, sin finalizar la inscripción**: en el paso «Inscripción» el
producto sale como un **interruptor apagado**, y se llega al resumen y al botón «Finalizar» sin
marcarlo. Para obligar a contestar algo se usa
**Inscripciones → Diseño → Añadir**: un campo personalizado de tipo «Lista de opciones» (una opción
por línea) con **Obligatorio** activado. Así se pregunta en la Final si se quedan al cóctel. «Equipo
obligatorio» está en Inscripciones → Avanzado.

### Dónde se ven los inscritos y sus respuestas

Medido el 2026-12-04 con la inscripción real de Álvaro en la Final:

- La inscripción por la web **añade al jugador a la lista de jugadores** del torneo, con su equipo.
- **Inscrip. (online)** lista las reservas. Al abrir una se ve el localizador, el estado
  («Confirmada»), las respuestas a los campos personalizados («Cóctel Navidad: Sí, me quedo»), el
  equipo y los datos de contacto, con los botones de reenviar y cancelar la inscripción.
- **Exportar a Excel**, en esa misma pantalla, da `<torneo> - Inscripciones.xlsx` (hoja `Booking`)
  con licencia, hándicap, nombre, contacto, **DNI** (vacío si no se pide), equipo, hoyo y hora,
  estado, localizador y **una columna por cada campo personalizado**, con el prefijo `D - ` (`D -
  Cóctel Navidad`). De aquí sale el número del cóctel para el campo, y será la base del Excel de
  inscritos de la app (ver [`organizacion-2027.md`](organizacion-2027.md)).
- **Con inscritos, no se renombra una pregunta.** La respuesta va ligada al nombre del campo: al
  cambiar «Cóctel Navidad» por «Cena Navidad» en la Final, la inscripción que ya estaba hecha se quedó
  sin respuesta en la columna nueva (medido el 2026-12-04 en el Excel de inscripciones). Si hay que
  cambiarla, los ya inscritos tienen que volver a contestar.
- **Una inscripción a medio hacer bloquea unos minutos.** Si alguien llega al resumen y no pulsa
  «Finalizar», al volver a intentarlo golfdirecto dice «Ya está inscrito o en proceso de inscripción…
  debes esperar unos minutos». Pasó al recorrer el formulario para probarlo, y luego se le quitó solo.

### Leer las inscripciones como organizador desde el Worker · **medido el 2026-12-05**

> **Corrección del mismo día.** Las rutas de abajo, sacadas solo del JavaScript, **estaban mal**: con
> sesión, `/api/v2/booking`, `/api/v2/client/...` y `/api/v2/organizer/...` dan 404 (una página HTML).
> Lo bueno se midió registrando las llamadas de un Edge en el que Álvaro entró en el área de
> organizador, y comprobándolo después desde el Worker (`wrangler dev --remote` con la ruta de
> diagnóstico `/diag/golfdirecto/<id>`, que solo existe con `DIAGNOSTICO=1` y devuelve la forma de las
> respuestas, sin valores). Con la Final (`6b12fb960becdadb32a85a2d`):
>
> 1. **Entrar**: `POST /api/v2/public/user/login` con `{email, password, rememberMe}` → 200 y cookie
>    `connect.sid` (la de `/public/user/login`, sin `/api/v2`, no vale).
> 2. **El club**: `GET /api/v2/user/client?limit=5` → uno, «Cuartillos Club de Golf»,
>    `695f774869f4f8374d4fd605`. Las llamadas de organizador llevan ese id en la cabecera **`client`**.
> 3. **Base de organizador: `/api/v2/consumer/`** (no `client` ni `organizer`):
>    - `GET consumer/player?game=<id>` → los 9 jugadores: `license`, `firstName`, `surname` (nombre
>      federativo), `hcpExact`, `hcpGame`, `team.name`, `booking` (estado de su inscripción).
>    - `GET consumer/booking?game=<id>` → 10 inscripciones (9 `confirmed` y 1 `cancelledByOrganizer`).
>    - `GET consumer/booking/<id>/detail` → contacto, equipo, nombre federativo y
>      **`formInputValues`** `[{type, name, value}]`: **las respuestas a las preguntas** (2 en la Final:
>      cena y DNI). `consumer/booking/detail?booking=` da 404.
>    - `GET consumer/export/booking/xlsx?game=<id>` → **el Excel de inscripciones** (200, 22.335 bytes).
>    - El Excel de jugadores que exportó Álvaro: `consumer/export/player/xlsx?game=&day=`.
>
> **En uso desde el 2026-12-05** en `GET /comite/inscritos/<id>` del Worker (con clave del comité):
> jugadores de `consumer/player` cruzados por licencia con el Excel de inscripciones, que el Worker
> abre él mismo (`leerXlsx`). De ahí salen el DNI (la columna que tenga valor de las que llevan «DNI»)
> y las respuestas `D - …`. Con la Final: 9 de 9 cruzados, **7 con DNI** y «Cena Navidad» con 9 «Sí, me
> quedo». **El Excel trae también las inscripciones canceladas, con la misma licencia**: hay que
> descartarlas por la columna `Estado` («Cancelada (organización)»). La primera versión no lo hacía y
> daba 6 con DNI y 1 sin cena (la cancelada de Álvaro pisaba a la buena).
>
> Columnas del Excel (medidas): `Licencia | Hándicap | Nombre | Apellidos | Email | Teléfono | DNI |
> Equipo | Hoyo | Hora | Semana (1-7) | Turno (1-2) | Estado | Pago | TPV | Fecha | Total | Localizador
> | Origen | Inscripción | D - Cena Navidad | D - DNI | Publicidad | Comentarios`. La columna fija `DNI`
> va vacía en todas: el DNI está en `D - DNI`, la pregunta personalizada.
>
> **Corrección del mismo día: los 9 tienen DNI.** Dos inscripciones salían con `D - DNI` vacío en el
> Excel. Descartado que la pregunta no fuera obligatoria (Álvaro lo vio marcado en Inscripciones →
> Diseño), que se inscribieran antes de serlo (21:26 y 22:36, entre otras con DNI; la primera con DNI
> es de las 20:13) y que las diera de alta un organizador (todas `Origen` web). En el detalle de la API
> (`consumer/booking/<id>/detail`, `formInputValues`) **las 9 tienen DNI**; dos con 10 caracteres y 9
> sin espacios: llevan un espacio de más, y por la hora son las dos vacías del Excel (la API va en UTC).
> Conclusión: **la exportación a Excel deja vacía la respuesta que lleva espacios alrededor** (deducido
> por la coincidencia; el XML del Excel no se ha mirado). El Worker completa con el detalle de la API a
> quien le falte algo en el Excel: con la Final, 2 completados, 9 de 9 con DNI y cena.
>
> **Ojo con el límite del plan gratuito de Workers: 50 llamadas salientes por petición.** Leer el
> detalle de cada inscripción son 4 + N llamadas; con más de unos 45 inscritos no cabe. El Excel son 4
> en total: es la vía buena para torneos grandes.

Lo que sigue es lo que se leyó primero en el JavaScript, antes de medir; se conserva por la corrección.

Álvaro quiere que el Worker lea las inscripciones con DNI y respuestas cuando lo pida el comité, en
lugar de subir el Excel a mano. **Leído en el JavaScript público de la web de golfdirecto** (su
aplicación, bajada sin sesión y sin ejecutarla), no probado con una cuenta:

- **Inicio de sesión**: `POST https://www.golfdirecto.com/public/user/login` con
  `{email, password, rememberMe}`. No hay token en cabecera: la sesión queda en una **cookie**, que el
  navegador manda en las llamadas siguientes (cierre: `GET /user/logout`).
- **Lista de inscripciones de un torneo**: `GET /api/v2/booking?game=<id>` (con `waitingList=1`, la
  lista de espera). Es la que pinta «Inscrip. (online)»; devuelve JSON.
- **El Excel**: `GET /api/v2/export/booking/xlsx?game=<id>`, el mismo `<torneo> - Inscripciones.xlsx`
  de arriba. Detalle de una: `GET /api/v2/booking/detail?booking=<id>`.

Sin medir: si el inicio de sesión desde un servidor funciona igual que desde el navegador (captcha,
segundo factor, bloqueo por muchas entradas), qué campos trae el JSON de `booking` y si incluye las
respuestas `D - …` y el DNI, y cuánto dura la cookie. Se mide con la cuenta y la contraseña puestas
como secretos del Worker (`GD_USUARIO`, `GD_CLAVE`), nunca en el repo.

**Decidido por Álvaro el 2026-12-05: se usa su cuenta de golfdirecto**, porque el club no tiene una
cuenta genérica. Revisable si se crea una del club: entonces se cambian los dos secretos y se le
quita al Worker el acceso con la cuenta personal. El Worker solo hace lecturas (`GET`) con ella.

### Clonar un torneo

Configuración → Clonar torneo pregunta si se clona también la inscripción. Abre el formulario de
crear ya relleno, y no guarda nada hasta «Crear torneo». Trae equipos, texto de información,
inscripción y productos del original.

### Borrar un torneo

Configuración → **Eliminar**, que **solo aparece con el torneo en «Programado»** (en marcha o
finalizado hay que cambiar antes el estado). En un torneo a varias rondas, **borra solo la ronda en la
que se está**: el 2026-12-04 hubo que borrar la ronda 2 y después la 1. Pide confirmación («esta
acción no puede deshacerse»). Los dos torneos de prueba se borraron así; la lista quedó en los 11
torneos de antes.

## Pendiente

- La Final (T11, Santander, 19/12) aún no tiene `urlGolfDirecto` en el calendario. Cuando la tenga,
  probar con ella las salidas consecutivas (en el T10 fueron a tiro).
- No medido: si `card` trae las partidas antes de que el organizador publique las salidas, o vacío.

## Contactos del club (medido el 2026-12-08, con la cuenta de organizador)

`GET /api/v2/consumer/contact?page=&limit=&sort=-updatedAt` (cabecera `client`) da los 48 contactos del
club: hándicap en `federated.hcpExact` y licencia en `federated.license`; `updatedAt` es la ficha, no el
hándicap. `GET /api/v2/consumer/contact/<id>/history`: torneos del contacto con su hándicap en cada ronda.
Para qué se mide y qué se sacó (fuente del hándicap semanal): [`fuentes-rfeg.md`](fuentes-rfeg.md),
«Prueba con el Worker». Ruta de diagnóstico `/diag/contactos`, solo con `DIAGNOSTICO=1` en local.

## Ritmo de juego (medido el 2026-12-06, con la cuenta de organizador)

golfdirecto tiene un **reloj de ritmo** por torneo y **sí guarda lo que pasa en la vuelta**. Llamadas de
organizador (sesión del Worker, `GD_USUARIO`/`GD_CLAVE`), encontradas en el código de su web:

| Llamada | Qué trae |
|---|---|
| `GET /api/v2/consumer/game/<id>/pace-of-play` | Minutos previstos por hoyo y totales, umbrales (`onTime` 5, `warning` 15, `alert` 25 min de retraso), turnos, y **por partida**: salida, tee, hoyo en curso, `enteredHoleAt`, `expectedEndAt`, `finishedAt`, `delay` (minutos), `status` (p. ej. `warning`), `holeMinutes` (**minutos en cada hoyo**) y sus jugadores |
| `GET /api/v2/consumer/game/<id>/player/total-play` | Excel por jugador: licencia, nombre, sexo, HCP, barras, hoyo de salida, hora, fin y **tiempo total** |
| `GET /api/v2/consumer/client/<cliente>/game/<id>/card/list` | Lista de partidas |
| `GET /api/v2/public/pace-of-play/<shareKey>/game/<id>` | La misma vista, pública, si el organizador genera un enlace para compartir |

Las horas vienen en UTC. **T10 de Layos (28/11, a tiro a las 9:00):** previsto 290 min (4 h 50) y fin a
las 13:50; las cinco partidas acabaron entre las 13:58 y las 14:14, con **8 a 14 minutos de retraso**
(todas en `warning`) y entre 4 h 57 y 5 h 04 de vuelta. Media real 302 min. Hoyos más lentos frente a lo
previsto: el 4 (par 5, 21,0 min frente a 18), el 3 y el 6 (18,5 y 18,0 frente a 16); los pares 3, por
debajo. **La Final ya tiene el ritmo configurado: 270 min (4 h 30).**

Cómo se midió: ruta `/diag/ritmo/<id>` del Worker, que solo responde con el secreto temporal
`DIAG_TOKEN` en la cabecera `X-Diag` y devuelve la forma de las respuestas y solo campos de tiempo (los
nombres y licencias se tachan). El secreto se creó para medir y **se borró al terminar** (la ruta da 404).
Para volver a usarla: `npx wrangler secret put DIAG_TOKEN` desde `worker/` y borrarlo después.

**En la app (desde el 2026-12-06):** el Worker sirve `GET /ritmo/<id>` (público, solo tiempos y los
nombres del club de cada partida; caché de 1 día si el torneo está jugado) y la ficha de cada torneo
jugado con enlace de golfdirecto enseña la sección **«Ritmo de juego»**: previsto, media real, retraso
medio, cada partida con su duración y retraso (en tiempo / aviso / alerta según los umbrales de
golfdirecto), los hoyos donde más se perdió y los minutos por hoyo frente a lo previsto. Hay datos del
T4 al T10 de 2026; en T4, T5 y T8 no hay tiempo previsto ni retraso, solo duraciones. Los torneos a
dos vueltas (T7: `dobleVuelta`, `urlGolfDirectoR1/R2`) tienen una partida de golfdirecto por ronda: el
Worker reconoce las dos (devuelve `ronda`) y la ficha enseña un «Ritmo de juego» por vuelta.

**Tiempo perdido con la partida de delante** (Álvaro, 2026-12-06: no debería pasar de 15 min en la vuelta):
duración propia − duración de la partida de delante. La de delante: en sucesivas, la anterior por el mismo
tee; a tiro, la anterior del mismo tee si la hay o la que salió a la vez del hoyo siguiente. Si no hay
comparación limpia (hueco delante, o una tanda posterior por ese hoyo que se mete en medio, como en el T4
y el T6), no se mide: con salidas mezcladas la diferencia de duraciones sale sesgada.
**Correcciones (Álvaro, 2026-12-06):** una partida de 4 no se compara con una de 3 que lleva delante,
porque la de 3 va más deprisa sin que nadie sea lento (en salidas sucesivas las de 3 salen primero: T5
10:10, T6 9:40, T9 11:50 salían con +16, +5 y +16). La primera partida no tiene a nadie delante y
se mide contra el tiempo previsto de golfdirecto (en sucesivas y si hay previsto; es su retraso), con el
mismo máximo de 15 min; si fue más rápida que lo previsto, la segunda se compara con lo previsto, no con ella.
Lo mismo en el ranking del comité.

**Cómo fue el torneo (desde el 2026-12-06, público).** La ficha del torneo jugado cruza las tarjetas
(`tarjetas_<año>.json`: neto `n` y par `p` de cada hoyo) con el ritmo: hora de salida + minutos de cada
hoyo desde el tee de salida (a tiro, cada partida empieza por el suyo) da la hora a la que cada partida
acabó cada hoyo. En cada uno de esos momentos se ordena a los socios clasificados por neto acumulado
respecto al par de los hoyos jugados. A dos vueltas, la 2ª empieza con el resultado de la 1ª. Si
golfdirecto no tiene los minutos de algún hoyo (6 partidas de 2026), lo que falta hasta la duración se
reparte entre esos hoyos. Si al final hay empate, se nombra al ganador oficial («gana en el desempate»).
Encima, un gráfico con los 5 primeros finales (neto respecto al par, bajo par arriba; paleta categórica
validada) que mueve la barra y la tabla al tocarlo.

**Jugadores lentos (solo comité, desde el 2026-12-06).** Idea de Álvaro: uno a uno no se puede medir,
pero sí ver en qué partidas está cada uno. Dato elegido: la **pérdida frente a la partida de delante**,
porque la duración o el retraso cargan a todas las partidas de detrás con la lentitud de una. Los
negativos cuentan 0 (no se puede adelantar a la de delante; si tardó más, se retrasó por otra cosa:
en el T4 y el T6 la partida del 18 se encuentra en el 1 la tanda posterior). A cada jugador se le suma
la pérdida de sus partidas, y un modelo (mínimos cuadrados con ridge, λ = 1) reparte la de cada
partida entre sus jugadores aprovechando que las partidas cambian de un torneo a otro. Lo calcula el
Worker en `GET /comite/ritmo?temporada=AAAA` (con clave) y lo enseña «Comité → Ritmo de juego por
jugador», con la media y la media **sin su peor vuelta** (sensibilidad: si baja mucho, está arriba por una
sola partida). Con 2026 (33 partidas medibles, 3 a 7 por jugador) se ve una señal en los dos primeros y
poco más: es indicio de quién va en las partidas que se retrasan, no prueba de quién es el lento.


## Exportar resultados (desde 2026-12-15)

Leído del código de la web de golfdirecto (pantalla «Clasificación» del organizador, `GameRankingEntry`):
con la sesión de organizador y la cabecera `client`,

| Llamada | Qué da |
|---|---|
| `GET /api/v2/consumer/export/score/player/xlsx?game=&category=&view=` | Una fila por jugador: `Pos`, `Licencia`, `HCPE`, `HCPG`, `Estado`, `Res. Total`… y cada hoyo. Es el **«Resultados HANDICAP/SCRATCH»** que lee `cargar_torneo.py` |
| `GET /api/v2/consumer/export/score/ranking/entry/xlsx?…` | La tabla de la clasificación (`Pos`, `Total`, `HCE`, `HCJ`, rondas) |
| `GET /api/v2/consumer/export/score/group/xlsx?…` | Por partida (al T10 le dio 500) |
| `GET /api/v2/consumer/export/player/xlsx?game=&day=` | **«Jugadores»**: tarjeta hoyo a hoyo, licencia, equipo (y correo y teléfono: a `privado/`) |

`category` es el `_id` de una categoría del torneo (en `public/game/<id>/active` → `categories`; scratch es
la de `scoreMode: 'gross'`). `view`: `day` (la ronda) o `acc` (acumulado de rondas, el de la Final).
El Worker lo sirve en `/comite/resultados/<id>?que=jugadores|handicap|scratch&vista=day|acc`
(`formato=clasificacion` para la tabla). `herramientas/bajar_resultados.py` deja los Excel con los
nombres que busca `cargar_torneo.py`.

## Crear las partidas (salidas) desde el Worker (2026-12-17)

Álvaro pidió crear las partidas de la ronda 1 de la Final sin pasar por la web. **La única escritura en
golfdirecto** que hace el Worker: `POST /comite/partidas/<id>`, con clave del comité. Cuerpo:
`{partidas: [{hora, tee, jugadores: [nombres como en la app]}], aplicar, referencia}`.

- **Sin `aplicar: true` solo simula**: casa cada nombre con un inscrito (`casar`, como la foto pública) y
  devuelve lo que mandaría. Con `referencia` (otro torneo) enseña los campos de una partida guardada por
  su web, para copiar la forma.
- **Se niega** si el torneo ya tiene partidas, si un nombre no casa o sale dos veces, o si queda algún
  inscrito sin partida.
- **La llamada** es la del formulario «Crear partida» de su web (leída en su JavaScript):
  `POST /api/v2/consumer/card?game=<id>` con `{teeNumber, teeTime (UTC), players: [{_id}], groups: []}`,
  una por partida. Con los jugadores como texto suelto responde 400 («each value in players must have a
  valid id»). El asistente de su web (`POST /card/wizard`) no sirve: ordena por su ranking o por hándicap
  y no sabe de nuestras excepciones (`primeraPartida`, `vaCon`).
- Las partidas se calculan con `ordenSalidas` de `app.html` (las provisionales de la ficha) y se mandan
  con un guion corto; así se hizo con la Final: 8 partidas desde las 11:00 cada 10 minutos, leídas de
  vuelta y comprobadas.
- **No hay ruta para borrar o cambiar partidas**: eso se hace en la web de golfdirecto.

## La ronda ficticia de la Final desde el Worker (2026-12-17)

Los pasos 2 a 4 del «Proceso para la Final» se hicieron sin la web, con dos rutas del comité que **solo
sirven para la ronda de inscripción de una Final del calendario** y que, sin `aplicar: true`, solo enseñan:

- `POST /comite/importar-resultados/<id>` `{xlsx: base64}`: sube el fichero (`/api/v2/user/upload/file`),
  pide la vista previa (`/consumer/import/player/results/upload-file`, actual y nuevo por jugador) y, al
  aplicar, la confirma (`…/results/finish`: 31 actualizados). Con `{plantilla: true}` devuelve las columnas
  de la plantilla vigente: **el 2026-12-17 ya llevaba «Partida (num)» antes de «Observaciones»** y con la
  vieja golfdirecto respondía «Old players file» (código 112). `golfdirecto_ronda_ventaja.py` ya la usa.
- `POST /comite/finalizar-ronda/<id>`: cada tarjeta a `finished`
  (`/consumer/game/<id>/tee-sheet/board/status {card, status}`) y el torneo a `finished`
  (`/consumer/game/<id>/status {status}`).
- **No se toca nunca** `/game/<id>/online-card/send-by-email` («Enviar tarjetas»), ni el procesado, ni
  la actualización de hándicaps. Tras aplicar: `emailCardsCount` 0, `__rfegRequestStatus` null, Live Scoring
  apagado y `hcpUpdatedCount` 0.
- **El scratch acumulado de golfdirecto queda falseado** (suma los brutos ficticios): el scratch de la Final
  sale solo de la ronda 2.
- `POST /comite/anadir-ronda/<id>` (con la ronda de inscripción de la Final): crea la ronda 2 y le importa
  los jugadores de la 1. La ronda que propone su web sale de `GET /consumer/tournament/<t>/game/<g>/isolated`
  (con fecha el día siguiente y todo apagado); se cambia la fecha a la de la ronda 1 y se encienden
  `isRfegProcessable`, `liveScoring.isEnabled`, `liveScoring.onlineCardEnabled` y `liveScoring.isMarkerEnabled`,
  y se crea con `POST /consumer/tournament/<t>/game`. Esa ronda trae campos de solo lectura que el alta
  rechaza («Unknown property name», código 19: `status`, `order`, los `__…`, los datos del club…): el Worker
  quita exactamente los que señala golfdirecto y reintenta (un 400 de validación no crea nada). Después,
  `/consumer/import/player/previous/availability` y `/consumer/import/player/previous` con las opciones
  disponibles (`teeTimes`, `team`, `country`): se traen jugadores, partidas y equipos. Hecho el 2026-12-17:
  31 jugadores, 8 partidas, 0 omitidos. Si la ronda 2 ya existe, la simulación enseña su configuración.
- **Enviar algo a los jugadores (`POST /comite/enviar-tarjetas/<id>` o cualquier aviso) solo con el OK expreso de
  Álvaro para ese envío** (2026-12-18, `CLAUDE.md`). Cambiar partidas o equipos sí, si lo pide; notificar, no.
- `POST /comite/torneo-hcp` (2026-12-20, plan B de hándicaps): `{paso:'crear'}` clona la configuración del último torneo
  jugado (`GET /consumer/game/<id>` → `POST /consumer/game`, quitando lo que golfdirecto rechaza) con nombre «Hándicaps
  socios…», `privacy.privacy` `hidden`, no procesable, sin inscripción, live scoring ni tarjetas en línea, sin equipos;
  `{paso:'importar', game}` mete la lista de contactos «Cuartillos <año>» (`POST /consumer/player/import/contact`
  `{gameId, tagIds}`, `?commit=true` para aplicar); `{paso:'hcp', game}` llama a `GET /consumer/rfeg/hcp-update?game=` y
  relee los contactos (`leerHandicaps`). `importar` y `hcp` solo aceptan un torneo cuyo nombre empieza por «Hándicaps».
  Creado el `6b27919f663462e5000549ab` y **borrado el 2026-12-21**: aunque esté oculto, a los socios importados les sale
  en su app de golfdirecto como próximo torneo. Desde entonces: `{paso:'borrar', game}` (`DELETE /consumer/game/<id>`) y
  **`{paso:'todo', aplicar:true}`**, que crea, importa, actualiza, relee los contactos y borra en una sola llamada (lo
  normal para refrescar el hándicap de todos los socios). **Lo lanza solo el cron de lunes y viernes** desde el
  2026-12-25 (`refrescoProgramado`; las peticiones internas del cron se reconocen como organizador «cron»).
- `POST /comite/actualizar-hcp/<id>`: «actualizar hándicap» **solo en la ronda 2** de la Final (se niega con la
  ronda de inscripción, cuyo hándicap sostiene la ventaja). Su web usa `POST /consumer/player-lookup/hcp-update`
  (paginada, de 3 en 3) si el club tiene ese servicio; el nuestro no (responde «Access denied», código 24, sin
  tocar nada), así que va por `GET /consumer/rfeg/hcp-update?game=<id>`, que consulta la RFEG. Cada ronda tiene
  sus propios jugadores (ningún identificador en común), así que no afecta a la 1. Devuelve quién cambió,
  comparando antes y después. Hecho el 2026-12-18: 3 cambios, 28 al día.

## Lista de torneos del club y precios (2026-12-25)

`GET /comite/gd-juegos` (clave del comité, solo lee; `?page=n` trae los 50·n últimos) lista los torneos del club en
golfdirecto: id, nombre, fecha, campo. golfdirecto rechaza `page` en `/consumer/game`: solo `limit` y `sort`. El
precio del green fee no está en ningún campo propio (`booking.priceForGeneral` es 0): va en el texto de información
del torneo (`microsite.information`, «PRECIO GF: …»), que da la API pública `/api/v2/public/game/<id>/active`.
Así se completaron los precios de 2026 en `datos/calendario.json`.
