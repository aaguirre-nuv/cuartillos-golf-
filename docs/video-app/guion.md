# Vídeo de presentación de la app · guion

**Guion aprobado por Álvaro el 2026-12-04**, con los jugadores propuestos (Álvaro en su ficha, Luis
Fernandez en la tarjeta) y **con música** (la pidió después de aprobarlo sin ella). Se produce con el
método de la skill `video-con-voz`, sin su parte de voz.

## Cómo se genera

Con la raíz del repo servida en `http://127.0.0.1:8765` y un Edge con depuración en el puerto 9555:

```powershell
$env:PLAYWRIGHT_CORE = '<ruta a playwright-core>'
node herramientas/video_app/grabar.mjs --salida <carpeta>      # fotogramas y lista (unos 2 min)
.\herramientas\video_app\montar.ps1 -Carpeta <carpeta> -Salida <carpeta>\app-cuartillos.mp4
```

- `escenario.html`: el plano vertical (rótulo, móvil con la app en un iframe, dirección; portada y
  cierre).
- `grabar.mjs`: recorre la app escena a escena y guarda un fotograma por cambio, con su duración.
- `musica.mjs`: música generada por código, síntesis propia (sin derechos de terceros), alegre, con
  campanillas.
- `montar.ps1`: genera la música de la duración del vídeo y compone el MP4 con ffmpeg.

**Música, decidido el 2026-12-04.** La generada por código no le gustó a Álvaro («bastante mala»): es
síntesis por fórmulas y suena a música de ordenador por mucho que se retoque. Tampoco quiere nada
navideño: «algo con marcha y animado». Se eligió (Claude, a petición de Álvaro: «elige una») **«Breezy
Strings (Light Disco Beat)»**, de 9JackJack8, en Pixabay, entre cuatro candidatas no navideñas con
marcha (las otras: un rock de tráiler, «Slap House» y un future bass, descartadas por agresivas).
Licencia de contenido de Pixabay, leída el 2026-12-04: uso gratis, sin atribución, se puede modificar e
incluir en obras; **no se puede distribuir la pista suelta**, así que el MP3 vive fuera del repo
(`%LOCALAPPDATA%\cuartillos-video\musica\`) y `montar.ps1 -Musica` anota de dónde bajarlo y su huella.
`musica.mjs` se queda como alternativa sin terceros.

**Versión 3, del 2026-12-04**: grabada de nuevo con los dos inscritos (Álvaro y David) y montada con
esa pista: 78 s, 1.080 × 1.920, H.264 a 30 fps y AAC, 14 MB, pico de audio −1,8 dB. Copiada a
Descargas como `app-cuartillos.mp4`. **Aprobada por Álvaro el 2026-12-04** («me gusta»; de la música,
«muy chula»). Versionada en [`app-cuartillos.mp4`](app-cuartillos.mp4), SHA-256
`1E6F34221D9712FA31E81F4C7937AC16611EBA2837234AEAC0EAE164520F48F5`. Se manda al grupo como vídeo de
WhatsApp, no como enlace.

**Borrador 2, del 2026-12-04**: 78 s, 878 fotogramas, 14 MB. Revisado por hoja de fotogramas cada 2 s.
Con inscritos, la ficha de la Final enseña la lista de inscritos (con sus golpes) en lugar de
«Golpes de ventaja»: la escena 3 baja hasta ahí. Los planos con el móvil en azul de las hojas son los
fundidos de medio segundo entre pantallas. **Pendiente: que Álvaro lo vea y lo apruebe.**
El vídeo no se versiona hasta que esté aprobado.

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
