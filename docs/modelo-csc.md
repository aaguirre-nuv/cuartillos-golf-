# Modelo de datos para la reforma de las CSC · propuesta

**Propuesta del 2026-12-15**, para que Álvaro y David la discutan. No hay nada construido: el freno de las
CSC (`CLAUDE.md`) sigue en pie hasta que se apruebe. Parte de tres cosas que ya existen:
- el modelo de **encuentros** de [`rediseno-csc.md`](rediseno-csc.md), probado con 2026 en `datos/csc2.json`;
- las **inscripciones en D1** de [`inscripciones-csc.md`](inscripciones-csc.md);
- el **histórico de 2022 a 2026** recuperado hoy en [`csc-historico.md`](csc-historico.md).

## Qué tiene que poder guardar

| | 2022 | 2023–2025 | 2026 |
|---|---|---|---|
| Ligas | una | entre semana y fin de semana | entre semana y fin de semana |
| Primera fase | 3 jornadas **Stableford** por equipos (descarta la peor tarjeta) | igual (en 2025 ES, una sola jornada) | un **clasificatorio** Stableford |
| Segunda fase | **grupos** de 4, match play: 2 individuales + 2 fourball | igual | grupos, **ida y vuelta** con formato distinto en cada vuelta |
| Eliminatorias | semifinal, final y 3.º-4.º | igual | cuartos, semifinal y final |
| Además | Campeonato de Madrid de CSC | Campeonato de Madrid, Torneo de Primavera, Supercopa | Campeonato de Madrid |

Y los cuatro requisitos de Álvaro del 2026-12-05:
1. cada jugador se inscribe él mismo;
2. el comité puede corregir inscripciones, hacer los emparejamientos y preparar lo que se manda a la federación;
3. en el inicio de la app, el próximo partido de cada liga con su botón;
4. la lista de quién forma parte de cada liga.

## La idea en una frase

**Lo que pasó en la competición va en el repo, por temporada y siempre con la misma forma. Lo que
hace el club para jugarla va en D1. Lo que se puede calcular no se guarda.**

| Dónde | Qué | Quién lo escribe |
|---|---|---|
| Repo · `datos/csc/<año>.json` | competiciones, fases, grupos, jornadas Stableford, encuentros con sus partidos, elegibles, reglas | Claude de Álvaro o de David, a partir de NextCaddy, la web de la federación y sus correos |
| Repo · `datos/csc/clubes.json` | los clubes rivales con sus nombres alternativos | igual |
| D1 (Worker) | inscripciones, convocatoria de cada encuentro (plazo, titulares y reservas), alineación, envíos a la federación | el socio (apuntarse) y el comité (lo demás), desde la app |
| Calculado | G/P/E, clasificación de grupo, cuadro, formato de un encuentro, orden de alineación, balance de cada jugador, próximo partido | nadie: la app y el Worker lo calculan |

Así cada dato tiene un solo sitio. Esto evita el fallo n.º 3 de `rediseno-csc.md`: datos guardados dos
veces que acaban contradiciéndose.

## 1 · Personas y clubes

**Jugador de Cuartillos → un identificador propio del club** (aprobado por Álvaro el 2026-12-15).
**El número de socio de golfdirecto** (la ficha de contacto tiene ese campo, según Álvaro el 2026-12-15) **es
ese identificador**. El mismo número va en la ficha de golfdirecto y en `jugadores.json`, y por él cruza
el Worker los contactos con nuestros datos, sin depender de la licencia ni del nombre. Si el campo solo
admite números, el `id` es un número (`17`) en vez de `J017`.
Es un código sin significado (`J017`) que no cambia nunca, en `jugadores.json`. Es lo que se guarda en
partidos, inscripciones y elegibles.

**Ni el nombre ni la licencia valen como identificador.**
- **El nombre** cambia de forma: «Nacho Gonzalez», «Ignacio González Salvador», «GLEZ JUAN JOSÉ»…
- **La licencia** también cambia, aunque poco. **Ángel Hernández** jugó 2022 con BP16300744 y desde 2024
  juega con CME6169895. **Carlos Maestro** también cambió hace poco, según Álvaro; en las actas de 2024 y
  2025 aún sale la antigua. Depende de la federación territorial (en el club hay CM, CME, CMA, AM, LV y
  numéricas).
- **El DNI** tampoco: el identificador sale en datos públicos, y un DNI pasado por una función hash se
  recupera por fuerza bruta.

La licencia queda como **dato del socio, con su historial**, para cruzar actas antiguas y hándicaps:

```jsonc
// jugadores.json (por socio; hoy hay una fila por temporada)
{ "id": "J017", "nombre": "Angel Hernandez",
  "licencias": [ { "licencia": "BP16300744", "hasta": 2022 }, { "licencia": "CME6169895", "desde": 2023 } ] }

// en un partido
{ "j": "J017" }             // jugador de Cuartillos
"Diego Zulueta Piastra"     // rival: solo el nombre, como sale en el acta
```

Al cargar un acta, la licencia que trae se traduce al `id` con ese historial. Si no cuadra con ninguno,
se para y se pregunta: no se adivina. Si de un jugador antiguo no se sabe quién es, va `{ "nombre": "…" }`
hasta que se sepa. La regla de siempre: lo que no se sabe, se queda vacío. `desde` y `hasta` son
temporadas; si se sabe la fecha exacta, mejor.

**Los datos personales de cada socio están en golfdirecto**: nombre, licencia, correo, teléfono y quizá
DNI. Es donde el club ya los mantiene: los contactos del club, que el Worker ya lee con la cuenta de
organizador para los hándicaps. **No se copian ni al repo ni a D1.** El Worker los lee en el momento en que
hacen falta: la plantilla de elegibles, el correo a la federación o el Excel de inscritos al campo. Los
devuelve solo al comité.

**Socios de cada temporada → la lista anual de golfdirecto** («Cuartillos 2026», «Cuartillos 2027»…).
Es la que ya limita quién puede inscribirse en los torneos de la Liga, así que es la fuente de quién es
socio cada año. **Para apuntarse a algo, en la Liga o en las CSC, hay que estar en la lista del año.** En
las CSC, además, hay que ser elegible de esa liga (§4).

**Clubes → `clubes.json`.** Un identificador y todas las formas en que aparece cada club:

```jsonc
{ "id": "glx", "nombre": "GLX Golf", "alias": ["Galaxia Golf", "GALAXIAGOLF"] },
{ "id": "cuartillos", "nombre": "Cuartillos", "alias": ["Cuartillos Golf", "CUARTILLOS CLUB DE GOLF"] }
```

## 2 · La temporada: `datos/csc/<año>.json`

Una por año, de 2022 en adelante, todas con la misma estructura:

```jsonc
{
  "temporada": 2026,
  "fuentes": ["https://fedgolfmadrid.com/circuito/260", "NextCaddy agrupaciones 13-26"],
  "competiciones": [
    {
      "id": "ES",                              // ES | FS | L (2022, liga única) | CM (Campeonato de Madrid) | TP | SC
      "tipo": "liga",                          // liga | prueba (un día suelto: Campeonato de Madrid, Primavera…)
      "nombre": "Liga entre semana",
      "circular": "docs/fuentes/rfgm-csc/2026-16-liga-de-clubes-sin-campo-2026.pdf",
      "reglas": { "limiteHcp": [26.4, 30.4], "pctIndividual": 100, "elegiblesMax": 30 },
      "elegibles": [ … ],                      // §4
      "fases": [ … ]                           // §3, en orden
    }
  ]
}
```

`reglas` guarda los números que cambian de un año a otro y que la app usa: límite de hándicap, % de la
diferencia en individuales, máximo de elegibles… El texto completo está en la circular, enlazada. No se
intenta pasar el reglamento a datos.

## 3 · Las fases

Tres tipos. Con ellos se describen todos los años, de 2022 a 2026.

```jsonc
{ "id": "clasificatorio", "tipo": "stableford", "pasan": 16,
  "jornadas": [ {
      "fecha": "2026-03-11", "campo": "El Encín",
      "clasificacion": [ { "club": "cuartillos", "puesto": 10, "puntos": 125 }, … ],   // tal cual la publica la federación
      "nuestros": [ { "j": "J004", "puntos": 31 }, … ]                          // si se sabe
  } ] }

{ "id": "grupos", "tipo": "grupos", "pasan": "primero de grupo y mejores segundos",
  "grupos": [ { "id": "g3", "nombre": "Grupo 3", "clubes": ["cuartillos", "foro2000", "grow", "estudiante"] } ],
  "encuentros": [ … ] }

{ "id": "eliminatorias", "tipo": "cuadro",
  "rondas": ["cuartos", "semifinal", "final", "tercer puesto"],
  "encuentros": [ … ] }
```

- **Stableford**: se guarda la clasificación que **publica** la federación, no se calcula. No tenemos las
  tarjetas de todos y el descarte tiene sus desempates. En 2022–2025 hay tres jornadas; en 2026, una.
  El Campeonato de Madrid es una competición `prueba` con una sola fase `stableford` de una jornada.
- **Grupos y cuadro**: la clasificación del grupo y el cuadro **se calculan** a partir de los encuentros,
  con el desempate de las reglas (enfrentamiento directo y luego ups). Lo que la federación decide fuera
  de las reglas (renuncias, repescas…) va en una `nota` de la fase.

## 4 · El encuentro

Es el de `rediseno-csc.md`, con tres cambios: clubes por id, jugadores por su `id` y un `estado`.

```jsonc
{
  "id": "2026-ES-g3-j6",
  "fase": "grupos", "grupo": "g3", "ronda": "j6", "vuelta": 2,  // en un cuadro: "ronda": "cuartos"
  "fecha": "2026-10-01", "campo": "El Fresnillo",
  "aplazadoDe": null,                                           // {"fecha": "2024-06-02", "campo": "El Robledal"}
  "equipos": [ { "club": "cuartillos", "puntos": 4, "ups": 8 },
               { "club": "estudiante", "puntos": 2, "ups": 5 } ],
  "estado": "jugado",            // previsto | jugado | sinActa (se sabe el resultado, no los partidos)
  "acta": "NextCaddy 73972",
  "partidos": [
    { "orden": 1, "tipo": "individual",
      "lados": [ { "equipo": 0, "jugadores": [{ "j": "J009" }] },
                 { "equipo": 1, "jugadores": ["Alvaro Hernandez Ruiz"] } ],
      "ganador": null, "margen": "A/S", "ups": 0,
      "incomparecencia": null, "sinTerminar": false }
  ]
}
```

- **`estado`** cubre los cinco enfrentamientos sin acta publicada: se guarda el resultado y `partidos`
  queda vacío. Un encuentro `previsto` es el siguiente que hay que jugar: tiene fecha y campo, y el rival
  si ya se sabe.
- **El formato de un encuentro sale de sus partidos**: cuántos individuales y fourball hay. Para uno
  `previsto`, sale de la fase (`formato` por vuelta), porque aún no tiene partidos.
- **No hay local ni visitante**: ya se midió que no existen en esta liga (`rediseno-csc.md`).

### Elegibles

```jsonc
{ "j": "J004", "alta": "2026-02-16", "baja": null, "nota": null }
```

`alta` es la fecha en que la federación lo dio por elegible; sin ella, el jugador no puede apuntarse
(fallo n.º 7). `baja` sirve para un jugador que pasa de una liga a otra a mitad de temporada, como los dos
que se pasaron de fin de semana a entre semana el 21/04/2026: en una lista sale con `baja` y en la otra con
`alta`. Es la lista del requisito 4. Para apuntarse hay que estar aquí **y** en la lista de socios del año (§1).

## 5 · Lo operativo, en D1

Se amplía lo que ya existe, sin rehacerlo:

| Tabla | Qué | Cambio |
|---|---|---|
| `inscripciones` | quién se apunta a qué encuentro, con alta y baja | `encuentro` pasa a ser el id del encuentro del repo; `jugador`, el `id` del socio; nueva columna `rol` (titular \| reserva), que la pone el comité |
| `convocatorias` | lo que decide el comité para cada encuentro | además de las parejas: `abre`, `cierra` (nuestro plazo, antes que el de la federación), `plazas`, `estado` (abierta \| cerrada \| enviada) |
| `envios` *(nueva)* | lo que se manda a la federación: inscripción o cambio, con quién lo mandó y cuándo | |

**Lo que se manda a la federación.** No hay una plantilla única.
- **Cada encuentro:** en 2026 la alineación se mete en NextCaddy y el orden de los individuales lo fija el hándicap. Para los cambios se manda un correo: «sale X, entra Y» con licencia y nombre.
- **Principio de temporada:** se envía la plantilla Excel de elegibles, una por liga.

La app prepararía:
1. la lista ordenada por hándicap para meterla en NextCaddy;
2. el texto del correo de cambios;
3. la plantilla de elegibles.

Con licencia, nombre y hándicap basta para casi todo, **salvo la plantilla de elegibles**. Vista el
2026-12-15 (la federación se la mandó a David el 12/02/2026; copia vacía en `privado/csc/`, fuera del repo):
- **Cabecera:** club, liga (entre semana o fin de semana, una plantilla por liga), persona de contacto y
  su teléfono.
- **Hasta 30 filas:** licencia, nombre y dos apellidos, **teléfono y DNI**.

**DNI y teléfono (revisado el 2026-12-15).** Primero se decidió ponerlos a mano. Después Álvaro hizo
notar que para la Final ya se han pedido los DNI (29), en la inscripción de golfdirecto. La propuesta
ahora es que **vivan en la ficha de contacto de golfdirecto**, como el resto de los datos personales:
- el Worker los lee solo al generar la plantilla de elegibles, que sale completa;
- nosotros no los guardamos en ningún sitio;
- a los socios se les dice en una línea para qué se usan.

Falta medir dos cosas, sin leer ningún valor, solo qué campos existen:
1. si la ficha de contacto tiene campo de DNI, o solo lo tiene la inscripción a un torneo;
2. cómo se sabe a qué lista anual pertenece cada contacto (la exportación admite `?tag=<lista>`).

**Si la ficha no tiene DNI**, la alternativa es guardarlo en D1, cifrado y solo para el comité.

**Cómo medirlo**: ruta `/diag/fichas` del Worker. Solo existe con `DIAGNOSTICO=1` y devuelve:
- los campos de la ficha, con su tipo y sin valores;
- cuántas fichas tienen relleno un campo con pinta de documento;
- los nombres de las listas o etiquetas, con cuántos contactos hay en cada una.

Desde la nube de Claude no se puede lanzar: la vista previa de `wrangler dev --remote` usa un subdominio
aleatorio que la red no permite. Se lanza desde un ordenador:

1. En `worker/`, ejecutar `npx wrangler dev --remote --var DIAGNOSTICO:1`.
2. Abrir `http://localhost:8787/diag/fichas` y pegar el resultado.

**El dinero.** Una convocatoria cerrada dice quién juega cada encuentro, que es lo que necesita
[`tesoreria.md`](tesoreria.md) para saber quién debe su green fee. La convocatoria no guarda importes: los
lleva la tesorería.

## 6 · Lo que se calcula

- **El próximo partido de cada liga** (requisito 3): el primer encuentro `previsto` de Cuartillos, con lo
  que diga su convocatoria en D1. Si no hay ninguno, se enseña la siguiente fase o «temporada terminada».
- **G/P/E** desde nuestro lado, la **clasificación de cada grupo** y el **cuadro**.
- **El orden de alineación**: por hándicap exacto, de la tabla de hándicaps de D1.
- **El historial de cada jugador**: el balance de `csc-historico.md`, por temporada y total.

## 7 · Cómo se llega

1. **`id` de cada socio en `jugadores.json`**, con su historial de licencias, y **`clubes.json`**. Las
   licencias antiguas salen de las actas, que las traen desde 2023 (y alguna de 2022).
2. **Convertidores**: `csc2.json` → `csc/2026.json`, y para 2022–2025, desde
   `fuentes/csc-cuartillos-2022-2026.json`, los rankings y los resultados de match play de la federación.
   Comprobación: los resultados por temporada y el balance por jugador tienen que salir idénticos a los de
   `csc-historico.md`.
3. **D1**: migrar `encuentro` y `jugador` de las inscripciones de 2026 a los ids nuevos. Es histórico, sin
   prisa.
4. **App**: inicio con los próximos partidos, sección CSC sobre `datos/csc/`, inscripción y área del
   comité. `csc.json` y `csc2.json` se borran al final, no antes.

## Decidido por Álvaro el 2026-12-25

- **Alta de los encuentros**: la hace el Claude de quien reciba el correo de la Federación, en el repo. Cada jugador se
  inscribe él solo desde la app; el comité puede corregir.
- **Nuestro plazo de inscripción**: se cierra 24 h antes que el de la Federación.
- **Titulares y reservas**: decide el comité, con una **preclasificación** de ayuda: de los **3 últimos torneos de la
  Liga** del club, la suma de las **2 mejores vueltas** de cada uno (neto respecto al par; en la Final, el neto del día,
  sin ventaja). Quien jugó menos de 2 de esos torneos va detrás. Criterio fijo para toda la temporada. Por definir:
  desempate (propuesta: la mejor de las dos vueltas, y luego el hándicap más bajo).
- **Alcance (corregido por Álvaro el mismo día): se publica toda la información que tengamos, de todos los años.**
  Es la máxima: si hay datos, se organizan para poder publicarlos. Así que cada temporada, de 2022 en adelante (y lo
  que haya de antes), lleva todos los encuentros de las dos ligas, las clasificaciones de las fases por puntos, los
  grupos, los cuadros y el Campeonato de Madrid, no solo lo de Cuartillos.
- **DNI y número de socio en golfdirecto**: la ficha de contacto tiene los campos `idNumber` (DNI, opcional) y
  `membershipNumber` (número de socio), comprobado en el código de su web el 2026-12-25. golfdirecto pasa a ser la
  fuente de verdad de los datos personales. **DNI cargados el 2026-12-25** (con el OK de Álvaro): 31 fichas, los de los
  inscritos en la Final, comprobados uno a uno (`POST /comite/contactos-socio`, con `verificar` para comprobar sin ver
  valores); 17 socios siguen sin DNI. **Números de socio: sin tocar.** Las fichas ya tenían números (001 a 041, otro
  orden que el de `numeros-socio.md`); Álvaro y David deciden qué numeración vale.

## Lo que hay que decidir

1. ~~**Identificador del jugador**~~ **Decidido el 2026-12-15**: un `id` propio del club, con la licencia
   como dato con historial (§1).
2. **Quién da de alta un encuentro nuevo** cuando la federación abre plazo (fecha, campo, rival).
   Recomiendo que lo haga **el Claude de quien reciba el correo**, en el repo. Son unos 15 al año, y así
   el encuentro solo existe en un sitio. La otra opción, que el comité lo meta desde la app, obliga a
   guardarlo en D1 y luego pasarlo al repo, que es justo el problema de las dos copias.
3. **Nuestro plazo de inscripción**: cuántas horas antes del de la federación se cierra (para La
   Faisanera, el 04/10/2026, la federación cerraba el miércoles anterior a las 10:00).
4. **Titulares y reservas**: ¿lo decide siempre el comité, o hay una regla automática (orden de
   inscripción, ranking de selección)? El ranking quedó aplazado a 2027 en el §15 del reglamento.
5. **Alcance de cada temporada**: solo nuestros encuentros, o todos los de las dos ligas. El modelo admite
   las dos cosas, y para 2026 ya están todos. Recomiendo todos en adelante y, en 2022–2025, nuestros
   encuentros más las tablas que publica la federación.
6. **DNI y teléfono**: en la ficha de contacto de golfdirecto si tiene campo para el DNI; si no, en D1
   cifrado. Pendiente de medir (§5).
