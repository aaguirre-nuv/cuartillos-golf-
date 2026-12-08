# Fuentes de datos de la RFEG · hándicap y vueltas de los socios

**Medido el 2026-10-20.** Exploración para el frente nuevo de **evolución semanal de forma y hándicap
de cada jugador**, pensado como ayuda para seleccionar a quién llevar a la CSC (ver
[`reglamento-csc-2026.md`](reglamento-csc-2026.md) §15, donde quedó apuntado separar **forma** e
**implicación** para 2027). Todavía no hay diseño aprobado: esto es qué fuentes hay, qué dan y, desde el
**2026-12-08**, cuáles se pueden usar y el diseño propuesto (al final).

## Lo que había · dos flujos de Power Automate Desktop, abandonados

Álvaro tenía dos flujos de PAD que recorrían las licencias de `Jugadores.xlsx` y volcaban a Excel.
El texto de los flujos se pegó en `docs/Untitled-1.txt` y `docs/Untitled-2.txt` (2 y 4 MB, con
capturas de pantalla de los controles y el usuario de la web; **no se suben al repo**). Las salidas
viven en OneDrive, `Golf\Cuartillos\Comité Dirección\Jugadores\`:

| Flujo | Página | Salida | Última ejecución |
|---|---|---|---|
| Todas las vueltas («FichaJugador») | `http://82.223.130.155:6050/Ficha_Actividad.aspx` → `Ficha_Actividad_Results.aspx?sLic=<licencia>&sNom=` | `Vueltas.xlsx`, ~3.300 filas, formato EGA antiguo (HCP inicial, de juego y final por vuelta), licencia en la columna 15 | 2024-03-16 |
| Últimas 20 · hándicap mundial («HandicapMundial») | `http://82.223.130.155:6050/handicap.aspx`, botón «Consultar Hcp Mundial» → `handicap_resul_mundial.aspx?sLic=<licencia>` | Carpeta `HandicapMundial\`: `HandicapMundial.xlsx` (20 últimas), `Diferenciales.xlsx`, `NivelJuego.xlsx`, `Ajustes.xlsx`, `RBA.xlsx` y `Handicap actual.xlsx` (histórico de hándicap por fecha desde 2025-02-09) | 2025-11-23 |

El segundo flujo llegaba a `handicap.aspx` desde la web antigua de la RFEG: `rfegolf.es` →
Servicios → **Área del Jugador**. Ese camino antiguo ya no existe: `PaginasServicios/areadeljugador.aspx`
redirige a la portada nueva.

## Lo que hay hoy · medido el 2026-10-20

### Servidor antiguo `82.223.130.155:6050` («Área del Jugador», ASP.NET 2.0)

Sigue en pie, por HTTP y sin dominio. Muestra los errores completos del servidor.

| Página | Resultado | Qué significa |
|---|---|---|
| `handicap.aspx` → «Consultar» → `handicap_resul.aspx?sLic=` | **200, funciona sin sesión** | Nombre, licencia, hándicap exacto, fecha de última modificación y estado. Probado con `CME6628917` (Álvaro): **7.3, modificado el 13/9/2026**, que cuadra con el buscador nuevo |
| `handicap.aspx` → «Consultar Hcp Mundial» → `handicap_resul_mundial.aspx?sLic=` | **500, error de compilación del servidor** (`handicap_resul_mundial` no concuerda con su `inherits`) | Es la página de las 20 últimas vueltas. **Está rota en su lado**, no por cómo se pregunta |
| `Ficha_Actividad.aspx` y `Ficha_Actividad_Results.aspx` | **500**, `InvalidCastException` convirtiendo `""` a `Long` en `LicenciaUsuario(idCliente)` | Pide el identificador del **usuario con sesión iniciada**, que no hay. El flujo arrancaba con usuario `aaguirre` y no borraba cookies: **hipótesis** de que funcionaba con la sesión abierta en el navegador |

**Riesgo:** es una aplicación antigua, publicada por IP, con una página ya rota. No hay que construir
nada que dependa de ella sin contar con que desaparezca.

### Web nueva `rfegolf.es` · buscador público de hándicap

La página `https://rfegolf.es/aprende-mejora/consulta-handicap` usa por debajo una API **pública y sin
sesión**:

```
GET https://rfegolf.es/wp-json/handicap-search/v1/search?q=<licencia o nombre>&size=<n>
```

Configuración de la página: mínimo 5 caracteres, máximo 20 resultados. Devuelve JSON con, por
jugador: `guid_licence`, `full_name`, `competition_name`, `club_title`, `federation_title`,
**`handicap`**, **`date_hdc_updated_at`**, `level_code`, `enum_gender`, `is_professional`, `id_ref`.

- **Da el hándicap actual y la fecha de su último cambio, no las vueltas.**
- **Busca por nombre o licencia, no por club**: `q=CUARTILLOS` devolvió 2 jugadores de otros clubes
  cuyo nombre casaba. **Y aunque buscara por club no serviría**: no todos los socios tienen la licencia
  por Cuartillos (Álvaro, 2026-10-20). La lista sale de nuestro maestro, por licencia.

### `app.rfegolf.es` · «MIGOLF», con sesión

Según el texto de la propia página de consulta, con sesión se ve el **historial de las últimas vueltas,
el promedio de las mejores y la evolución**, de **los datos de uno mismo**. **No medido**: si desde ahí
se pueden ver las vueltas de otro jugador. El inicio de sesión lo tendría que hacer Álvaro.

## Lo que queda abierto

- **H1 · DESCARTADA COMO VÍA el 2026-12-08, por decisión y no por evidencia.** No hay hoy una fuente
  **pública** de las **vueltas** de otros jugadores: la del servidor antiguo está rota y la web nueva sin
  sesión solo da el hándicap. **Álvaro, 2026-10-20:** *«he visto y extraído las vueltas de todos… sin
  problema»*. El paso siguiente que se había apuntado era iniciar sesión en MIGOLF y mirar si desde ahí
  se llega a las vueltas de otra licencia. **Ya no se hace** (ver la decisión de abajo). Queda **sin
  medir**, y así se queda, si MIGOLF o `api.rfegolf.es` lo permiten: no se prueba.
- Con lo medido sí es posible, sin sesión, una **foto semanal del hándicap** de cada socio desde el
  buscador nuevo, enlazada con el histórico que ya hay (`datos/handicaps.json` desde 2018 y
  `Handicap actual.xlsx` desde 2025-02).

## Decisión del 2026-12-08 · solo fuentes legítimas

Tomada por Álvaro en la sesión de `golf-dashboard`, y trasladada aquí por esa sesión el mismo día.

**No se usan credenciales personales de la RFEG para leer datos de otras licencias.** Álvaro tiene
acceso con las suyas a `api.rfegolf.es` / MIGOLF (lo usa el Worker `golf-personal` de `golf-dashboard`),
pero ese acceso es para **los datos de uno mismo**. No se usa para leer vueltas de otros socios **ni se
prueba si la API lo permite**. La línea, en palabras de Álvaro: *«sin infringir ningún bloqueo»*.
Reconsiderar solo si la RFEG ofrece al club una vía oficial (fuente 3).

Fuentes que sí valen, por orden de prioridad:

| # | Fuente | Qué da | Condición |
|---|---|---|---|
| 1 | Buscador público de hándicap, `GET https://rfegolf.es/wp-json/handicap-search/v1/search?q=<licencia>&size=1`, sin sesión (medido el 2026-10-20) | Hándicap actual y fecha de su último cambio, una vez por semana | Por **licencia**, sacada de nuestro maestro (`datos/jugadores.json`), nunca buscando por club. Volumen bajo: los socios de la temporada, una llamada cada uno por semana y con pausa entre llamadas |
| 2 | Tarjetas hoyo a hoyo de los torneos de la liga (`datos/tarjetas_<año>.json`, de golfdirecto, donde estamos como organizadores) | Forma en **nuestras** competiciones | Ya están en el repo |
| 3 | Vueltas completas de un socio | Forma fuera del club | **Solo con su consentimiento**: que las exporte él desde MIGOLF o lo autorice por escrito; o que el club pregunte a la federación si hay una vía oficial |
| 4 | Histórico ya extraído en OneDrive (`Golf\Cuartillos\Comité Dirección\Jugadores\`: `Vueltas.xlsx` hasta 2024-03-16 y `HandicapMundial\` hasta 2025-11-23) | Punto de partida histórico | **Solo en el área del comité** (D1 con clave), **nunca en el repo ni en la parte pública de la app** |

Se empieza por **1 + 2**. Las fuentes 3 y 4 no entran en la primera fase.

## Diseño propuesto · pendiente de Álvaro (2026-12-08)

Propuesta de Claude, **sin aprobar**. Antes de cerrarla falta la pregunta que quedó sin contestar el
2026-10-20: **qué miró Álvaro y qué echó en falta la última vez que eligió a quién llevar a la CSC**.
La respuesta puede cambiar qué se enseña; no cambia de dónde salen los datos.

1. **Hándicap semanal (fuente 1).** Un *cron trigger* semanal del Worker (lunes de madrugada) recorre las
   licencias de los socios de la temporada en curso, pregunta al buscador público y guarda en una tabla
   D1 `handicap_semanal` (licencia, fecha de la foto, `handicap`, `date_hdc_updated_at`). Solo se guarda
   fila nueva si el hándicap o su fecha cambian. Un *endpoint* público del Worker devuelve la serie de
   un jugador: el hándicap ya es público en la RFEG. No depende de que nadie ejecute nada en su máquina.
   Alternativa: un guion `herramientas/handicap_rfeg.py` que añada a `datos/handicaps.json`; es más
   sencillo pero alguien tiene que lanzarlo cada semana.
   **Hueco a resolver:** `handicaps.json` va por **nombre**, no por licencia; para enlazar las dos series
   hay que casarlas por `jugadores.json` (nombre + temporada → licencia), y vigilar los cambios de
   licencia (caso de Carlos Maestro).
2. **Forma en la liga (fuente 2).** Calculada por `app.html` con las tarjetas, sin fichero aparte, como
   los récords. Medida base: **golpes respecto a su hándicap de juego** en cada torneo (`netoTotal −
   parTotal`), exacta con lo que guardamos. Encima, media de los últimos 3 y 5 torneos y tendencia. El
   **diferencial** del Sistema de Hándicap Mundial (comparable con el índice) sería mejor, pero necesita el
   valor de campo y el slope **del día**, y `campos.json` guarda los de hoy (en 2025:6 y en La Faisanera
   2025:9 y 2026:8 ya no coinciden): queda para un segundo paso, si se guarda la barra y su slope al cargar
   cada torneo.
3. **Dónde se ve.** En la ficha del jugador (`#/jugador`): una gráfica con el hándicap semana a semana
   (escalones) y, encima, un punto por torneo de la liga con sus golpes respecto al hándicap. La tabla
   comparativa para elegir convocados de la CSC **no se hace todavía**: está el freno sobre la sección
   CSC hasta definir su reforma (`rediseno-csc.md`). Cuando se haga, iría en el área del comité y
   separaría **forma** de **implicación**, como quedó apuntado en `reglamento-csc-2026.md` §15.

Preguntas para Álvaro, además de la de arriba: si el hándicap semanal se enseña a todos en la ficha del
jugador o solo en el área del comité; y si el *cron* del Worker le vale o prefiere el guion.

### Respuestas de Álvaro (2026-12-08)

- **Qué quiere para elegir:** el **nivel de juego en los torneos**, que el hándicap no enseña porque sale
  de las 8 mejores de las últimas 20. Preguntó si el buscador deja sacar las tarjetas que componen el
  hándicap: **no**. Lo medido el 2026-10-20 da solo hándicap y fecha de su último cambio, sin vueltas; las
  20 últimas solo se ven en MIGOLF con sesión, y para los datos de uno mismo (decisión de arriba).
- **Hándicap semanal:** visible para **todos**, en la ficha del jugador.
- **Frecuencia:** automática, **lunes y viernes**.

### Corrección · el buscador público responde 403 (medido el 2026-12-08)

Desde esta máquina, con `curl`, una sola llamada a
`/wp-json/handicap-search/v1/search?q=CME6628917&size=1` devuelve **403 de CloudFront, «Request
blocked»** (HTML, no JSON). La página `consulta-handicap` y `club-sitemap.xml` dan **200** en ese mismo
momento. Lo de «sin sesión, medido el 2026-10-20» de la tabla de arriba **ya no se puede dar por bueno**.

- **H2 · ABIERTA.** El 403 es una regla del cortafuegos de la RFEG contra clientes que no son la propia
  página (no navegador), y no algo pasajero. Lo que la falsearía: que la misma llamada vuelva a dar 200
  otro día desde la misma máquina, sin cambiar nada.
- **Objetivo fijado por Álvaro el mismo día:** *«lo que quiero es tener el histórico del hándicap de mis
  socios»*. Dice que la sesión de `golf-dashboard` tiene el proceso para acceder; se le ha preguntado
  cuál es (endpoint, identidad, si da histórico, si funciona hoy), con la condición de la decisión de
  arriba. **Respuesta de `golf-dashboard` (2026-12-08, leído en su código, HEAD `9f32d0b`):** allí **no
  hay ningún proceso para otras licencias**. Todo va con la cuenta de Álvaro en la RFEG
  (`POST api.rfegolf.es/auth/login?realm=FED`, `GET /users/me`, `GET /federated/<id>/games`), con sus
  secretos en el Worker `golf-personal`: da **sus** vueltas oficiales con diferencial y tarjeta hoyo a
  hoyo. Su histórico de hándicap no lo da la RFEG hecho: lo **recalcula** `build_handicap_history.py`
  con un Excel suyo (2008-2018) y sus vueltas (2010-2026). No usan el buscador `/wp-json/handicap-search`.
  Extenderlo a otros socios es el caso descartado por la decisión de arriba.
- **Histórico que ya hay en el repo (medido el 2026-12-08):** `datos/handicaps.json`, 2.479 filas de 56
  jugadores en 85 fechas, del 2018-07-29 al **2025-11-22**, todas `tipo: Fed`, **por nombre y sin
  licencia**; 52 de esas fechas son de torneo. Y cada tarjeta de `tarjetas_<año>.json` (2021-2026, 1.224)
  guarda el hándicap del jugador ese día y su licencia: es lo único de 2026. Todos los jugadores de
  `jugadores.json` (2020-2026) tienen licencia.
- **Cómo lo pide la página oficial (leído el 2026-12-08 en su HTML y en
  `handicap-search/assets/handicap-autocomplete.js?ver=1.3.0`):** el **mismo** endpoint,
  `GET /wp-json/handicap-search/v1/search?q=&size=` con solo `Accept: application/json`, **sin sesión ni
  nonce**. El JS trata un **429** («Demasiadas búsquedas seguidas. Espera unos segundos»): hay límite de
  ritmo pensado para personas. Así que el dato y la API son los mismos; lo que da 403 es **quién llama**
  (un cliente que no es el navegador), no qué se pide. Refuerza la H2.
- **Álvaro, 2026-12-08:** sin una forma de tener el hándicap **actual**, el histórico no le sirve; y el
  hándicap es público en la web oficial. Se le plantea la decisión de cómo consultarlo (respuesta de
  Claude del mismo día); hasta que decida, no se prueba nada más contra el endpoint.
- **Decisión de Álvaro, 2026-12-08 (después):** *«olvídalo… reconstruyamos el hándicap con los datos que
  tenemos… ninguno de la web»*. **Se abandona la fuente 1** (ni la consulta automática, ni la manual en
  la página, ni pedir permiso a la federación). Ver «Reconstrucción con nuestros datos», abajo.
- **Mientras esté abierta, la fuente 1 está en suspenso**: no se construye el *cron* ni se prueba a
  llamarla desde otro origen (el Worker), con cabeceras de navegador ni desde un navegador automatizado.
  Eso sería saltarse un bloqueo, que es justo la línea que puso Álvaro.

## Reconstrucción con nuestros datos · medido el 2026-12-08

Sin nada de la web: `tarjetas_<año>.json` (bruto `b`, neto `n` y par `p` de cada hoyo, `hcp` oficial del día
y `licencia`), `calendario.json` (campo y barras de cada torneo) y `campos.json` → `slope` (valor de campo y
slope **de hoy** por campo y barra). Guiones: `herramientas/handicap_viabilidad.py` y
`herramientas/handicap_indice_liga.py` (pruebas, no producción).

**Viabilidad.** De 1.224 tarjetas (2021-2026), **1.176 permiten calcular el diferencial**; todas con 18
hoyos. Las 48 que no: Desert Springs / Aguilón (T7 de 2026), que no tiene fila en `campos.json` → `slope`
con ese nombre. Con el valor de campo y el slope de hoy, el hándicap de juego recalculado cuadra con el del
día en **1.091** (974 al 95 % y 117 al 100 %, este sobre todo en 2021); **no cuadra en 85**, donde el
slope o el valor de campo de aquel día eran otros: su diferencial sale aproximado.

**Cálculo de prueba.** Bruto ajustado hoyo a hoyo con el máximo de doble bogey neto
(`min(b, p + 2 + (b − n))`, porque `b − n` son los golpes recibidos en el hoyo); diferencial =
`113 / slope × (ajustado − valor de campo)`, **sin PCC**; índice = media de las mejores 8 de las últimas
20, con la tabla del Sistema de Hándicap Mundial para menos de 20 (mínimo 3). **Sin tope blando ni duro.**

**Contraste con el oficial.** Para cada vuelta, el índice calculado con las vueltas **anteriores** frente al
`hcp` oficial de ese día: **549 comparaciones de 50 jugadores; diferencia media −0,6 (mediana −0,5),
desviación típica 1,7; el 79 % dentro de ±2 golpes y el 95 % dentro de ±4.** Interpretación, sin medir: el
calculado sale algo más bajo porque nuestra liga es una parte de lo que juega cada uno y faltan PCC y
topes. Los que más vueltas tienen llevan 35 en seis años: 20 vueltas son unos dos o tres años de liga,
así que el índice calculado reacciona despacio.

**Lo que da, sin web:**

- **Hándicap oficial en cada torneo**, exacto, por licencia (el `hcp` de la tarjeta), de 2021 al último
  torneo jugado (2026-11-28, T10). Antes de 2021, `handicaps.json` (por nombre: hay que casarlo con
  `jugadores.json`). **El «actual» es el del último torneo que jugó cada uno.**
- **Índice de la liga**: el hándicap que tendría cada uno si solo contaran nuestros torneos. Es el
  **nivel de juego en torneos** que Álvaro quería para elegir, y sigue al oficial de cerca.

Diseño **pendiente de aprobar por Álvaro**.

### Corrección · no se calcula nada; se almacena (Álvaro, 2026-12-08)

**El cálculo de arriba queda descartado** (los guiones se quedan como prueba de lo que se midió, no para
usarlos). Álvaro: *«no quiero que calculemos nada… si no tenemos todos los datos no se puede calcular
nada… simplemente hay que ir almacenando información»*. Y **el «hándicap de la liga» no existe**: hubo un
tiempo en que el club lo calculaba porque sus torneos no eran oficiales y no ajustaban el hándicap, hasta
que todos se pasaron por la federación. Hoy el hándicap que vale es el oficial.

**El almacén ya existe y está parado** (medido el 2026-12-08):

- `datos/handicaps.json` y el `hcp` de las tarjetas son **el mismo dato**: de 974 pares fecha + jugador
  comunes, **971 iguales**. Los 3 distintos: Eduardo Buendía (2023-02-19, 36 frente a 30), Juan Luis
  Nieto (2023-04-15, 34,2 frente a 30) y José Antonio Santana (2023-07-22, 26,2 frente a 0); en los dos
  primeros la tarjeta parece llevar el tope de 30 y no el hándicap exacto (**sin comprobar**).
- `handicaps.json` guarda **unos 39 socios por fecha**, más que los que juegan cada torneo: **sin saber de
  dónde salían** los hándicaps de los que no jugaban (pregunta a Álvaro).
- **Se dejó de rellenar el 2025-11-22**: `cargar_torneo.py` no lo escribe. Lo de 2026 solo está en las
  247 tarjetas de 2026.
- Va **por nombre, sin licencia**.

### Fuente nueva · los contactos del club en golfdirecto (2026-12-08)

El flujo de Power Automate que daba el hándicap de **todos** los socios en cada fecha de
`handicaps.json` es el que dejó de funcionar (Álvaro, 2026-12-08). Álvaro propone **golfdirecto**, donde el
club es organizador, y enseña la pantalla **Contactos** (`/client/695f774869f4f8374d4fd605/contact/list`,
captura del 2026-12-08): **48 contactos, 48 activos, 0 sin licencia**, lista «Cuartillos 2026», y por
socio licencia, club, provincia, estado, **HCP** y **Actualizado** (ordenada por esa columna, la más
reciente era del **17-nov-2026**, aunque el T10 se jugó el 28-nov).

Leído en el JavaScript público de su web (bajado sin sesión el 2026-12-08, **sin probar con la cuenta**);
todas bajo `/api/v2/consumer/` con la cabecera `client`, como las de inscripciones:

| Llamada | Para qué la usa su web |
|---|---|
| `GET /contact` (pantalla `contact/list`) | La lista de contactos |
| `GET /export/contact/xlsx` (`?tag=<lista>`) | El botón «Exportar a Excel» |
| `GET /contact/<id>` y `GET /contact/<id>/history` | La ficha de un contacto y su pestaña de historial (sin saber qué trae) |
| `GET /contact/player/<federatedId>` y `/history` | Ficha de un jugador federado que no es contacto |
| `GET /federated/search`, `/federated/search/one`, `/rfeg/federated/search` | Buscar un federado por licencia o nombre («Añadir federado») |
| `POST /player-lookup/hcp-update` (`?game=<id>`) | Actualizar el hándicap de los jugadores **de un torneo**, no de los contactos |

**Valoración de Claude:** leer la lista de contactos del club es usar una función que golfdirecto da al
club como organizador, con la cuenta de Álvaro, que el Worker ya usa para leer (decisión del
2026-12-05); no se salta nada. Buscar federados uno a uno para refrescar el hándicap sería usar «Añadir
federado» para otra cosa: no se propone.

- **H3 · ABIERTA.** golfdirecto **no** refresca solo el hándicap de los contactos cada semana; «Actualizado»
  cambia por otros motivos (alta, edición, inscripción). Lo que la sostiene: ningún contacto actualizado
  después del 17-nov, con un torneo el 28-nov y hoy 8-dic. Lo que la falsearía: que la lista cambie de
  un lunes a otro sin que nadie toque nada, o que la ayuda de golfdirecto diga que se sincroniza.
  **Reformulada tras la prueba de abajo:** «Actualizado» es el `updatedAt` **de la ficha del contacto**, no
  del hándicap; la pregunta buena es si se refresca `federated.hcpExact`.

### Prueba con el Worker · medido el 2026-12-08

Pedida por Álvaro. Ruta de diagnóstico `/diag/contactos` en `worker/worker.js`, que **solo existe con
`DIAGNOSTICO=1`** y se lanzó con `npx wrangler dev --remote --var DIAGNOSTICO:1` desde `worker/`: **no se
desplegó nada** y producción no la tiene. Solo lecturas (`GET`) con la cuenta de Álvaro, y solo devuelve
licencia, hándicap y fechas. La foto quedó en `privado/golfdirecto-contactos-2026-12-08.json` (no se
versiona); la comparación, con `herramientas/handicap_contactos_vs_tarjetas.py`.

- `GET /api/v2/consumer/contact?page=1&limit=100&sort=-updatedAt` → **200, 48 contactos**. El hándicap
  está en **`federated.hcpExact`** (el `hcpExact` del propio contacto va a `null` en los 48), junto a
  `federated.license`. `createdAt` y `updatedAt` son de la ficha: en los cuatro primeros, `updatedAt` es el
  alta o segundos después. **La columna «Actualizado» no dice cuándo cambió el hándicap.**
- `GET /api/v2/consumer/contact/<id>/history` → 200: los **torneos de ese contacto en golfdirecto**, con
  `hcpExact` y `hcpGame` de cada ronda. Es su hándicap en cada torneo, no un histórico semanal.
- **Comparado con nuestras tarjetas:** de 48 contactos, 2 no tienen tarjeta; **18 tienen el mismo
  hándicap que en su último torneo con nosotros y 28 otro distinto**, entre ellos 9 que jugaron el T10
  (28-nov) y 4 del T9 (22-nov). Es decir, **golfdirecto tiene un hándicap más reciente que el nuestro**
  en muchos socios.
- **Por qué cambió, a medias:** la inscripción a un torneo actualiza el hándicap con la RFEG (texto de su
  web). Por valor, **3 de los 9 del T10 cambiados coinciden con hándicaps de inscritos en la Final**; otros
  tres del T9 también (14,4, 15,6 y 21). Los demás, incluidos socios cuyo último torneo con nosotros es de
  2023, han cambiado por algo que no sabemos. (Cruzar por licencia con la parte pública no vale:
  `__licenseKey` no es la licencia en claro.)
- **H4 · ABIERTA.** `federated.hcpExact` es un registro **común a todo golfdirecto** que se refresca cuando
  ese jugador pasa por cualquier torneo de cualquier club en golfdirecto (o cuando un organizador lo
  actualiza), **no cada semana**. Lo que la falsearía: que cambie el de un socio que no ha jugado ni se ha
  inscrito en nada entre dos fotos.
- **Cómo se resuelve: con la propia foto.** Guardar la lista lunes y viernes y comparar. Si cambia para
  quien no ha jugado, sirve tal cual; si solo cambia con torneos, hará falta el **refresco**: la idea de
  Álvaro de un torneo en construcción con los 48 socios y «actualizar hándicap»
  (`POST /player-lookup/hcp-update?game=<id>`, que **escribe** en golfdirecto: necesita su aprobación,
  sea a mano o desde el Worker).
- **Aprobado y desplegado el 2026-12-08** (Álvaro: *«sí, despliégalo lunes y viernes»*). El dato se guarda
  en la **D1 del Worker**, tablas `handicap_socios` (una fila por licencia solo cuando cambia) y
  `handicap_lecturas` (cada lectura): detalle en [`worker.md`](worker.md), «Hándicap de los socios».
  Primera lectura el mismo día: 48 socios. El histórico anterior (`handicaps.json` y tarjetas) sigue en el
  repo; se junta con este cuando se enseñe en la app (Álvaro: visible para todos), que está **por hacer**.
- **Histórico juntado el 2026-12-08** (Álvaro: *«junta el histórico desde 2018 con lo del Worker y completa
  con los torneos nuestros… menos es nada»*). Todo en `handicap_socios` de la D1, una serie por licencia,
  con la columna `fuente`. Guion `herramientas/handicap_historico.py` (simula y genera el SQL; reglas en su
  cabecera), ensayo `worker/probar-historico.mjs` sobre una copia del estado de producción, y después
  aplicado. **Medido en producción:** 2.755 filas de 60 socios, del 2018-07-29 al 2026-12-08: 2.460 de
  `handicaps.json`, 247 de las tarjetas de 2026 y 48 del Worker; ninguna fila sin variación salvo la
  primera de cada socio, y los 48 de golfdirecto con historia.
  - **Las tarjetas de 2021 a 2025 no añaden nada**: todas sus fechas ya estaban en `handicaps.json`, que
    además traía a los socios que no jugaban. Solo aportan las de 2026.
  - **Registros por socio y año (mediana):** 2018 4 · 2019 10 · 2020 6 · 2021 15 · 2022 15 · 2023 12 ·
    2024 12 · 2025 11 · **2026 5**, porque en 2026 solo está el hándicap de quien jugó cada torneo.
  - **Saltado:** Íñigo Rosas (11 puntos) y Ricardo Muelas (8), que están en `handicaps.json` pero no en
    `jugadores.json` y no tienen licencia; 4 tarjetas con hándicap 0 que faltaba; 2 tarjetas con el tope
    de 30 (manda `handicaps.json`). Carlos Maestro, unido bajo `CM00188458` (alias de `4401188458`).
  - **Álvaro, el mismo día:** Íñigo Rosas y Ricardo Muelas **ya no son de Cuartillos: fuera, de momento**.
    Y **se registra siempre el hándicap REAL** (exacto), nunca el de juego: el tope de 30 solo afecta al de
    juego, y **las tarjetas tienen que llevar el real** en `hcp`. `handicap_socios` ya guardaba solo el
    real (`hcpExact` de golfdirecto y `hcp` de tarjetas e histórico); `cargar_torneo.py` lo toma de la
    columna `HCPE` (exacto) del Excel de golfdirecto, así que lo que se cargue no repite el fallo.
  - **Corregidas el 2026-12-08** con `herramientas/corregir_hcp_real_2023.py` las tres tarjetas de 2023 que
    no llevaban el real (Eduardo Buendía 2023-02-19, 30,0 → 36; Juan Luis Nieto 2023-04-15, 30,0 → 34,2;
    José Antonio Santana 2023-07-22, 0 → 26,2), con el valor de `handicaps.json` de ese día; solo cambia
    `hcp`. Rehecha la simulación del histórico: ya no hay tarjetas distintas de `handicaps.json`. La D1 no
    cambia (ya tenía esos valores reales).
  - **Quedan sin hándicap real** tres tarjetas del 2021-06-05 (Álvaro Montoya, Nacho Casas, Ruslan
    Kochman): `hcp` 0 y `hcpJ` 0, y no hay dato en `handicaps.json` ese día. Y la de Santana sigue con
    `hcpJ` 0, aunque su neto (87 con 117 de bruto) se calculó con 30 golpes: el resultado está bien, el
    campo no.
- **Para resolver la H4:** comparar las lecturas de las próximas semanas con quién ha jugado o se ha
  inscrito en algo entre una y otra.
- **Cómo se ve, planteado por Álvaro el 2026-12-08:** la gráfica sin «huecos», y apuntar las
  **variaciones** (subidas y bajadas), porque el hándicap es lo acumulado. **Decidido por Álvaro el
  mismo día**, a propuesta de Claude: se guarda el valor en cada cambio **y** la variación respecto al
  anterior (solo la variación descuadra todo lo que viene detrás si falla una lectura), **desplegado**
  (`worker.md`); y la gráfica, en **escalones** (el hándicap vale lo mismo hasta el siguiente cambio), con
  el tramo largo sin lecturas en **trazo discontinuo**. **Gráfica hecha el 2026-12-08** (Álvaro: *«empieza
  ya con la gráfica en escalones»*): en la ficha del jugador de `app.html`, sustituye a la línea anterior
  (que unía en diagonal los puntos de `handicaps.json`). Lee la serie del Worker por la licencia del
  jugador (`GET /handicaps/<licencia>`); si el Worker no responde, pinta `handicaps.json` y lo dice.
  - Escalones; **discontinuo** un tramo de más de 90 días sin ningún dato, salvo que ya lo vigile el Worker
    (desde su primera lectura). La línea llega hasta la última lectura del Worker si el socio está en
    golfdirecto; si no, acaba en su último dato.
  - **Más alto, arriba** (Álvaro, 2026-12-08, viendo la primera versión: *«subir hacia arriba y bajar
    hacia abajo»*; la primera iba al revés, como la gráfica anterior). **Datos representativos** (Álvaro:
    *«poner algún dato… los más representativos»*; interpretado por Claude y dado por bueno por Álvaro al verlo publicado): encima, tres
    cifras del periodo elegido (mejor, peor, con el mes en que llegó a él, y cuánto sube o baja), y en la
    gráfica, el mejor y el peor marcados en su escalón. **Si el mejor o el peor se repiten, la vez más reciente**
    (Álvaro, 2026-12-08). Periodo: 1 año, 3 años o todo. Al pasar el dedo o el
    ratón: el hándicap, cuánto subió o bajó, **desde cuándo** (la fecha del cambio, no del último registro
    que lo repite) y de dónde sale. Debajo, los 6 últimos cambios con «sube» o «baja».
  - La cabecera de la ficha (la casilla «Hándicap») toma también el último valor del Worker.
  - Probado con `worker/probar-app-handicap.mjs` (Carlos Maestro en móvil, Alfonso Hidalgo en ordenador
    y sin Worker): 11 de 11, y mirado en capturas; en el móvil, lienzo más estrecho para que el texto de
    los ejes se lea.

## Tarjetas de los campos · medido el 2026-12-06

Los datos de `datos/campos.json` (par, hándicap y metros de cada hoyo por barra, valor de campo y slope)
salen de la RFEG. El micrositio por campo de antes ya no está; ahora cada club tiene una **ficha pública**
en `https://rfegolf.es/club/<slug>`, y el índice de todas en `https://rfegolf.es/club-sitemap.xml` (577).

- **No hay API ni MCP.** La API REST de WordPress de la web no expone los clubes
  (`/wp-json/wp/v2/club/<id>` da 404). La tarjeta va en el HTML de la ficha: «Recorrido y Hoyos», un
  panel por recorrido, barra y sexo con par, Hdcp y metros, y «Vc» y «Vs» debajo.
- **`herramientas/campos_rfeg.py`** la lee y la pasa al formato de `campos.json` (barras de caballeros,
  como lo que había). La tabla `CLUBES` del guion casa cada campo del calendario con su ficha;
  `--buscar <texto>` busca en el índice. Comprobado con Naturávila (El Fresnillo): idéntico, hoyo a hoyo.
- La sesión en la nube necesita `rfegolf.es` entre los sitios permitidos del entorno (añadido el 2026-12-06).
- **La RFEG es la fuente de verdad** (Álvaro, 2026-12-06). `campos.json` es la tarjeta **de hoy** de cada
  campo; los resultados (`tarjetas_<año>.json`) guardan el par y el neto de cada hoyo **del día que se
  jugó** y no se tocan aunque el campo cambie después. La app enseña las tarjetas con su propio par.
- **2026-12-06**: cargados Desert Springs y Aguilón (T7), que faltaban (su par y sus golpes de hándicap
  cuadran con nuestras tarjetas), y actualizados todos con la ficha de hoy. Coincidían Calatayud, Layos,
  Lerma, Naturávila, Olivar (Olivar de la Hinojosa), Palomarejos, Retamares, Saldaña y Valdecañas.
  Cambiaron sobre todo valor de campo y slope (C Nacional, La Faisanera, Santander, Barberán…) y barras
  nuevas; en Cabanillas, además, los metros de todas las barras y el par de 6 hoyos de las naranjas.
  Ningún par cambió en las barras que jugamos.
- Para refrescarlos: `python herramientas/campos_rfeg.py --todos` (simula) y `--aplicar`.
- **En la app (2026-12-06):** la ficha de cada campo (Estadísticas) enseña todas las barras con par, metros,
  valor de campo y slope, y una **calculadora de hándicap de campo**; la ficha del próximo torneo, las
  barras del día con la misma calculadora. Fórmula del Sistema de Hándicap Mundial: campo =
  redondeo(HI × slope/113 + VC − par); **juego = redondeo(95 % del de campo sin redondear)**, que es el que
  da golfdirecto en nuestros torneos: cuadra con 382 de 408 tarjetas de 2025-26 (no cuadran 2025:6
  Calatayud y La Faisanera 2025:9 y 2026:8, que se jugaron con un slope anterior al de hoy).
