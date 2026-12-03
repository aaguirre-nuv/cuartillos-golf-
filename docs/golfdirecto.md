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

## Mientras no hay Worker: la foto

`herramientas/golfdirecto_inscritos.py` hace lo mismo que hará el Worker, pero una vez: lee
`active`, `player` y `card` y escribe `datos/golfdirecto/<id de golfdirecto>.json` con nombre (el del
club, casado por `nombreCompleto` de `jugadores.json`), hándicap de juego, equipo y partida, y las
partidas con hora de Madrid, tee y jugadores. `app.html` lo lee en la ficha de un torneo sin jugar
si existe. **Hay que relanzarlo** para actualizar: al cerrar la inscripción y al salir las salidas.
Probado el 2026-12-03 con el T10: los 18 inscritos casan y salen las 5 partidas.

## Pendiente

- La Final (T11, Santander, 19/12) aún no tiene `urlGolfDirecto` en el calendario. Cuando la tenga,
  probar con ella las salidas consecutivas (en el T10 fueron a tiro).
- No medido: si `card` trae las partidas antes de que el organizador publique las salidas, o vacío.
