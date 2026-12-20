# Historia de la Final del circuito interno, temporada a temporada

Reconstruida el 2026-12-20 a petición de Álvaro, que no recordaba desde qué año hay Final ni con qué formato.
Fuentes: la carpeta de OneDrive de Álvaro `Golf\Cuartillos` (subcarpetas `Comité Dirección` y `Liga Cuartilla`,
de donde tiraban los `.pbix`), que **no** está en el repo porque las actas llevan datos privados, y los
`datos/` del repo (2021-2026). Se separa lo **medido** en los datos de lo **leído** en un documento.

## Resumen

| Temporada | ¿Final? | Formato | Fuente |
|---|---|---|---|
| 2018-2019 | No | Orden de mérito (12 torneos, abril 2018 a marzo 2019). Campeón: Nacho González. | Leído: reunión del 17/09/2019 |
| 2019-2020 | Sí, la primera con ese nombre: 19/12/2020, Centro Nacional | Previsto en septiembre de 2019: 3 torneos de *playoff* (abril a junio de 2020). El modelo de puntos de la temporada tenía el tipo «The Finals» con el doble de puntos que un torneo normal. La pandemia alargó la temporada hasta diciembre de 2020. **No se ha podido confirmar** si esa Final se jugó con puntos dobles o con otra regla: el fichero del torneo solo trae la exportación de GameBook. | Leído: reunión 09/2019, `2019-2020\Torneos\2020-12-19 Centro Nacional (Final)` |
| 2021 | Aprobada, no consta jugada | La asamblea del 17/01/2021 aprueba un «Torneo de Navidad» en el que cada uno sale con la ventaja ganada en la liga, y que da el campeón. En los datos hay 9 torneos, el último el 13/11/2021, y ninguno es Final. Existe una lista de salida del 11/12/2021 en el Centro Nacional que no aparece en la clasificación de la liga. **Abierto**: qué fue ese torneo. | Leído: acta 2020 (fechada 17/01/2021) y notas de esa asamblea. Medido: `calendario.json`, `Clasificación_2021.xlsx` |
| 2022 | Sí: T11, 17/12/2022, Olivar | **Golpes de ventaja por puesto** en la clasificación: 1º −10, 2º −8, 3º −6, 4º −5, 5º −4, 6º −3, 7º −2, 8º −1 y del 9º en adelante 0. El ganador de la Final es el Jugador del año: **Ángel Hernández** (67 − 2 = 65). | Leído: acta de la asamblea de 2022. Medido: el repo guarda en esa Final el neto ya con la ventaja (Ángel 65), y la hoja «TorneoFinal» de `Cambio Sistema 2023` coincide |
| 2023 | Sí: T11, 16/12/2023, Santander | **«The Final»: el triple de puntos** (1º 1.800, 2º 990, 3º 630…), que se suman a la liga. Sin golpes de ventaja. Ganó la Final Álvaro Aguirre y la Liga, Nacho Casas (2.785 puntos). | Leído: el acta de 2023 solo dice «consideración especial»; el sistema sale de `Cambio Sistema 2023 - Análisis de Resultados.xlsx`. Medido: puntos del T11 en `clasificacion_2023.json` |
| 2024 | Sí: T11, 21/12/2024, Santander | **Golpes de ventaja por puntos: 100 puntos = 1 golpe**, con redondeo; quien gana la Final con la ventaja es el campeón del año. | Leído: acta de la asamblea de 2024. **En el repo falta la ventaja**: la Final está ordenada solo por neto (ver abajo) |
| 2025 | Sí: T11, Olivar | La misma regla que 2024 (100 puntos = 1 golpe). Los golpes de cada uno están en `Liga\Torneos\Año 2025\Golpes Final 2025.xlsx` (Ángel 19, Gifu 16, Monti 15…). | Leído: orden del día de 2025 y acta de 2026. **Cargada el 2026-12-20** (ver abajo): campeón Jorge Alberto Martínez Sánchez (69 − 13 = 56) |
| 2026 | Sí: T11, 19/12/2026, Santander | La misma regla (100 puntos = 1 golpe; la de 2026 corrige el ejemplo: 849 puntos son 8 golpes). En golfdirecto va en dos rondas, la 1ª ficticia con la ventaja. Campeón: Álvaro Nieto (75 − 10 = 65). | Leído: acta de 2026. Medido: `clasificacion_2026.json` |

## Huecos en los datos del repo

1. ~~**Final de 2024 sin golpes de ventaja.**~~ **Completada el 2026-12-20** (apartado propio). Lo que decía: `clasificacion_2024.json` tiene la Final (T11) con
   `clasificacionGeneral` igual al orden por neto y sin `golpesVentaja` ni `netoFinal`. Calculando la ventaja
   con los puntos de `clas_matrix_2024.json` (100 = 1, redondeo), el 1º sigue siendo Ángel Hernández
   (71 − 8 = 63), pero cambia el resto del podio (Javier Arcos y José Pablo Guil a 65; David Sequera,
   2º por neto, baja). **Sin confirmar**: no se ha encontrado la lista de golpes que se usó aquel día.
2. ~~**Final de 2025 sin cargar.**~~ **Cargada el 2026-12-20** (siguiente apartado). Lo que decía: están los resultados en
   `Liga\Torneos\Año 2025\11 Olivar\…Resultados HANDICAP.xlsx` y los golpes en `Golpes Final 2025.xlsx`.
   Los golpes de ese fichero cuadran con los puntos de `clas_matrix_2025.json` en los primeros (Ángel 1.935
   → 19, Gifu 1.627 → 16, Monti 1.520 → 15), pero no en todos (David 883 → 8 en el fichero; Eduardo 898 → 9):
   **sin aclarar** si se truncó, se redondeó o los puntos eran otros el día que se hizo.
3. **2021**: qué fue el torneo del 11/12/2021 en el Centro Nacional y si hubo «Torneo de Navidad».

**2026-12-20 · listas para confirmar.** `herramientas/final_con_ventaja.py` rehace las dos Finales
(neto del día − golpes; a igualdad, hándicap de juego más bajo). **2025**: neto de la exportación
«Resultados HANDICAP» del Olivar (20 socios, todos cruzados por licencia; cumple el Medal + 4: ningún hoyo
pasa de par + 4) y golpes del Excel; saldría 1º Jorge Alberto Martínez Sánchez (69 − 13 = 56), 2º Ángel
Hernández (76 − 19 = 57) y 3º Alfonso Hidalgo (70 − 8 = 62). **2024**: neto del repo y golpes por los puntos
de `clas_matrix_2024.json`; 1º Ángel Hernández (71 − 8 = 63), 2º José Pablo Guil (81 − 16 = 65) y 3º Javier
Arcos (74 − 9 = 65). Álvaro las contrasta con las partidas de GameBook antes de cargar nada.

**Contrastadas por Álvaro el mismo día:** 2025 cuadra con GameBook (vale el Excel de golpes); de 2024
coinciden los netos finales, pendiente de validar con los brutos de los primeros. **Redondeo o truncado
en 2025**: Álvaro creía que solo contaba cada 100 completo, pero medido contra `clas_matrix_2025.json`, el
Excel coincide con el redondeo en 32 de 37 jugadores y con el truncado en 20. Los 5 que no cuadran con
ninguna regla limpia (David Sequera 883 → 8, Jesús Touceda 680 → 6, Antonio Carmona 591 → 5, José Pablo
Guil 739 → 10, Francisco Álvarez 791 → 5) apuntan a que los puntos del día que se hizo el Excel no son los
que hay hoy en la app: **sin aclarar**. En 2024, que coincidan los netos finales de Ángel (789 → 8) y
Juanjo (1.352 → 14) dice redondeo.

## Carga de la Final de 2025 (2026-12-20)

Golfdirecto empezó en 2026 (Álvaro): la de 2025 se cargó desde la exportación de la plataforma anterior.
`herramientas/excel_antiguo_a_golfdirecto.py` convierte «Resultados HANDICAP» y la hoja «Anexar1» de
«Resultados brutos.xlsx» (tarjetas en bruto sacadas del PDF) a los tres Excel de `cargar_torneo.py`, en
`privado/T11-2025`. En la página 2 del PDF la tabla se cortó en el hoyo 17: el bruto del 18 de Cervera,
Juanjo, Javier Arcos, Touceda y Ángel Hernández se rehízo como neto del 18 + golpes recibidos (índice 10 del
Olivar amarillas, `campos.json`); ninguno estaba al tope de par + 4. Las 20 tarjetas casan hoyo a hoyo con el
neto de la plataforma. El orden scratch es el de la regla (no hay orden de golfdirecto).

`cargar_torneo.py --golpes «Golpes Final 2025.xlsx»` (los golpes que se usaron; mandan sobre el cálculo en
Carmona, David Sequera, Francisco Álvarez, Touceda y Guil). Para temporadas antiguas el cargador ahora
escribe JSON compacto (2021-2025 lo son) y toma los torneos que puntúan del último del calendario
(11 − 3 = 8). Resultado: el de la lista contrastada con GameBook; campeón **Jorge Alberto Martínez Sánchez**
(56), 2º Ángel Hernández (57), 3º Alfonso Hidalgo (62). La Final puntúa para equipos, como en 2024 y 2026: el
1º y el 2º de la temporada no cambian (Eagle Mind 3.950, Condor GC 3.430), pero el 3º pasa a ser
**Cuatreros GC (2.635)**, por delante de AngryPig (2.630).

## Final de 2024 completada (2026-12-20)

La foto de GameBook de la tarjeta de David Sequera da **7 en el hoyo 8** (el Excel del torneo y el repo
tenían 6): bruto 90, neto 73. GameBook le pone HCP 23 = 17 de juego + 6 de ventaja, y su «90/67» y su 5º
puesto son ya el resultado final, lo que confirma la ventaja por redondeo. `herramientas/completar_final_cargada.py
--temp 2024 --corregir "David Sequera:8:7"` corrige la tarjeta (stableford 37 → 36), el promedio de AngryPig
en los equipos del día (16,5 → 17,0; **en 2024 los equipos de la Final se puntuaron en bruto**, sin
asistencia, y el orden no cambia) y añade `golpesVentaja`, `netoFinal`, `posicionDia` y los puestos finales.
Campeón **Ángel Hernández** (71 − 8 = 63), 2º José Pablo Guil (65, HJ 7), 3º Javier Arcos (65, HJ 12).
Solo cambian filas del 2024:11.

~~**Hueco que queda, de antes:**~~ **Arreglado el mismo día** (`herramientas/arreglar_posicion_torneo.py`):
en los torneos regulares de 2024 **y de 2025** `posicionTorneo` no era el puesto (parecía el puesto dentro del
equipo; la ficha del T5 de 2024 enseñaba tres «1º» y al ganador, Juan Sanz, octavo). En esas temporadas no
hay invitados, y se ha copiado `rankingSocios`, que sí está bien ordenado: 169 filas en 2024 y 192 en 2025;
ningún otro campo cambia. Comprobado en la ficha del T5 de 2024. En ese T5, Juan Sanz (1º) y Javier Arcos
(2º) tienen los dos 500 puntos: **no es un error**, es la incorporación de Juan Sanz como socio, que gana el
puesto sin quitarle los puntos a nadie (Álvaro lo recordó; ya estaba en
[`incorporacion-de-socios.md`](incorporacion-de-socios.md), como Marcos Ruiz y Nicolas Sequera en 2026:7).

## Fichas de 2021 a 2023 (2026-12-20)

`herramientas/revisar_fichas.py` en 2021-2023: los socios con puesto salen en orden y con los puntos de la escala.
Lo que marcaba eran las filas con `posicionTorneo` 0: los **invitados de 2022-2023** (tienen 0, no un puesto
entre todos como en 2026) y **cuatro socios sin puesto ni puntos**. La ficha los pintaba al final con un «0»
dorado y desordenados; desde este día `app.html` les pone un guion gris y los ordena por neto (comprobado en
2022:8; 2026:11 no cambia). Los **cuatro socios sin puntos eran descalificados**, según la pestaña
«Descalificados» de `Liga Cuartilla\<año>\2021 Todas Dimensiones.xlsx` (Álvaro recordó que estaba ahí): en
2021:1 Francisco Álvarez, Javier Cervera y Miche López, por **no entregar la tarjeta**; en 2023:7 Nacho
González, por **tarjeta incorrecta**, que es el caso de la decisión del comité de competición de 2023 (hoyo 18
de Valdecañas, bola fuera de límites; el comité señaló además la mala señalización). La versión vigente de ese
Excel tiene la pestaña vacía. `herramientas/marcar_descalificados.py` les pone `descalificado` y
`motivoDescalificacion` (sin cambiar puestos ni puntos) y la ficha dice «descalificado»; la ventana de la
tarjeta también deja de pintar el «0» dorado. **Cerrado el mismo día:** en 2023:7 José Antonio Santana tenía
HJ 0 y hcp 0 y el hoyo 6 vacío (117/87 eran de 17 hoyos). La exportación del torneo
(`2023\Torneos\2023-07-22_Valdecañas.xlsx`) da hcp 26,2 y HJ 31, que casa con los golpes recibidos de los otros
17 hoyos y el índice de Valdecañas; GameBook (Álvaro): 9 en el hoyo 6. `herramientas/corregir_tarjeta.py` lo
deja en HJ 31, hoyo 6 9/8, vuelta 126/95; sigue último de los socios (23º, 48 puntos), sin equipos ese año.

`cargar_torneo.py` (`volcar`) reproduce ahora también los ficheros con sangría: `clasificacion_2021.json`
(saltos de Windows) y `clasificacion_2023.json`. Todos los de `datos/` se reproducen byte a byte salvo
`csc2.json`, que estos guiones no tocan.

## Palmarés (2026-12-20)

Petición de Álvaro: una vista con el podio de cada año, «importante para la historia del club». La historia
se guarda tal como se proclamó: `herramientas/palmares.py` genera `datos/palmares.json` con la regla de cada
año (puntos, Final por puesto o Final con ventaja), su fuente y si está confirmado; `app.html` lo enseña en
`#/palmares` (enlace en «Más») y el resumen de cada temporada toma de ahí su tarjeta «Campeones», así que el
de 2022 ya dice Ángel Hernández (Final) y no Enrique González R (puntos), con la Liga regular debajo.

- **2023, confirmado por Álvaro:** el campeón es **Nacho Casas, por puntos** (con la Final a triple incluida);
  Álvaro Aguirre ganó la Final, que se enseña aparte, sin título.
- **2021, confirmado por Álvaro:** la Final fue la partida de GameBook del **11/12/2021 en el Centro Nacional**
  (12 jugadores). La ventaja por puesto **se restó hoyo a hoyo de los golpes reales, con un máximo de 2 por
  hoyo**, así que el neto de GameBook ya es el resultado final y sus HCP son los normales (medido: iguales a
  los del T9 de 2021, ±1). Podio: **1º Alfonso Hidalgo 66** (11º de la Liga, sin ventaja), 2º Nacho González
  70, 3º David Sequera 71. La Final **no está cargada** en la app (los datos de 2021 acaban en el T9); el
  palmarés la lleva a mano (`regla: gamebook`). Para cargarla haría falta reconstruir el bruto por hoyo
  sumando los golpes quitados, según un Excel con el reparto que Álvaro recuerda y que **no se ha encontrado**
  (buscado por contenido en todos los `.xlsx` de `Golf\Cuartillos` y por nombre en toda `Golf`).
  **Decisión de Álvaro (2026-12-20): se deja así**, con el podio en el palmarés y sin cargar la Final.
  Se reconsidera si aparece el Excel del reparto o las tarjetas hoyo a hoyo de GameBook.

## Cómo se ha medido

- `herramientas/extraer_textos.py`: vuelca a texto los `.docx`, `.pdf` y `.xlsx` de la carpeta de OneDrive
  (la salida, con datos de socios, se queda fuera del repo).
- `herramientas/finales_por_temporada.py`: la Final de cada temporada según `calendario.json` y
  `clasificacion_<año>.json`. Tipos de torneo vistos: 2 normal, 3 major, 4 la Final de 2022 y 2023, 1 la Final
  de 2024 en adelante.
- `herramientas/ventaja_por_puntos.py`: golpes de 2024 y 2025 con la regla de 100 puntos y la Final de 2024
  rehecha con ellos.
