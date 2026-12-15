# Histórico de las Ligas de Clubes sin Campo (2024 y 2025)

**Recuperado el 2026-12-15** a petición de Álvaro, como primer paso de la reforma de las CSC
([`rediseno-csc.md`](rediseno-csc.md)): tener ordenado el histórico para ver cómo era cada año y diseñar
el modelo a partir de ahí. **Todavía no se enseña en la app**: eso es parte de la reforma (freno del
2026-12-05 en `CLAUDE.md`). 2026 ya estaba: [`fuentes/nextcaddy-2026.json`](fuentes/nextcaddy-2026.json).

## De dónde sale

- **NextCaddy**, comité de Clubes sin Campo de la Federación de Madrid:
  `herramientas/bajar_csc_historico.py <año>` → [`fuentes/nextcaddy-csc-2024.json`](fuentes/nextcaddy-csc-2024.json)
  y [`fuentes/nextcaddy-csc-2025.json`](fuentes/nextcaddy-csc-2025.json) (15 y 17 competiciones), y los PDF
  que publica cada jornada en `fuentes/csc-2024/` y `fuentes/csc-2025/` (actas de enfrentamientos,
  clasificaciones por equipos y cuadros). Cómo se llega a ellos, en la cabecera del guion: las páginas de
  jornada ya no enlazan sus resultados, así que se usa el listado del comité por año y la llamada de
  clasificaciones. Hay competiciones del comité desde 2022 (8 en 2022 y 16 en 2023), sin bajar.
- **Gmail de Álvaro** (correos de la federación reenviados por David): el cuadro de grupos de fin de
  semana de 2025 (`fuentes/csc-2025/correo-2025-09-17-cuadro-match-fs.pdf`) y el aplazamiento del partido
  con Foro 2000 de 2024.
- El acta de Montealvar del 28/09/2025 es una imagen escaneada: leída a mano (abajo).

## Cómo era cada año

Las dos ligas (entre semana y fin de semana) tenían en 2024 y 2025 **dos fases**:

1. **Fase por puntos**: jornadas en un campo, **Stableford hándicap por equipos**. NextCaddy da la
   clasificación por equipos (con sus jugadores y hándicap) y la individual (puntos de cada uno).
2. **Fase match play** por grupos de 4: cada día dos enfrentamientos por grupo, con 6 jugadores por
   equipo, **2 individuales y 2 fourball hándicap** (4 puntos), desempate por ups del enfrentamiento
   directo. Pasaban a las finales los primeros de grupo y el mejor segundo. Las finales (semifinal,
   final y 3º-4º) se jugaban en noviembre o diciembre.

En **2026** el formato cambió: clasificatorio, grupos por enfrentamientos de ida y vuelta y cuartos,
semifinal y final (ver [`reglamento-csc-2026.md`](reglamento-csc-2026.md)).

## Cuartillos, temporada a temporada

### 2024 · solo fin de semana

En entre semana Cuartillos no jugó (no aparece en ninguna jornada ni en los grupos).

| Fecha | Dónde | Fase | Resultado de Cuartillos |
|---|---|---|---|
| 24/03 | Montealvar | Puntos | 15º, 128 puntos |
| 21/04 | La Faisanera | Puntos | 14º, 119 |
| 05/05 | ASR | Puntos | 12º, 113 |
| 16/06 | El Encín | Match play | contra **Foro 2000** (aplazado del 2/6 en El Robledal): **resultado desconocido** |
| 22/06 | Layos | Match play | **Arganda 2-2 Cuartillos**, ups 6-11 |
| 22/09 | El Fresnillo | Match play | **Cuartillos 3,5-0,5 Ingenieros Industriales** (un empate y tres ganados) |

No llegó a las finales: los cuadros de las finales de 2024 (`59134`, `59136`) no lo incluyen. Supercopa:
Foro 2000 contra Tres Cantos.

### 2025 · las dos ligas

**Fin de semana** · fase por puntos y grupo 4 de match play (Putt&Drive, GLX Golf, Cuartillos, AEPJG):

| Fecha | Dónde | Fase | Resultado de Cuartillos |
|---|---|---|---|
| 26/04 | Layos | Puntos | en la clasificación por equipos (PDF) |
| 25/05 | El Robledal | Puntos | 14º, 115 puntos |
| 22/06 | El Fresnillo | Puntos | en la clasificación por equipos (PDF) |
| 13/07 | Air Golf Club | Match play | GLX Golf 3-1 Cuartillos |
| 07/09 | La Faisanera | Match play | Putt&Drive 2,5-1,5 Cuartillos |
| 28/09 | Montealvar | Match play | **AEPJG 4-0 Cuartillos** (acta escaneada) |

**Entre semana** · grupo 1 de match play (Gentlemen's, Cuartillos, Aupa, Colmenar Viejo), **3º del grupo
con 1,5 puntos**:

| Fecha | Dónde | Resultado |
|---|---|---|
| 30/04 | El Encín | **Cuartillos 4-0 Aupa** (20-0 ups) |
| 20/05 | Layos | Cuartillos 1-3 Colmenar Viejo |
| 16/09 | Montealvar | Gentlemen's 2-2 Cuartillos (6-11 ups) |

Ni en una liga ni en la otra llegó a las finales del 29/11/2025. **De esas finales NextCaddy no tiene
resultados** y en el correo no hay nada: si interesa quién ganó, habrá que pedirlo a la federación.

## Lo que falta

- El partido con **Foro 2000 del 16/06/2024** (no está en NextCaddy ni en el correo).
- Las **finales de 2025** (no jugó Cuartillos).
- Leer partido a partido (jugadores y resultado) las actas en PDF, para que los enfrentamientos de 2024
  y 2025 tengan el mismo detalle que los de 2026. Las de texto se leen solas; la de Montealvar 2025 es una
  imagen.
- 2022 y 2023, si se quiere ir más atrás.

## Acta de Montealvar, 28/09/2025 (leída de la imagen)

Cuartillos – AEPJG, 0-4:

| Partido | Cuartillos | AEPJG | Ganador |
|---|---|---|---|
| Individual | Ignacio Cadarso | Tomás Muñoz Montijano | AEPJG 3&1 |
| Individual | José Pablo Guil | Pedro Niembro Sandres | AEPJG 5&4 |
| Fourball | José Antonio Santana y Ángel Santana | Jesús Pastor y Alfonso Gutiérrez de Terán | AEPJG 1 up |
| Fourball | Javier Cervera y Thomas Dauterman | Óscar Carreira y Laureano Suárez del Canto | AEPJG 7&5 |
