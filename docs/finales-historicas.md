# Finales de temporadas anteriores (pendiente de completar)

> **Superado el 2026-12-20 por [`historia-de-la-final.md`](historia-de-la-final.md)**, que tiene la historia de
> cada año con sus fuentes. Se conserva por lo que dice del resumen de temporada. **Correcciones**, medidas en
> los datos:
> - La captura de 2024 **no** coincide golpe a golpe con lo cargado: David Sequera tiene 90 brutos en
>   GameBook y 89 en `2024:11` (y en el Excel del torneo). El resto de la captura sí cuadra. Causa: se leyó
>   la captura sin cruzar cada bruto con el dato.
> - 2022 y 2023 no están «como torneo normal»: su T11 es `tipoTorneo: 4` (normal es 2). 2022 fue la Final
>   con ventaja por puesto (−10 a −1, el neto guardado ya la lleva) y 2023 la de triple de puntos.
> - 2025 ya está cargada (campeón Jorge Alberto Martínez Sánchez, 69 − 13 = 56) y 2024 completada con la
>   ventaja y la tarjeta de David corregida (hoyo 8: 7), campeón Ángel Hernández (63).
> - El empate a 65 de 2024 lo resuelve el hándicap de juego más bajo (`desempates.md`): Guil (7) antes que
>   Javier Arcos (12).

Para el resumen de la temporada (`#/resumen/<año>`, Álvaro 2026-12-20): el podio de cada año es el **resultado final
de la Liga** (neto de la Final menos los golpes de ventaja de la Liga regular, `clasificacionGeneral` y `netoFinal`
en `clasificacion_<año>.json`). Solo 2026 lo tiene completo. Estado al 2026-12-20:

| Temporada | Final en los datos | Qué falta |
|---|---|---|
| 2021 | No hay torneo de tipo Final | Saber si hubo Final y su clasificación |
| 2022 | No (el T11, Olivar 17/12, está como torneo normal) | Ídem |
| 2023 | No (el T11, Santander 16/12, está como torneo normal) | Confirmar si fue la Final |
| 2024 | Sí, `2024:11` Santander 21/12, resultados del día cargados | Los **golpes de ventaja**: su podio sale hoy por neto del día |
| 2025 | `2025:11` Olivar 29/11, marcada `jugado: 0`, sin resultados | Si se jugó, su clasificación |
| 2026 | Completa (las dos rondas de golfdirecto) | — |

## 2024

Álvaro mandó una captura de «Final Cuartillos · Golf Santander» (pestaña scratch): coincide golpe a golpe con lo
cargado en `2024:11` (Ángel Hernández 81, Alejandro Arcos 81, Ángel Santana 83, Montoya 84, Javier Arcos 86, Carlos
Maestro 86, Guil 88, David Sequera 90…). Los resultados del día están bien.

**Sin confirmar:** si en 2024 la ventaja era como en 2026 (1 golpe por cada 100 puntos de `clas_matrix_2024`,
redondeando: `int(total/100+0.5)`). Con esa regla, el resultado final sería (calculado por Claude, **no cargado**):

| | Jugador | Neto | Ventaja | Final |
|---|---|---|---|---|
| 1 | Ángel Hernández | 71 | 8 | 63 |
| 2 | Javier Arcos | 74 | 9 | 65 |
| 2 | José Pablo Guil | 81 | 16 | 65 |
| 4 | David Sequera | 72 | 6 | 66 |
| 5 | Ángel Santana | 76 | 9 | 67 |
| 5 | Juanjo Gonzalez Salvador | 81 | 14 | 67 |

El empate a 65 habría que resolverlo con el desempate de la Final de ese año (no deducirlo del dato:
`docs/desempates.md`). Al confirmarlo Álvaro, se añaden `golpesVentaja`, `netoFinal` y `clasificacionGeneral` a las
filas de `2024:11` y el resumen lo enseña solo.
