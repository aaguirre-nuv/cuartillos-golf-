# Formato de `datos/csc/<año>.json` · histórico de las Ligas de Clubes sin Campo

Concreción del §2–4 de [`modelo-csc.md`](modelo-csc.md) para publicar **todo lo que tengamos de cada temporada**
(decisión de Álvaro del 2026-12-25), no solo lo de Cuartillos. Un fichero por temporada, de 2022 en adelante, todos
con la misma forma. Lo que la Federación publica se copia tal cual (clasificaciones, resultados); lo que se puede
calcular (clasificación de un grupo, balance de un jugador) no se guarda.

```jsonc
{
  "temporada": 2023,
  "fuentes": ["docs/fuentes/rfgm-csc/2023-07-circular-de-clubes-sin-campo-2023.pdf", "…"],
  "notas": ["Lo que falta o no cuadra, en frases: «no se publicó el acta de …»"],
  "competiciones": [
    {
      "id": "FS",                 // L (liga única, 2022) | ES | FS | CM (Campeonato de Madrid) | TP (Torneo de Primavera) | SC (Supercopa) | otra sigla corta
      "tipo": "liga",             // liga | prueba (un día suelto)
      "nombre": "Liga de fin de semana",
      "circular": "docs/fuentes/rfgm-csc/2023-07-circular-de-clubes-sin-campo-2023.pdf",
      "reglas": { "limiteHcp": [26.4, 30.4], "pctIndividual": 100, "jugadoresStableford": 6, "partidos": "2 individuales y 2 fourball" },
      "campeon": "Club que ganó, si se sabe",
      "fases": [ /* en orden, ver abajo */ ]
    }
  ]
}
```

## Fases

**Stableford** (fase por puntos de la liga, o una prueba como el Campeonato de Madrid):

```jsonc
{
  "id": "puntos", "tipo": "stableford", "nombre": "Fase por puntos", "pasan": 16,
  "jornadas": [
    { "fecha": "2023-03-19", "campo": "Montealvar", "fuente": "docs/fuentes/…pdf",
      "clasificacion": [ { "puesto": 1, "club": "Foro 2000", "puntos": 172,
                           "jugadores": [ { "nombre": "Nombre Apellido", "puntos": 34, "hcp": 12.3 } ] } ] }
  ],
  "clasificacion": [ { "puesto": 1, "club": "Foro 2000", "puntos": 512, "parciales": [172, 170, 170] } ]   // la general de la fase, tal cual la publica la Federación
}
```

`jugadores`, `hcp` y `parciales` solo si la fuente los trae. Una jornada sin clasificación publicada va igual, con
`"clasificacion": []` y una nota.

**Grupos** (match play todos contra todos):

```jsonc
{ "id": "grupos", "tipo": "grupos", "nombre": "Fase match play", "pasan": "primero de cada grupo",
  "grupos": [ { "id": "g1", "nombre": "Grupo 1", "clubes": ["Banco de España", "Foro 2000", "Galaxia Golf", "Colmenar Viejo"] } ],
  "encuentros": [ /* ver abajo, con "grupo": "g1" */ ] }
```

**Cuadro** (eliminatorias):

```jsonc
{ "id": "final", "tipo": "cuadro", "nombre": "Fase final", "rondas": ["cuartos", "semifinal", "final", "tercer puesto"],
  "encuentros": [ /* con "ronda": "semifinal" */ ] }
```

## Encuentro

```jsonc
{
  "id": "2023-FS-g4-1",                  // <año>-<competición>-<grupo o ronda>-<n.º>
  "grupo": "g4",                         // o "ronda": "final"
  "jornada": 1,                          // si la hay
  "fecha": "2023-06-24", "campo": "Layos",
  "equipos": [ { "club": "Cuartillos", "puntos": 1, "ups": 2 }, { "club": "Arganda", "puntos": 3, "ups": 16 } ],
  "estado": "jugado",                    // jugado (con acta) | sinActa (resultado sí, partidos no) | noJugado (renuncia…; explicar en "nota")
  "acta": "docs/fuentes/csc-2023/…pdf",  // de dónde salen los partidos
  "partidos": [
    { "orden": 1, "tipo": "fourball",    // individual | fourball
      "lados": [ { "jugadores": ["Álvaro Aguirre", "Javier Chiralt"] }, { "jugadores": ["Fulano", "Mengano"] } ],
      "ganador": 0,                      // 0 o 1 (índice en equipos/lados), null si empate (A/S)
      "margen": "4/3",                   // tal cual el acta: 4/3, 1 up, A/S…
      "nota": "incomparecencia" }        // solo si hace falta
  ],
  "nota": "solo si hace falta"
}
```

- El orden de `equipos` y de `lados` es el mismo en el encuentro y en cada partido.
- `puntos` es el resultado del encuentro (4-0, 2,5-1,5…) y `ups`, los ups oficiales.
- **Nombres de club**: en forma legible («Banco de España», «Golf de Golfos», «Sultanes del Swing»), no en
  mayúsculas, y siempre el mismo dentro del año. Los alias entre años los une `datos/csc/clubes.json`.
- **Nombres de jugadores**: tal cual el acta, en forma legible. Los de Cuartillos, con su `nombre` de `datos/jugadores.json`
  (el de la app; unificados el 2026-12-25), para poder sumar su historial.
- Fechas ISO (`AAAA-MM-DD`). Campos por su nombre corto habitual («El Encín», «La Faisanera», «Layos»).
