# Vídeo de presentación de la app · guion

**Borrador del 2026-12-04, pendiente de aprobar por Álvaro.** Se produce con el método de la skill
`video-con-voz`, sin su parte de voz.

## Decisiones

- **Sin voz, con rótulos** (Álvaro, 2026-12-04). En WhatsApp casi todo el mundo ve los vídeos sin
  sonido; la voz sintética saldría del Azure de Nuvirta, y los rótulos se corrigen en un minuto.
- **Enseña toda la app**, no solo la Final (Álvaro, 2026-12-04).
- **Formato**: vertical, 1.080 × 1.920, MP4 (H.264), para mandarlo por WhatsApp. Unos **75 segundos**.
- **Cómo se hace**: la app se graba sola en un móvil simulado (390 × 844, a doble resolución),
  recorriéndola con un guion de Playwright; los rótulos se pintan aparte con los colores de la app y se
  componen con ffmpeg. Sin música (*por decidir*: una cama suave, si se quiere).
- **Composición de cada plano**: arriba, el rótulo en dos niveles (título en amarillo y una frase en
  blanco) sobre el azul de la app; en el centro, la pantalla del móvil con esquinas redondeadas; abajo,
  la dirección de la app en pequeño.

## Escenas

Los textos entre «» son los de la pantalla, tal cual salen en la app.

| # | Seg. | Pantalla | Qué se ve | Rótulo |
|---|---|---|---|---|
| 1 | 0–4 | Portada | Escudo y nombre del club | **La app del club** · Todo el circuito, en el móvil |
| 2 | 4–12 | Inicio | Arriba la tarjeta de «THE FINAL»; baja hasta «Golpes para la Final» | **Lo primero, el próximo torneo** · Ahora, la Final del 19 de diciembre |
| 3 | 12–22 | Ficha de la Final | Se pulsa «Ver torneo»; salidas y green fee, «Cena de Navidad», «Amigo invisible» y los golpes de ventaja | **Todo de la Final en una ficha** · Salidas, cena, amigo invisible y tus golpes de ventaja |
| 4 | 22–26 | Ficha de la Final | Se pulsa «Inscribirme en golfdirecto» (se ve el botón, no se abre golfdirecto) | **Te inscribes desde aquí** · Te lleva a golfdirecto |
| 5 | 26–33 | Calendario | Lista de torneos con el circuito y las ligas CSC; un filtro | **El calendario** · El circuito y las ligas CSC juntos |
| 6 | 33–43 | Torneo jugado (T10, Layos) | Clasificación; se toca un jugador y se abre su tarjeta hoyo a hoyo; se cambia bruto/neto | **Cada torneo, con sus tarjetas** · Toca a un jugador y ves su vuelta hoyo a hoyo |
| 7 | 43–50 | Clasificación | La general y los equipos | **La clasificación** · General y por equipos, al día |
| 8 | 50–57 | Ficha de jugador | Hándicap, torneos de la temporada, evolución | **Tu ficha** · Tus torneos, tus puntos y tu hándicap |
| 9 | 57–63 | Estadísticas | Campos y temporadas; los hoyos más difíciles | **Estadísticas** · Campos, hoyos y temporadas |
| 10 | 63–68 | Ligas CSC | Las dos ligas de la Federación | **Ligas CSC** · Cómo vamos con la Federación de Madrid |
| 11 | 68–71 | Guía de etiqueta | Portada de la guía | **Guía de etiqueta** · Cómo jugar entre todos |
| 12 | 71–76 | Cierre | Escudo, dirección y cómo guardarla en el móvil | **Guárdala en tu móvil** · Ábrela y, en el menú del navegador, «Añadir a pantalla de inicio» |

## Abierto

- **Jugador de la escena 8**: propongo a Álvaro, que es quien la presenta. *Por confirmar.*
- **Jugador de la escena 6**, el que abre su tarjeta: propongo el ganador del T10, Luis Fernandez.
  *Por confirmar.*
- **Música**: sin ella de momento.
- **Estimación** *(hipótesis, primer vídeo sin voz)*: unas 2 h de ejecución (grabación, rótulos,
  montaje y una ronda de revisión) y 15 min de dirección (aprobar el guion y ver el vídeo).
