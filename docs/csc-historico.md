# Histórico de las Ligas de Clubes sin Campo (2022 a 2026)

**Recuperado el 2026-12-15** a petición de Álvaro, como primer paso de la reforma de las CSC
([`rediseno-csc.md`](rediseno-csc.md)): tener ordenado el histórico para ver cómo era cada año y diseñar
el modelo a partir de ahí. **Todavía no se enseña en la app**: eso es parte de la reforma (freno del
2026-12-05 en `CLAUDE.md`). 2026 sale de [`fuentes/nextcaddy-2026.json`](fuentes/nextcaddy-2026.json) (`herramientas/bajar_actas.py`).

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
| 26/07 | Centro Nacional de Golf (aplazado del 13/07 en Air Golf Club) | GLX Golf 3-1 Cuartillos (ups 10-3) |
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

### 2026 · las dos ligas, formato nuevo

Detalle y fuentes de la temporada en `datos/csc.json` y [`reglamento-csc-2026.md`](reglamento-csc-2026.md).
**Entre semana**, grupo 3: 4 ganados y 2 perdidos; cuartos de final contra Goldfers en El Encín (20/10),
perdidos 1,5-2,5. **Fin de semana**: 4 ganados, 1 empatado y 1 perdido; cuartos de final contra CG Caminos en
Los Ángeles de San Rafael (15/11), perdidos 1,5-2,5. Partido a partido, abajo. En el enfrentamiento del 04/06
con Foro 2000, `datos/csc.json` pone «1DW» y «3DW» en dos partidos que el acta da por 2&1 y 3&2; los ups
oficiales (8-15) cuadran con el acta.

## Lo que falta

- ~~El acta de la semifinal de 2022~~: **recuperada de GameBook** (capturas de Álvaro, 2026-12-25): Cuartillos 3-1 Sultanes del Swing. También la jornada de El Fresnillo del 17/09/2022 (4-0 a Team&Friends). La final de 2022 en GameBook coincide con el acta.
- Resultados de las **finales de 2025** (Cuartillos no las jugó; NextCaddy no los tiene).
- **Cuatro actas sin publicar** (ni en NextCaddy, ni en la web de la federación, ni en el correo):
  El Encín 30/06/2024 (Foro 2000), Centro Nacional de Golf 26/07/2025
  (GLX Golf; aplazado del 13/07 en Air Golf Club) y Montealvar 16/09/2025 entre semana (Gentlemen's). Si alguien guardó las hojas, se añaden.
- 2020 y 2021 son otros formatos: sus circulares están, sus resultados no se han buscado.

## Partido a partido (2022 a 2026)

Leído de las actas; los datos, en [`fuentes/csc-cuartillos-2022-2026.json`](fuentes/csc-cuartillos-2022-2026.json)
(sin licencias ni hándicaps). 2026 sale de las actas de NextCaddy y cuadra, enfrentamiento a enfrentamiento,
con `datos/csc.json` (puntos y ups). Primero va la pareja o el jugador de Cuartillos. ✅ gana Cuartillos,
❌ pierde, ➖ empate.

### 2022

**11 jun · Liga, grupo 2 · La Faisanera · contra Los Lunes al Golf** **2-2**

- ✅ Individual: Álvaro Aguirre contra Néstor González, 2&1
- ❌ Individual: Ángel Hernández contra Jesús Rodríguez Sacristán, 1 up
- ✅ Fourball: Javier Chiralt y Pablo Enrique González contra Ricardo Calviño y Hilario Colmenarejo, 3&2
- ❌ Fourball: Julio Enrique González y Javier López Gullón contra José María Paños y Pedro Blázquez, 2 up

**2 jul · Liga, grupo 2 · El Encín · contra Foro 2000** **3-1**

- ✅ Individual: Ignacio González contra Antonio Aboy, 2&1
- ✅ Individual: Ignacio Casas contra José Antonio Montes, 3&2
- ✅ Fourball: Alfonso Hidalgo y Ignacio Cadarso contra Daniel Hernán y Julián de Lago, 2&1
- ❌ Fourball: David Sequera y Javier Cervera contra José Luis Saguar y Ángel Gabino Estebaranz, 1 up

**17 sep · Liga, grupo 2 · El Fresnillo · contra Team&Friends** **4-0**

- _Acta no publicada_

**3 dic · Liga, semifinal · La Manga Club · contra Sultanes del Swing**

- _Ganó Cuartillos (jugó la final); acta no publicada_

**4 dic · Liga, final · La Manga Club · contra Arganda** **3-1**

- ✅ Fourball: Álvaro Aguirre y Javier Chiralt contra Julián Bellisco y José María Grueso, 4/3
- ✅ Fourball: David Sequera y Javier Cervera contra Juan Carlos Ruiz y Javier Villalmanzo, 1 up
- ✅ Individual: Ignacio González contra Francisco García, 1 up
- ❌ Individual: Ignacio Cadarso contra José Ignacio Alonso, 5/3

### 2023

**24 jun · Fin de semana, grupo 4 · Layos · contra Arganda** **1-3**

- ❌ Individual: Ignacio Cadarso contra Francisco García, 6/5
- ❌ Individual: Javier Arcos contra José Ignacio Alonso, 5/4
- ✅ Fourball: Pablo Enrique González y Eduardo Buendía contra Julián Bellisco y Francisco Javier Hortal, 2/1
- ❌ Fourball: Vicente López Calderón y Jesús Rodríguez Touceda contra Juan Carlos Ruiz y Juan Carlos García Tornero, 5/4

**9 jul · Fin de semana, grupo 4 · Cabanillas · contra Somos Octopus** **4-0**

- ✅ Individual: Álvaro Aguirre contra Lutgardo Jiménez, 3/1
- ✅ Individual: Ignacio Casas contra Lutgardo Jiménez, 3/1
- ✅ Fourball: Álvaro Montoya y Eduardo Buendía contra Fernando García Mayo y Javier de la Iglesia, 3/2
- ✅ Fourball: Javier Cervera y Vicente López Calderón contra Jorge Navío y Claudio Fernández Barrios, 1 up
- _El acta pone a Lutgardo Jiménez en los dos individuales_

**16 sep · Fin de semana, grupo 4 · El Fresnillo · contra Sultanes del Swing** **1,5-2,5**

- ➖ Individual: Ignacio Casas contra Mark Andrew Seton, A/S
- ✅ Individual: Álvaro Montoya contra Juan Antonio Sacristán, 4/3
- ❌ Fourball: Álvaro Nieto y Francisco Javier González Salvador contra Miguel Ángel Aguilera y Borja López Fondevila, 1 up
- ❌ Fourball: Javier Cervera y Jesús Rodríguez Touceda contra Javier Sierra y David Pozo, 6/5

### 2024

**22 jun · Fin de semana, grupo 1 · Layos · contra Arganda** **2-2**

- ✅ Individual: Eduardo Buendía contra José Luis Rodríguez, 7/5
- ❌ Individual: Juan José González Salvador contra José María Grueso, 4/3
- ❌ Fourball: Alejandro Arcos y Javier Arcos contra Juan Carlos Ruiz y Juan Carlos García Tornero, 2/1
- ✅ Fourball: Francisco Álvarez y Francisco Javier González Salvador contra Julián Bellisco y Silvia Calvo, 4/3

**30 jun · Fin de semana, grupo 1 · El Encín · contra Foro 2000** **1,5-2,5**

- _Aplazado del 2/6; acta no publicada_

**22 sep · Fin de semana, grupo 1 · El Fresnillo · contra Ingenieros Industriales** **3,5-0,5**

- ➖ Individual: Carlos Maestro contra Carlos Peña, A/S
- ✅ Individual: José Pablo Guil contra Javier Durán, 5/4 (retirada)
- ✅ Fourball: Ángel Hernández y Ruslan Kochman contra Jaime Cardenal y Fabienne Lochet, 7/6
- ✅ Fourball: Juan José González Salvador y Francisco Javier González Salvador contra Pablo Andina y Luis Alberto Domínguez, 1 up

### 2025

**30 abr · Entre semana, grupo 1 · El Encín · contra Aupa Golf** **4-0**

- ✅ Individual: Carlos Maestro contra Andrés Sierra, 6/5
- ✅ Individual: Alfonso Hidalgo contra Rafael Guillén, 6/5
- ✅ Fourball: Eduardo Buendía y David Sequera contra Pedro Pablo Osuna y José Luis Rosado, 2/1
- ✅ Fourball: Antonio Carmona y Juan Luis Sanz Hurtado contra Antonio Martínez Santana y José Luis Duque, 6/5

**20 may · Entre semana, grupo 1 · Layos · contra Colmenar Viejo** **1-3**

- ❌ Individual: Ignacio González contra Abel Recuero, 3/2
- ❌ Individual: David Sequera contra Julián Gómez Berrocal, 1 up
- ✅ Fourball: Javier Chiralt y Juan Luis Sanz Hurtado contra Juan Millán y Santiago Sánchez Ferrer, 9/8
- ❌ Fourball: Antonio Carmona y Jesús Rodríguez Touceda contra Jesús Salinas y Mariano Berzosa, 5/3

**26 jul · Fin de semana, grupo 4 · Centro Nacional de Golf (aplazado del 13 jul en Air Golf Club) · contra GLX Golf** **1-3**

- _Acta no publicada_

**7 sep · Fin de semana, grupo 4 · La Faisanera · contra Putt&Drive** **1,5-2,5**

- ❌ Individual: Ignacio Cadarso contra Cristina López, 2 up
- ❌ Individual: José Pablo Guil contra Francisco Herencias, 4&3
- ✅ Fourball: Francisco Álvarez y Julio Enrique González contra David González García y Manuel Rodríguez Núñez, 4&2
- ➖ Fourball: Javier Cervera y Vicente López Calderón contra Ignacio Yágüez y Patricia Largo, A/S

**16 sep · Entre semana, grupo 1 · Montealvar · contra Gentlemen's** **2-2**

- _Acta no publicada_

**28 sep · Fin de semana, grupo 4 · Montealvar · contra AEPJG** **0-4**

- ❌ Individual: Ignacio Cadarso contra Tomás Muñoz Montijano, 3&1
- ❌ Individual: José Pablo Guil contra Pedro Niembro, 5&4
- ❌ Fourball: José Antonio Santana y Ángel Santana contra Jesús Pastor y Alfonso Gutiérrez de Terán, 1 up
- ❌ Fourball: Javier Cervera y Thomas Dauterman contra Óscar Carreira y Laureano Suárez del Canto, 7&5
- _Acta escaneada, leída de la imagen_

### 2026

**16 abr · Entre semana, grupo 3 · B.A. de Torrejón · contra Foro 2000** **2-1**

- ➖ Fourball: Álvaro Montoya y Alfonso Hidalgo contra Fco. Javier Garcia-Quijada Luaces y Fernando Martull Fariñas, A/S
- ✅ Fourball: Javier Chiralt y Álvaro Aguirre contra Ignacio Pisani Seoane y Felipe Agustin Pisani Seoane, 7&5
- ➖ Fourball: Juan José González Salvador y Jesús Rodríguez Touceda contra Jose Lillo Rayero y Almudena De Santiago Peña, A/S

**18 abr · Fin de semana, grupo 5 · Montealvar · contra Approach y Putt** **2-1**

- ✅ Individual: Ángel Hernández contra Francisco Jose Sastre Gutierrez, 1UP
- ❌ Fourball: Alejandro Arcos y Javier Arcos contra Ivan Luis Ramiro y David Duran Perez, 3&1
- ✅ Fourball: Francisco Hidalgo y Santiago Díaz contra David Escudero Carmona y Javier Romo Martinez, 3&2

**30 abr · Entre semana, grupo 3 · La Faisanera · contra Grow Golf** **2-1**

- ✅ Fourball: Carlos Maestro y David Sequera contra Emmanuel Marchand y Alfonso Perez Ferreiro, 2&1
- ✅ Fourball: Álvaro Aguirre y Javier Chiralt contra Jorge Chamochin Escribano y Fco. Javier Fernandez Alvaro, 5&3
- ❌ Fourball: Julio Enrique González y Jesús Rodríguez Touceda contra Angel Jimenez Bariñaga y Luis Maria Giaretta Roncal, 3&2

**9 may · Fin de semana, grupo 5 · El Robledal Golf · contra Putt & Drive** **2-1**

- ✅ Individual: José Pablo Guil contra Fernando Chaparro Reboredo, 4&2
- ✅ Fourball: Ángel Santana y José Antonio Santana contra Alberto Ruiz Lopez y Carlos Roos Peñaloza, 4&3
- ❌ Fourball: Jorge Alberto Martínez y Francisco Javier González Salvador contra Cristina Lopez Diaz y Francisco Herencias Lopez, 4&3

**14 may · Entre semana, grupo 3 · El Robledal Golf · contra Club El Estudiante** **1-2**

- ❌ Fourball: Alfonso Hidalgo y Javier Chiralt contra Alvaro Hernandez Ruiz y Diego Zulueta Piastra, 3&1
- ✅ Fourball: Antonio Carmona y Julio Enrique González contra Pablo Segura Barranco y Carlos Alberto Calderon Ramos, 3&1
- ❌ Fourball: Juan José González Salvador y Jesús Rodríguez Touceda contra Ignacio Bel Lizarraga y Damaso Nef Gonzalez, 2&1

**23 may · Fin de semana, grupo 5 · Palomarejos · contra Foro 2000** **2-1**

- ✅ Individual: José Pablo Guil contra Daniel Hernan Cristobal, 3&1
- ➖ Fourball: Francisco Álvarez y Vicente López Calderón contra Ruben Sanchez Diaz y Cristian Camiña Montes, A/S
- ➖ Fourball: Santiago Díaz y Francisco Javier González Salvador contra Luis Gutierrez Meyer y Mario Torices Fernandez, A/S

**4 jun · Entre semana, grupo 3 · Air Golf Club · contra Foro 2000** **2-4**

- ✅ Individual: Álvaro Montoya contra David Lopez Gallardo, 4&3
- ✅ Individual: Álvaro Aguirre contra Fco. Javier Garcia-Quijada Luaces, 4&2
- ❌ Individual: Alfonso Hidalgo contra Alvaro Lopez Montaña, 2&1
- ❌ Individual: David Sequera contra Jose Lillo Rayero, 3&2
- ❌ Individual: Julio Enrique González contra Alejandro Lopez Montaña, 7&6
- ❌ Individual: Juan José González Salvador contra Felix Garrido Morcillo, 3&2

**13 jun · Fin de semana, grupo 5 · Layos · contra Approach y Putt** **2,5-2,5**

- ❌ Individual: Ángel Hernández contra Carlos Casal Cañizares, 5&3
- ✅ Individual: Jaime Villanueva contra Daniel Rodriguez Martinez, 2&1
- ❌ Individual: Jorge Alberto Martínez contra David Duran Perez, 1UP
- ➖ Individual: Álvaro Nieto contra Javier Romo Martinez, A/S
- ✅ Individual: Santiago Díaz contra Alejandro Valdivieso Martinez, 3&2

**10 sep · Entre semana, grupo 3 · Montealvar · contra Grow Golf** **4-2**

- ✅ Individual: Carlos Maestro contra Jorge Martinez Quintas, 3&1
- ❌ Individual: Álvaro Montoya contra Jose Marcos Carballo Diaz, 5&4
- ✅ Individual: Álvaro Aguirre contra Fco. Javier Fernandez Alvaro, 5&4
- ✅ Individual: Alfonso Hidalgo contra Luis Maria Giaretta Roncal, 3&1
- ✅ Individual: Javier Chiralt contra Jorge Chamochin Escribano, 7&6
- ❌ Individual: Antonio Carmona contra Angel Jimenez Bariñaga, 2&1

**27 sep · Fin de semana, grupo 5 · Cabanillas · contra Putt & Drive** **4-1**

- ✅ Individual: Ángel Santana contra Fernando Chaparro Reboredo, 2&1
- ➖ Individual: Ángel Hernández contra Cristina Lopez Diaz, A/S
- ➖ Individual: Santiago Díaz contra David Gonzalez Garcia, A/S
- ✅ Individual: Francisco Hidalgo contra Carlos Roos Peñaloza, 5&4
- ✅ Individual: Vicente López Calderón contra Francisco Herencias Lopez, 5&3

**1 oct · Entre semana, grupo 3 · El Fresnillo · contra Club El Estudiante** **4-2**

- ➖ Individual: Carlos Maestro contra Alvaro Hernandez Ruiz, A/S
- ❌ Individual: Ignacio González contra Diego Zulueta Piastra, 5&4 (incomparecencia: se pierde 5&4)
- ➖ Individual: Álvaro Montoya contra Ignacio Bel Lizarraga, A/S
- ✅ Individual: Álvaro Aguirre contra Damaso Nef Gonzalez, 3&2
- ✅ Individual: Eduardo Buendía contra Carlos Afan De Ribera Garcia-Liñan, 2&1
- ✅ Individual: Javier Chiralt contra Francisco Navacerrada Parrilla, 3&2

**4 oct · Fin de semana, grupo 5 · La Faisanera · contra Foro 2000** **1-4**

- ❌ Individual: José Pablo Guil contra Geoffrey Lonca, 3&2
- ✅ Individual: Francisco Álvarez contra Jose Antonio Montes Alonso, 5&3
- ❌ Individual: Vicente López Calderón contra Antonio Aboy Sáez, 1UP
- ❌ Individual: Jorge Alberto Martínez contra Marco Frau Madrid, 6&5
- ❌ Individual: Francisco Javier González Salvador contra Mario Torices Fernandez, 2UP

**20 oct · Entre semana, cuartos de final · El Encín · contra Goldfers** **1,5-2,5**

- ✅ Individual: Álvaro Aguirre contra Alfonso Del Rio Lavin, 3&2
- ❌ Individual: Eduardo Buendía contra Cesar De Gongora Escriva De Romani, 5&4
- ➖ Fourball: Álvaro Montoya y Javier Chiralt contra Juan Antonio Sacristan Barrios y David Pozo Ortega, A/S
- ❌ Fourball: Ignacio González y David Sequera contra Emilio Menguez Montero y Francisco Carlavilla Cubillo, 2UP

**15 nov · Fin de semana, cuartos de final · Los Ángeles de San Rafael · contra CG Caminos** **1,5-2,5**

- ❌ Individual: José Pablo Guil contra Alvaro Ruiz Avila, 7&6
- ❌ Individual: Ángel Santana contra Jose Antonio Ortega Martinez, 1UP
- ✅ Fourball: Ángel Hernández y Santiago Díaz contra Abad Ramos Infante y Felix Sancho Colmenarejo, 3&2 (sin terminar en el acta)
- ➖ Fourball: José Antonio Santana y Vicente López Calderón contra Mariano Calabuig Vergara y Fernando Alvarez Bermejo, A/S (sin terminar en el acta)

### Balance de cada jugador, 2022 a 2026 (partidos con acta)

Cada partido cuenta para los dos de la pareja en los fourball. No cuenta la incomparecencia de 2026.

| Jugador | Partidos | Ganados | Empatados | Perdidos | Puntos | % |
|---|---|---|---|---|---|---|
| Álvaro Aguirre | 9 | 9 | 0 | 0 | 9 | 100 % |
| Javier Chiralt | 9 | 7 | 1 | 1 | 7,5 | 83 % |
| Eduardo Buendía | 6 | 5 | 0 | 1 | 5 | 83 % |
| Álvaro Montoya | 7 | 3 | 3 | 1 | 4,5 | 64 % |
| Carlos Maestro | 5 | 3 | 2 | 0 | 4 | 80 % |
| Santiago Díaz | 5 | 3 | 2 | 0 | 4 | 80 % |
| Vicente López Calderón | 7 | 2 | 3 | 2 | 3,5 | 50 % |
| Alfonso Hidalgo | 6 | 3 | 1 | 2 | 3,5 | 58 % |
| Ángel Hernández | 6 | 3 | 1 | 2 | 3,5 | 58 % |
| Francisco Álvarez | 4 | 3 | 1 | 0 | 3,5 | 88 % |
| David Sequera | 7 | 3 | 0 | 4 | 3 | 43 % |
| José Pablo Guil | 7 | 3 | 0 | 4 | 3 | 43 % |
| Francisco Javier González Salvador | 6 | 2 | 1 | 3 | 2,5 | 42 % |
| Javier Cervera | 6 | 2 | 1 | 3 | 2,5 | 42 % |
| Ignacio Casas | 3 | 2 | 1 | 0 | 2,5 | 83 % |
| Julio Enrique González | 5 | 2 | 0 | 3 | 2 | 40 % |
| Antonio Carmona | 4 | 2 | 0 | 2 | 2 | 50 % |
| Ignacio González | 4 | 2 | 0 | 2 | 2 | 50 % |
| Ángel Santana | 4 | 2 | 0 | 2 | 2 | 50 % |
| Francisco Hidalgo | 2 | 2 | 0 | 0 | 2 | 100 % |
| Juan Luis Sanz Hurtado | 2 | 2 | 0 | 0 | 2 | 100 % |
| Pablo Enrique González | 2 | 2 | 0 | 0 | 2 | 100 % |
| Juan José González Salvador | 5 | 1 | 1 | 3 | 1,5 | 30 % |
| José Antonio Santana | 3 | 1 | 1 | 1 | 1,5 | 50 % |
| Ignacio Cadarso | 5 | 1 | 0 | 4 | 1 | 20 % |
| Jaime Villanueva | 1 | 1 | 0 | 0 | 1 | 100 % |
| Ruslan Kochman | 1 | 1 | 0 | 0 | 1 | 100 % |
| Jesús Rodríguez Touceda | 6 | 0 | 1 | 5 | 0,5 | 8 % |
| Álvaro Nieto | 2 | 0 | 1 | 1 | 0,5 | 25 % |
| Javier Arcos | 3 | 0 | 0 | 3 | 0 | 0 % |
| Jorge Alberto Martínez | 3 | 0 | 0 | 3 | 0 | 0 % |
| Alejandro Arcos | 2 | 0 | 0 | 2 | 0 | 0 % |
| Javier López Gullón | 1 | 0 | 0 | 1 | 0 | 0 % |
| Thomas Dauterman | 1 | 0 | 0 | 1 | 0 | 0 % |
