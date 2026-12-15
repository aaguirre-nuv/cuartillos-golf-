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
- Leer partido a partido las actas en PDF de 2022 a 2025 para tener jugadores y resultado de cada
  partido, como en 2026.
- 2020 y 2021 son otros formatos: sus circulares están, sus resultados no se han buscado.

## Acta de Montealvar, 28/09/2025 (leída de la imagen)

Cuartillos – AEPJG, 0-4:

| Partido | Cuartillos | AEPJG | Ganador |
|---|---|---|---|
| Individual | Ignacio Cadarso | Tomás Muñoz Montijano | AEPJG 3&1 |
| Individual | José Pablo Guil | Pedro Niembro Sandres | AEPJG 5&4 |
| Fourball | José Antonio Santana y Ángel Santana | Jesús Pastor y Alfonso Gutiérrez de Terán | AEPJG 1 up |
| Fourball | Javier Cervera y Thomas Dauterman | Óscar Carreira y Laureano Suárez del Canto | AEPJG 7&5 |
