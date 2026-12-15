# Histórico de las Ligas de Clubes sin Campo (2022 a 2025)

**Recuperado el 2026-12-15** a petición de Álvaro, como primer paso de la reforma de las CSC
([`rediseno-csc.md`](rediseno-csc.md)): tener ordenado el histórico para ver cómo era cada año y diseñar
el modelo a partir de ahí. **Todavía no se enseña en la app**: eso es parte de la reforma (freno del
2026-12-05 en `CLAUDE.md`). 2026 ya estaba: [`fuentes/nextcaddy-2026.json`](fuentes/nextcaddy-2026.json).

## De dónde sale

- **Web de la Federación de Madrid, comité de Clubes sin Campo** (<https://fedgolfmadrid.com/comite/sin-campo>),
  en [`fuentes/rfgm-csc/`](fuentes/rfgm-csc/):
  - **Las circulares de 2015 a 2026** (`<año>-<nº de circular>-<título>.pdf`): la normativa de cada año
    de la Liga, el Campeonato de Madrid de Clubes sin Campo y el antiguo Circuito de Independientes.
  - **Los documentos de cada «circuito»** (`<año>-circuito-<título>.pdf`, 2022 a 2026): rankings de la
    fase por puntos, grupos, calendario y **resultados de la fase match play**, actas y anexos.
  - Cómo se bajan: la página carga las listas por AJAX. `POST /ajax/comite/circulares` (y `/circuito`)
    con `id=50&slug=sin-campo&page=0&limit=200` da la lista con un `fileToken`, y el PDF está en
    `/resource/<fileToken>` (URL-codificado). Cada circuito es `/circuito/<id>` (2022 → 98, 2023 → 154,
    2024 → 177, 2025 → 222, 2026 → 260) y enlaza sus documentos con `/resource/…` y sus jornadas en
    NextCaddy. El host es `fedgolfmadrid.com` sin `www`, permitido en el entorno desde el 2026-12-15.
- **NextCaddy**, comité 12: `herramientas/bajar_csc_historico.py <año>` →
  `fuentes/nextcaddy-csc-<año>.json` (2022 a 2025) y los PDF que publica cada jornada en
  `fuentes/csc-<año>/`. Da la clasificación por equipos (con jugadores y hándicap) y la individual.
- **Gmail de Álvaro**: el cuadro de grupos de fin de semana de 2025
  (`fuentes/csc-2025/correo-2025-09-17-cuadro-match-fs.pdf`).

## Cómo era la competición, año a año (de las circulares)

| Año | Competición | Formato |
|---|---|---|
| 2015–2018 | Campeonato de Madrid de CSC; Circuito de Independientes (2016–2017) | Pruebas sueltas Stableford por equipos |
| 2020 | Liga de CSC | 12 equipos en 2 grupos de 6, todos contra todos en **match play**: 2 individuales y **3 fourball**; los dos primeros de cada grupo a la final |
| 2021 | Circuito de CSC | 3 pruebas **Stableford por equipos** más el Campeonato de Madrid, ranking por puntos; equipos de 4 a 7 según inscritos; los 4 mejores, a semifinales y final. 40 € por jugador y jornada |
| 2022 | Liga de CSC (una sola) | **Fase por puntos**: 3 pruebas Stableford, cuenta la suma descartando la peor tarjeta, 6 jugadores (18 equipos o menos). **Fase de liga**: los 16 mejores en 4 grupos de 4, 6 jugadores, **2 individuales (75 % de la diferencia) y 2 fourball**. **Final** en La Manga Club: los 4 primeros de grupo, semifinales (1.º contra 4.º y 2.º contra 3.º) y final |
| 2023 | **Dos ligas**: entre semana y fin de semana | Igual que 2022, pero con listas de 30 elegibles separadas (un jugador no puede estar en las dos) y el **100 %** de la diferencia en los individuales. 42 € (FS) y 30 € (ES) por jugador |
| 2024 | Las dos ligas | Igual. 45 € (FS) y 35 € (ES) |
| 2025 | Las dos ligas | Igual. 48 € (FS) y 38 € (ES). La de entre semana se clasificó con una sola prueba (Las Rozas, 24/02) |
| 2026 | Las dos ligas | Formato nuevo: [`reglamento-csc-2026.md`](reglamento-csc-2026.md) |

Límite de hándicap en todos los años: 26,4 caballeros y 30,4 señoras. Desempate de grupos: enfrentamiento
directo y luego ups. Cada año además se juega el **Campeonato de Madrid de Clubes sin Campo**, una prueba
suelta Stableford por equipos de 4 a 6.

## Cuartillos, temporada a temporada

### 2022 · **campeones de la Liga** 🏆

- **Fase por puntos**: 11.º de 19 (Valdeluz 132, Layos 105, El Robledal 121; total 358).
- **Grupo 2 de la fase de liga**: **1.º con 2,5 puntos**.

| Fecha | Dónde | Resultado |
|---|---|---|
| 11/06 | La Faisanera | Los Lunes al Golf 2-2 Cuartillos (ups 3-5) |
| 02/07 | El Encín | **Cuartillos 3-1 Foro 2000** (ups 7-1) |
| 17/09 | El Fresnillo | **Cuartillos 4-0 Team&Friends** (ups 14-0) |

- **Final, La Manga Club, 3 y 4 de diciembre**: semifinal contra Sultanes del Swing (el acta no está
  publicada; Sultanes jugó luego el 3.º y 4.º puesto) y **Final: Cuartillos 3-1 Arganda**:

| Partido | Cuartillos | Arganda | Resultado |
|---|---|---|---|
| Fourball | Álvaro Aguirre y Javier Chiralt | Julián Bellisco y José María Grueso | Gana Cuartillos 4/3 |
| Fourball | David Sequera y Javier Cervera | Juan Carlos Ruiz y Javier Villalmanzo | Gana Cuartillos 1 up |
| Individual 1 | Ignacio González | Francisco García | Gana Cuartillos 1 up |
| Individual 2 | Ignacio Cadarso | José Ignacio Alonso | Gana Arganda 5/3 |

- **Campeonato de Madrid de CSC** (22/10): **3.º** de 25, 102 puntos (Javier Cervera, David Sequera,
  Álvaro Aguirre y Javier Chiralt).

### 2023 · solo fin de semana

- **Fase por puntos**: **5.º** de 18 (Montealvar 162, La Faisanera 162, El Fresnillo 157; total 481).
- **Grupo 4 de match play** (Sultanes del Swing, Cuartillos, Arganda, Somos Octopus): 3.º con 1 punto.

| Fecha | Dónde | Resultado |
|---|---|---|
| 24/06 | Layos | Cuartillos 1-3 Arganda (ups 2-16) |
| 09/07 | Cabanillas | **Cuartillos 4-0 Somos Octopus** (ups 10-0) |
| 16/09 | El Fresnillo | Sultanes del Swing 2,5-1,5 Cuartillos (ups 7-4) |

- **Campeonato de Madrid de CSC** (28/10): 7.º de 19, 145 puntos.

### 2024 · solo fin de semana

- **Fase por puntos**: 16.º de 19, el último que entraba (Montealvar 128, La Faisanera 119, ASR 113;
  total 360).
- **Grupo 1 de match play** (Foro 2000, Arganda, Ingenieros Industriales, Cuartillos): **2.º con 1,5
  puntos**, empatado con Arganda.

| Fecha | Dónde | Resultado |
|---|---|---|
| 22/06 | Layos | Arganda 2-2 Cuartillos (ups 6-11) |
| 30/06 | El Encín | Foro 2000 2,5-1,5 Cuartillos (ups 6-3; aplazado del 2/6 en El Robledal) |
| 22/09 | El Fresnillo | **Cuartillos 3,5-0,5 Ingenieros Industriales** (ups 13-0) |

### 2025 · las dos ligas

**Fin de semana**: fase por puntos 9.º de 21 (Layos 108, El Robledal 115, El Fresnillo 142; total 365).
Grupo 4 de match play (Putt&Drive, GLX Golf, Cuartillos, AEPJG): 4.º con 0 puntos.

| Fecha | Dónde | Resultado |
|---|---|---|
| 13/07 | Air Golf Club | GLX Golf 3-1 Cuartillos (ups 10-3) |
| 07/09 | La Faisanera | Putt&Drive 2,5-1,5 Cuartillos (ups 6-4) |
| 28/09 | Montealvar | AEPJG 4-0 Cuartillos (ups 16-0; acta escaneada, abajo) |

**Entre semana**: fase por puntos 8.º de 16 (Las Rozas, 141). Grupo 1 de match play (Gentlemen's,
Cuartillos, Aupa, Colmenar Viejo): 3.º con 1,5 puntos.

| Fecha | Dónde | Resultado |
|---|---|---|
| 30/04 | El Encín | **Cuartillos 4-0 Aupa** (ups 20-0) |
| 20/05 | Layos | Cuartillos 1-3 Colmenar Viejo (ups 9-9) |
| 16/09 | Montealvar | Gentlemen's 2-2 Cuartillos (ups 6-11) |

**Campeonato de Madrid de CSC** (01/11): 16.º de 25, 86 puntos.

## Lo que falta

- El acta de la **semifinal de 2022** contra Sultanes del Swing (solo se publicó la de la final).
- Resultados de las **finales de 2025** (Cuartillos no las jugó; NextCaddy no los tiene).
- **Cuatro actas sin publicar** (ni en NextCaddy, ni en la web de la federación, ni en el correo):
  El Fresnillo 17/09/2022 (4-0 a Team&Friends), El Encín 30/06/2024 (Foro 2000), Air Golf Club 13/07/2025
  (GLX Golf) y Montealvar 16/09/2025 entre semana (Gentlemen's). Si alguien guardó las hojas, se añaden.
- 2020 y 2021 son otros formatos: sus circulares están, sus resultados no se han buscado.

## Partido a partido (2022 a 2025)

Leído de las actas; los datos, en [`fuentes/csc-cuartillos-2022-2025.json`](fuentes/csc-cuartillos-2022-2025.json)
(sin licencias ni hándicaps). Primero va la pareja o el jugador de Cuartillos. ✅ gana Cuartillos, ❌ pierde, ➖ empate.

**11 jun 2022 · Liga, grupo 2 · La Faisanera · contra Los Lunes al Golf** **2-2**

- ✅ Individual: Álvaro Aguirre contra Néstor González, 2&1
- ❌ Individual: Ángel Hernández contra Jesús Rodríguez Sacristán, 1 up
- ✅ Fourball: Javier Chiralt y Pablo Enrique González contra Ricardo Calviño y Hilario Colmenarejo, 3&2
- ❌ Fourball: Julio Enrique González y Javier López Gullón contra José María Paños y Pedro Blázquez, 2 up

**2 jul 2022 · Liga, grupo 2 · El Encín · contra Foro 2000** **3-1**

- ✅ Individual: Ignacio González contra Antonio Aboy, 2&1
- ✅ Individual: Ignacio Casas contra José Antonio Montes, 3&2
- ✅ Fourball: Alfonso Hidalgo y Ignacio Cadarso contra Daniel Hernán y Julián de Lago, 2&1
- ❌ Fourball: David Sequera y Javier Cervera contra José Luis Saguar y Ángel Gabino Estebaranz, 1 up

**17 sep 2022 · Liga, grupo 2 · El Fresnillo · contra Team&Friends** **4-0**

- _Acta no publicada_

**3 dic 2022 · Liga, semifinal · La Manga Club · contra Sultanes del Swing**

- _Ganó Cuartillos (jugó la final); acta no publicada_

**4 dic 2022 · Liga, final · La Manga Club · contra Arganda** **3-1**

- ✅ Fourball: Álvaro Aguirre y Javier Chiralt contra Julián Bellisco y José María Grueso, 4/3
- ✅ Fourball: David Sequera y Javier Cervera contra Juan Carlos Ruiz y Javier Villalmanzo, 1 up
- ✅ Individual: Ignacio González contra Francisco García, 1 up
- ❌ Individual: Ignacio Cadarso contra José Ignacio Alonso, 5/3

**24 jun 2023 · Fin de semana, grupo 4 · Layos · contra Arganda** **1-3**

- ❌ Individual: Ignacio Cadarso contra Francisco García, 6/5
- ❌ Individual: Javier Arcos contra José Ignacio Alonso, 5/4
- ✅ Fourball: Pablo Enrique González y Eduardo Buendía contra Julián Bellisco y Francisco Javier Hortal, 2/1
- ❌ Fourball: Vicente López Calderón y Jesús Rodríguez Touceda contra Juan Carlos Ruiz y Juan Carlos García Tornero, 5/4

**9 jul 2023 · Fin de semana, grupo 4 · Cabanillas · contra Somos Octopus** **4-0**

- ✅ Individual: Álvaro Aguirre contra Lutgardo Jiménez, 3/1
- ✅ Individual: Ignacio Casas contra Lutgardo Jiménez, 3/1
- ✅ Fourball: Álvaro Montoya y Eduardo Buendía contra Fernando García Mayo y Javier de la Iglesia, 3/2
- ✅ Fourball: Javier Cervera y Vicente López Calderón contra Jorge Navío y Claudio Fernández Barrios, 1 up
- _El acta pone a Lutgardo Jiménez en los dos individuales_

**16 sep 2023 · Fin de semana, grupo 4 · El Fresnillo · contra Sultanes del Swing** **1,5-2,5**

- ➖ Individual: Ignacio Casas contra Mark Andrew Seton, A/S
- ✅ Individual: Álvaro Montoya contra Juan Antonio Sacristán, 4/3
- ❌ Fourball: Álvaro Nieto y Francisco Javier González Salvador contra Miguel Ángel Aguilera y Borja López Fondevila, 1 up
- ❌ Fourball: Javier Cervera y Jesús Rodríguez Touceda contra Javier Sierra y David Pozo, 6/5

**22 jun 2024 · Fin de semana, grupo 1 · Layos · contra Arganda** **2-2**

- ✅ Individual: Eduardo Buendía contra José Luis Rodríguez, 7/5
- ❌ Individual: Juan José González Salvador contra José María Grueso, 4/3
- ❌ Fourball: Alejandro Arcos y Javier Arcos contra Juan Carlos Ruiz y Juan Carlos García Tornero, 2/1
- ✅ Fourball: Francisco Álvarez y Francisco Javier González Salvador contra Julián Bellisco y Silvia Calvo, 4/3

**30 jun 2024 · Fin de semana, grupo 1 · El Encín · contra Foro 2000** **1,5-2,5**

- _Aplazado del 2/6; acta no publicada_

**22 sep 2024 · Fin de semana, grupo 1 · El Fresnillo · contra Ingenieros Industriales** **3,5-0,5**

- ➖ Individual: Carlos Maestro contra Carlos Peña, A/S
- ✅ Individual: José Pablo Guil contra Javier Durán, 5/4 (retirada)
- ✅ Fourball: Ángel Hernández y Ruslan Kochman contra Jaime Cardenal y Fabienne Lochet, 7/6
- ✅ Fourball: Juan José González Salvador y Francisco Javier González Salvador contra Pablo Andina y Luis Alberto Domínguez, 1 up

**30 abr 2025 · Entre semana, grupo 1 · El Encín · contra Aupa Golf** **4-0**

- ✅ Individual: Carlos Maestro contra Andrés Sierra, 6/5
- ✅ Individual: Alfonso Hidalgo contra Rafael Guillén, 6/5
- ✅ Fourball: Eduardo Buendía y David Sequera contra Pedro Pablo Osuna y José Luis Rosado, 2/1
- ✅ Fourball: Antonio Carmona y Juan Luis Sanz Hurtado contra Antonio Martínez Santana y José Luis Duque, 6/5

**20 may 2025 · Entre semana, grupo 1 · Layos · contra Colmenar Viejo** **1-3**

- ❌ Individual: Ignacio González contra Abel Recuero, 3/2
- ❌ Individual: David Sequera contra Julián Gómez Berrocal, 1 up
- ✅ Fourball: Javier Chiralt y Juan Luis Sanz Hurtado contra Juan Millán y Santiago Sánchez Ferrer, 9/8
- ❌ Fourball: Antonio Carmona y Jesús Rodríguez Touceda contra Jesús Salinas y Mariano Berzosa, 5/3

**13 jul 2025 · Fin de semana, grupo 4 · Air Golf Club · contra GLX Golf** **1-3**

- _Acta no publicada_

**7 sep 2025 · Fin de semana, grupo 4 · La Faisanera · contra Putt&Drive** **1,5-2,5**

- ❌ Individual: Ignacio Cadarso contra Cristina López, 2 up
- ❌ Individual: José Pablo Guil contra Francisco Herencias, 4&3
- ✅ Fourball: Francisco Álvarez y Julio Enrique González contra David González García y Manuel Rodríguez Núñez, 4&2
- ➖ Fourball: Javier Cervera y Vicente López Calderón contra Ignacio Yágüez y Patricia Largo, A/S

**16 sep 2025 · Entre semana, grupo 1 · Montealvar · contra Gentlemen's** **2-2**

- _Acta no publicada_

**28 sep 2025 · Fin de semana, grupo 4 · Montealvar · contra AEPJG** **0-4**

- ❌ Individual: Ignacio Cadarso contra Tomás Muñoz Montijano, 3&1
- ❌ Individual: José Pablo Guil contra Pedro Niembro, 5&4
- ❌ Fourball: José Antonio Santana y Ángel Santana contra Jesús Pastor y Alfonso Gutiérrez de Terán, 1 up
- ❌ Fourball: Javier Cervera y Thomas Dauterman contra Óscar Carreira y Laureano Suárez del Canto, 7&5
- _Acta escaneada, leída de la imagen_

### Balance de cada jugador (partidos con acta)

| Jugador | Partidos | Ganados | Empatados | Perdidos | Puntos |
|---|---|---|---|---|---|
| Eduardo Buendía | 4 | 4 | 0 | 0 | 4 |
| Javier Chiralt | 3 | 3 | 0 | 0 | 3 |
| Álvaro Aguirre | 3 | 3 | 0 | 0 | 3 |
| Javier Cervera | 6 | 2 | 1 | 3 | 2,5 |
| Ignacio Casas | 3 | 2 | 1 | 0 | 2,5 |
| David Sequera | 4 | 2 | 0 | 2 | 2 |
| Francisco Javier González Salvador | 3 | 2 | 0 | 1 | 2 |
| Ignacio González | 3 | 2 | 0 | 1 | 2 |
| Alfonso Hidalgo | 2 | 2 | 0 | 0 | 2 |
| Francisco Álvarez | 2 | 2 | 0 | 0 | 2 |
| Juan Luis Sanz Hurtado | 2 | 2 | 0 | 0 | 2 |
| Pablo Enrique González | 2 | 2 | 0 | 0 | 2 |
| Álvaro Montoya | 2 | 2 | 0 | 0 | 2 |
| Vicente López Calderón | 3 | 1 | 1 | 1 | 1,5 |
| Carlos Maestro | 2 | 1 | 1 | 0 | 1,5 |
| Ignacio Cadarso | 5 | 1 | 0 | 4 | 1 |
| José Pablo Guil | 3 | 1 | 0 | 2 | 1 |
| Antonio Carmona | 2 | 1 | 0 | 1 | 1 |
| Juan José González Salvador | 2 | 1 | 0 | 1 | 1 |
| Julio Enrique González | 2 | 1 | 0 | 1 | 1 |
| Ángel Hernández | 2 | 1 | 0 | 1 | 1 |
| Ruslan Kochman | 1 | 1 | 0 | 0 | 1 |
| Jesús Rodríguez Touceda | 3 | 0 | 0 | 3 | 0 |
| Javier Arcos | 2 | 0 | 0 | 2 | 0 |
| Alejandro Arcos | 1 | 0 | 0 | 1 | 0 |
| Javier López Gullón | 1 | 0 | 0 | 1 | 0 |
| José Antonio Santana | 1 | 0 | 0 | 1 | 0 |
| Thomas Dauterman | 1 | 0 | 0 | 1 | 0 |
| Álvaro Nieto | 1 | 0 | 0 | 1 | 0 |
| Ángel Santana | 1 | 0 | 0 | 1 | 0 |
