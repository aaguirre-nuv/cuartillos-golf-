# Contexto del repo · Microsite del Club de Golf Cuartillos

**Lo primero de cada sesión: traer GitHub** (Álvaro, 2026-12-20). Se trabaja desde varias sesiones (en
la web y en local) y lo que hacen las otras vale: `git fetch origin` y `git pull --ff-only` antes de
leer o tocar nada. Si no avanza sin fusionar (`main` y `origin/main` divergen), se para y se dice: no se
fusiona ni se fuerza. Si `main` no tiene ningún commit en común con `origin/main`, es una copia anterior a
la reescritura del historial del 2026-12-15 (`docs/ESTADO.md`): se comprueba que lo local ya está en
GitHub y se deja igual con `git reset --hard origin/main`, apartando antes `datos/TodasDimensiones.xlsx`,
que sigue en local, ignorado.

**Estado del proyecto y lo que está pendiente: [`docs/ESTADO.md`](docs/ESTADO.md).** Leerlo al empezar.

Repo personal (no es un proyecto de cliente de Nuvirta). Contiene el **microsite del club**, una única
página estática que se sirve tal cual y lee ficheros JSON de la carpeta `datos/`.

## Qué hay

**En producción: <https://aaguirre-nuv.github.io/cuartillos-golf-/microsite.html>** (GitHub Pages, desde `main`).

- `microsite.html` — la aplicación entera: maquetación, estilos y JavaScript en un solo fichero.
  Secciones: portada, calendario, clasificación, equipos, tarjetas, jugador, estadísticas y **CSC**.
- `app.html` — **el microsite nuevo, pensado para el móvil** (desde 2026-12-03, en prueba; se
  publica en <https://aaguirre-nuv.github.io/cuartillos-golf-/app.html>). Lee los mismos `datos/` que
  `microsite.html`, que sigue funcionando y enlazado desde el pie. Navega por `#/ruta`: inicio,
  calendario (con las ligas CSC y, desde 2026-12-31, las jornadas ya cerradas por la Federación, de `datos/eventos_<año>.json`), torneo, clasificación, jugador, equipo, estadísticas, csc, etiqueta, más y
  **resumen** (`#/resumen/<año>`, desde 2026-12-20: podio del resultado final de la Liga (las dos rondas de la Final), Liga regular debajo, el día lo último, cifras y lo mejor del año
  con un gráfico de barras por temporada; solo socios).
  Los equipos (desde 2026-12-05): ficha `#/equipo/<idTempEquipo>` con jugadores, torneo a torneo y
  quién cuenta; clasificación por equipos en cada torneo, tabla torneo a torneo en ordenador, equipos
  inscritos en un torneo sin jugar y escudo junto a cada jugador en toda la app.
  No necesita `CV`: pide los JSON con `cache: 'no-cache'`. La inscripción a las CSC está en la app,
  por el Worker y su base D1: [`docs/inscripciones-csc.md`](docs/inscripciones-csc.md).
  **`microsite.html` se abandona** (2026-12-05): no se le hacen más cambios. Un torneo de `calendario.json` puede llevar `comida`
  (nombre, cuándo, menú, precio, `subvencionClub` y `noSeQuedan`: licencias de quien se apuntó a la comida en golfdirecto y luego avisó de que no se queda, que el comité descuenta) y `secciones` (título, párrafos y pasos), que la
  ficha del torneo sin jugar enseña tal cual (desde 2026-12-04, para la Final). **En esa ficha lo primero
  son los jugadores**, salvo la comida y las secciones (como el amigo invisible), que van en tarjetas
  destacadas justo encima (Álvaro, 2026-12-12: en el carrusel no se veían); observaciones, «cómo funciona
  la Final» y el campo van en botones «En este torneo» que abren cada texto en una ventana (2026-12-05). Con inscritos de
  golfdirecto, la ficha enseña **partidas provisionales, sin horas ni números de partida** (decisión
  de Álvaro: hasta cerrar la inscripción nadie debe hacerse a la idea de una hora) según `ordenSalidas`
  (`clasificacion` o `handicap`), `tipoSalida` (`sucesivas` o `tiro`; si falta, se deduce de las
  observaciones) e `invitados` (`{"invitado": "anfitrión"}`: el invitado juega con quien le invita; un
  inscrito que no es socio de la temporada cuenta como invitado). `primeraPartida` (lista de nombres) sube a la primera
  partida a quien lo pide (2026-12-11: Álvaro Nieto, Nacho González y Francisco Álvarez en la Final); cada partida pasa su
  mejor clasificado a la siguiente hasta el hueco, así que no cambia el tamaño de ninguna. `vaCon` (`{"socio": "con quién"}`) mete a un socio
  en la partida de otro (2026-12-16: Nicolás con Lucas, y por tanto con Javier Arcos): se suma a su bloque, que se
  coloca por la posición de quien lo encabeza, y el resto se recoloca para cubrir el hueco. **Ninguna de las dos se anuncia
  en la ficha** (Álvaro, 2026-12-12: las excepciones no se publicitan, para no incitar a pedirlas). **Sucesivas**: partidas de 3 primero;
  por clasificación los líderes salen al final, por hándicap los bajos primero. **A tiro**: delante
  (hoyo más bajo) van los líderes o los hándicaps bajos, en una partida de 4, y las de 3 justo detrás
  (criterio provisional). Los invitados los dice Álvaro: golfdirecto no sabe quién invita a quién.
  La portada enseña cuántos inscritos hay. Con `inscripcionCerrada: true` el botón de la ficha pasa de «Inscribirme en
  golfdirecto» a «Ver … en golfdirecto» (en la Final, a la ronda 2). La Final explica sus dos rondas de golfdirecto
  en una sección (`secciones`): la 1 es la ventaja, la 2 la que se juega; equipos y scratch, solo la ronda 2.
- `datos/` — los datos, en JSON por temporada (2021 a 2026):
  - `jugadores.json`, `handicaps.json`, `calendario.json`, `campos.json`, `estadisticas.json`.
    `campos.json` (tarjeta oficial de cada campo) sale de la ficha del club en la web de la RFEG:
    `herramientas/campos_rfeg.py` y [`docs/fuentes-rfeg.md`](docs/fuentes-rfeg.md).
  - `tarjetas_<año>.json` y `clasificacion_<año>.json` — resultados hoyo a hoyo y por torneo.
  - `clas_matrix_<año>.json` — clasificación general del circuito interno.
  - `equipos_clasificacion_<año>.json` — clasificación por equipos del circuito interno.
  - `csc.json` — la participación en las **Ligas de Clubes sin Campo de la RFGM**: modalidades `ES`
    (entre semana) y `FS` (fin de semana), con elegibles, partidos, resultados y ups.
- `img/` — logo del club y escudos de los equipos del circuito interno.
- `docs/` — documentación del proyecto y fuentes originales.

## Dos organizadores y un repo público

A partir de 2027 el microsite lo llevan **Álvaro y David Sequera**, cada uno con su Claude. El reparto
de tareas, por qué **nada privado (economía, claves) puede ir al repo**, el Worker y el área de
organizadores previstos, y cómo trabajar con git entre dos están en
[`docs/organizacion-2027.md`](docs/organizacion-2027.md). Leerlo antes de tocar datos de otra área.
La guía de instalación para quien empieza a colaborar (GitHub, Claude, Git, primeras frases a su Claude)
está en la app, «Comité → Cómo empezar a colaborar»; su texto, en `datos/guias/colaborar.json`
([`docs/empezar-a-colaborar.md`](docs/empezar-a-colaborar.md)), con variante para quien use ChatGPT (Codex), que
lee [`AGENTS.md`](AGENTS.md): ese fichero solo remite a este, que vale igual para Codex.

## Dos competiciones distintas, que no hay que mezclar

1. **El circuito interno del club** (torneos propios, equipos como «Gimbros» o «Cerdos Arqueros»,
   clasificación por puntos y golpes de ventaja para el torneo final). Es la mayor parte del microsite.
2. **Las Ligas de Clubes sin Campo (CSC) de la Real Federación de Golf de Madrid**, donde Cuartillos
   compite contra otros clubes. Reglamento propio, ajeno al club, y con dos ligas independientes.
   Vive en `datos/csc.json` y en la sección CSC del microsite.

## Cargar un torneo del circuito interno

Torneos de antes de golfdirecto (2025 y anteriores): `herramientas/excel_antiguo_a_golfdirecto.py` convierte
la exportación de la plataforma anterior a esos tres Excel; en una Final, `--golpes` toma los golpes de
ventaja de un Excel (así se cargó la Final de 2025: [`docs/historia-de-la-final.md`](docs/historia-de-la-final.md)).
Con los tres Excel del torneo (`Jugadores`, `Resultados HANDICAP`, `Resultados SCRATCH`) en una
carpeta: `python herramientas/cargar_torneo.py --temp <año> --torneo <n> --carpeta <carpeta>`, que
simula; con `--aplicar` escribe los cuatro JSON, marca el torneo jugado y sube `CV`. Las reglas que
aplica y cómo trata invitados, bajas y no clasificados están en la cabecera del propio guion. Guarda
también el **orden scratch de golfdirecto** (`posicionScratch`, `rankingScratch`), que decide el premio
scratch ([`docs/premios.md`](docs/premios.md)); para torneos ya cargados, `herramientas/orden_scratch.py`. Al final rehace
`estadisticas.json` (hoyos por campo y asistencia) con `herramientas/estadisticas.py`, que también se puede
lanzar suelto (hasta el 2026-12-06 nadie lo regeneraba y se quedó en el T3 de 2026). Antes de escribir
avisa de los récords e hitos que bate o iguala el torneo (`herramientas/records.py`), para contarlo.

**Sin descargar los Excel a mano** (desde 2026-12-15): `python herramientas/bajar_resultados.py --temp <año>
--torneo <n> --carpeta privado/T<n>` los baja por el Worker (`/comite/resultados/<id>`, con clave del comité:
en la sesión de Claude en la nube la pone el proxy, credencial del entorno con la clave de Álvaro; en un
ordenador, variable `CLAVE_COMITE`). Siempre a `privado/`: el Excel de jugadores trae correos y teléfonos.
Comprobado con el T10: reproduce exactamente lo publicado. **La Final** (tipoTorneo 1) va en dos rondas en
golfdirecto; se carga la ronda 2 (`urlGolfDirectoFinalR2` en el calendario): tarjeta del día, resultado =
neto menos golpes de ventaja (`netoFinal`, `golpesVentaja`, `clasificacionGeneral`), 0 puntos individuales
y equipos como un torneo más. En la app, la ficha enseña el campeón y Ranking la clasificación final arriba; un selector de la ficha cambia a
«Torneo del día» (neto sin ventaja, por `posicionDia`, el orden de golfdirecto en la ronda 2), y el ritmo y el gráfico
del torneo salen de la ronda 2. Los
guiones del repo van en `herramientas/`.

## golfdirecto: inscritos y salidas

**Notificar es cosa de Álvaro (2026-12-18).** Claude puede cambiar cosas en golfdirecto (partidas, equipos,
bajas, hándicaps) si se lo piden, pero **no envía nada a nadie sin su OK expreso para ese envío**: ni «Enviar
tarjetas», ni correos o avisos de golfdirecto, ni mensajes. Tampoco elige entre opciones que afectan a los
jugadores (rehacer partidas, quién se mueve): las propone y espera. Las rutas del Worker que escriben en
golfdirecto están en [`docs/golfdirecto.md`](docs/golfdirecto.md) y siempre se simulan antes.

Los socios se inscriben a cada torneo en golfdirecto (`urlGolfDirecto` en el calendario). Su API
pública da sin sesión inscritos, hándicap de juego, partidas y horas de salida, pero **no admite
llamadas desde el navegador del microsite**: hay que pasar por un servidor. Llamadas, campos y diseño
previsto en [`docs/golfdirecto.md`](docs/golfdirecto.md). Ese servidor es el **Worker de Cloudflare**
(`worker/worker.js`), en producción desde 2026-12-05 en `https://cuartillos.cuartillos-golf.workers.dev`
y desplegado con `npx wrangler deploy` desde `worker/`: detalle en [`docs/worker.md`](docs/worker.md).
`app.html` lo usa (`WORKER`); si falla, tira de la foto del repo. También sirve el **ritmo de juego**
de cada torneo (`/ritmo/<id>`), que sale en la ficha del torneo jugado.

## La Final, año a año, y el palmarés

Desde cuándo hay Final, con qué formato cada temporada (ventaja por puesto en 2022, triple de puntos en
2023, 100 puntos = 1 golpe desde 2024), cómo se completaron la de 2024 y la de 2025 (2026-12-20) y qué
queda abierto (el campeón de 2021):
[`docs/historia-de-la-final.md`](docs/historia-de-la-final.md). El podio oficial de cada año está en
`datos/palmares.json` (lo genera `herramientas/palmares.py`, con la regla, la fuente y si está confirmado) y se
ve en `#/palmares` y en la tarjeta «Campeones» de cada resumen. Al cerrar una temporada, regenerarlo.

## Incorporación de socios y puntos del circuito interno

Cómo se reconocen los puntos de alguien que jugó un torneo sin ser socio y se incorpora después, qué
hay que tocar para que aparezca en la clasificación, y por qué tener los puntos en el dato **no basta**
para que se vean: [`docs/incorporacion-de-socios.md`](docs/incorporacion-de-socios.md).

## Reglas del circuito interno

- **Desempates**: [`docs/desempates.md`](docs/desempates.md). Criterio RFEG (Libro Verde): neto,
  hándicap de juego más bajo, y match of cards sobre los últimos **9, 12, 15, 16 y 17** hoyos. Los
  «últimos hoyos» son los del campo, no los que jugó cada uno. **No deducir esta regla del dato**: se
  intentó dos veces y salió mal las dos, y una de esas veces llevó a dar por erróneo un torneo que
  estaba bien. **Scratch** (Álvaro, 2026-12-05): bruto, **hándicap de juego más alto**, y mejores
  últimos 9 hoyos en bruto (luego 12, 15, 16, 17); el premio sigue el orden de golfdirecto, que coincide.
- **Clasificación por equipos**: [`docs/clasificacion-por-equipos.md`](docs/clasificacion-por-equipos.md).
  El `teamScore` son los 2 mejores `difNeto` de **cada ronda**, los puntos de asistencia son 10 por
  jugador presentado, y el desempate entre equipos usa el hándicap de juego sumado.

## Rediseño de la sección CSC, en marcha

Desde el 2026-10-26 la sección CSC y `datos/csc.json` se están rehaciendo: fases, un solo registro
por partido y la convocatoria arriba. **Antes de tocar nada de ahí, leer
[`docs/rediseno-csc.md`](docs/rediseno-csc.md)**, que trae el modelo nuevo, los siete fallos que lo
motivan y cómo se migra sin romper la temporada en curso.

**Histórico publicado (2026-12-25):** `datos/csc/<año>.json` de 2022 a 2026 con todo lo publicado de todos los clubes
(formato en [`docs/csc-formato.md`](docs/csc-formato.md); un nombre por club en `datos/csc/clubes.json`), en la app en
`#/cschist/<año>-<competición>`. Máxima de Álvaro: **toda la información que tengamos, publicada**. Decisiones de la
reforma, en [`docs/modelo-csc.md`](docs/modelo-csc.md) («Decidido por Álvaro el 2026-12-25»).

**Freno (Álvaro, 2026-12-05): las CSC hay que reformarlas por completo, y no se desarrolla nada más de
la sección CSC (pantallas, datos, flujo de convocatoria) sin definir antes esa reforma.** Lo que hay de
la app y de las inscripciones es provisional; el Worker y su base D1 valen para cualquier diseño.

## Área del comité de dirección

Comité: **David Sequera (Presidente), Alfonso Hidalgo (Tesorero) y Álvaro Aguirre (Competiciones)**.
En la app, «Más → Comité de dirección», con una clave por miembro (secretos `CLAVE_<NOMBRE>` del
Worker). Las herramientas, lo hecho y lo que falta definir de cada una están en
[`docs/organizacion-2027.md`](docs/organizacion-2027.md), «Área del comité». **No construir una sin
haber definido de dónde salen sus datos.**

**Reuniones del comité** (desde 2026-12-10): con la transcripción de Teams (o un acta), se compacta con
`herramientas/vtt_a_texto.py` a `privado/`, se escribe el resumen en `privado/<fecha>-reunion.json` (temas
tratados con su conclusión y pendientes con quién y para cuándo) y se sube con
`herramientas/subir_reunion.py` (`--simular` primero). La transcripción no se guarda en la app ni en el
repo. Detalle en [`docs/worker.md`](docs/worker.md).

## Datos privados: nunca al repo, que es público

Movimientos del banco, cuotas, DNI, correos de personas, claves: **nunca en un commit** (el historial
de un repo público no se borra). Van a `privado/` (ignorado por git) y de ahí a la base D1 del Worker,
que solo los sirve con clave del comité. **Al empezar cada sesión, comprobar que
`git config core.hooksPath` dice `herramientas/git-hooks`** y, si no, ponerlo: ese gancho frena el
commit que lleve `privado/`, hojas de cálculo o extractos, o líneas con IBAN, DNI o claves. Si salta,
no se usa `--no-verify`: se para y se pregunta a Álvaro.

## Reglamento CSC 2026

Las reglas de la competición federativa —formatos, golpes de ventaja, límites de hándicap, listas de
elegibles, desempates, inscripciones y plazos— están resumidas en
[`docs/reglamento-csc-2026.md`](docs/reglamento-csc-2026.md), con el PDF original de la circular en
`docs/fuentes/`. **Antes de tocar nada de la sección CSC o de `datos/csc.json`, leer ese documento**:
el formato de los partidos y el número de jugadores por equipo no son iguales en las dos ligas, y
dependen de cuántos equipos se clasificaron.
