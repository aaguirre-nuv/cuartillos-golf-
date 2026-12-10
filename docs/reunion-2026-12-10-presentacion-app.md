# Reunión del 2026-12-10, 18:30 · presentar la app y explicar cómo empezar a colaborar

Por **Teams** (convocatoria en el calendario de Álvaro, 18:30–19:45). Con David Sequera (Presidente) y
Alfonso Hidalgo (Tesorero), que tiene comisión deportiva en la Federación de 17:00 a 19:00 y **se une al
terminar si puede**. Lleva Álvaro.

**Cambiado a mediodía (Álvaro):** la primera versión de este plan (commit `3bc63b6`) incluía dar de alta a
David en directo y un primer cambio suyo con rama y pull request. Era demasiado para una sesión: queda en
**paseo por la app** y **explicar qué tienen que instalar**, que harán después por su cuenta con
[`empezar-a-colaborar.md`](empezar-a-colaborar.md). Las dos decisiones que estaban abiertas las tomó Álvaro
(abajo).

## Objetivos

1. Que vean la app nueva y entren al área del comité con su clave.
2. Que se lleven claro qué tienen que instalar y cómo, y lo hagan esta semana.
3. Que contesten las preguntas que faltan para construir la economía.

## Medido por la mañana

| Qué | Resultado |
|---|---|
| Colaboradores del repo en GitHub | Solo `aaguirre-nuv`; ninguna invitación pendiente. **David no está dado de alta.** |
| Reglas de rama (`rulesets`) | Ninguna: un colaborador puede escribir directo en `main`, que es lo publicado. |
| Economía en Worker, D1 y app | Nada. En la app, la tarjeta «Saldos y cuotas» dice «Por definir». |
| Claves del comité | `CLAVE_DAVID` y `CLAVE_ALFONSO` puestas y enviadas el 2026-12-05 (`ESTADO.md`). |
| Calendario | Solo queda la Final, 2026-12-19 en Santander. **No hay nada de 2027 en `calendario.json`.** |
| Calendario de Álvaro, 18:30–21:00 | Libre (Outlook, a mediodía). |

## Antes de las 18:30 (Álvaro)

- [x] **Añadir a David y Alfonso a la reunión de Teams y enviarla** (enviada por Álvaro el 2026-12-10 por la mañana) desde Outlook. Claude la dejó creada sin
      invitados porque no envía correos (sus direcciones, sacadas de los correos del club en el Gmail de
      Álvaro: las de remitente que usan con el club).
- [x] ~~Aprobar el despliegue de «Propuestas e ideas»~~ Aprobado, desplegado y publicado a las 11:12.
- [x] Abrir «Propuestas e ideas» con tu clave en el móvil: **funciona** (Álvaro, 2026-12-10 por la mañana).
- [ ] En tu móvil: la app carga, la ficha de la Final enseña los inscritos de golfdirecto «a la hora de
      ahora» (prueba de que el Worker responde) y entras al comité con tu clave.
- [ ] Tener abierta la guía en la app («Comité → Cómo empezar a colaborar», [`empezar-a-colaborar.md`](empezar-a-colaborar.md)) para compartir
      pantalla.

## 1. Paseo por la app (30 min)

Compartiendo la pantalla del móvil o la app en el navegador a tamaño de móvil. De lo que ve un socio a lo
del comité:

1. **Inicio**: próxima cita (la Final) e inscritos.
2. **Ficha de la Final**: jugadores primero, partidas provisionales sin horas (y por qué: nadie se hace a la
   idea de una hora antes de cerrar), botones «En este torneo» con comida, campo y cómo funciona la Final.
3. **Clasificación** de la Liga y de equipos; ficha de un **equipo**.
4. **Ficha de un jugador** (la de David), con la **gráfica del hándicap**.
5. **Un torneo jugado**: «Cómo fue el torneo» (la clasificación hoyo a hoyo) y el ritmo de juego.
6. **Estadísticas y récords**.
7. **Comité de dirección**, que cada uno abra en su móvil con **su** clave: mensajes de WhatsApp, petición
   de datos al campo, fichas de los campos, inscritos para el campo (Excel y correo de la comida), premios,
   ritmo de juego por jugador y, si está desplegada, **«Propuestas e ideas»**, la idea de Alfonso. Si
   Alfonso ya está, que apunte él la primera.

Contar también lo que **no** está: las CSC frenadas hasta su reforma y «Saldos y cuotas» sin hacer.

Si Alfonso llega tarde, repasarle el punto 7 y los **récords**: sale su albatros de 2022 «por confirmar».

## 2. Qué tienen que instalar (15 min)

Recorrer la guía en pantalla, sin hacerlo en directo. Lo que no puede faltar:

- **Cuenta de GitHub** y pasarle el usuario a Álvaro, que los invita.
- **Plan de pago de Claude** (Pro o superior): **preguntar si lo tienen**, porque sin él no hay nada que hacer.
- **Git** y la **aplicación de Claude para el ordenador**.
- El **correo privado de GitHub** para firmar los cambios: el proyecto es público.
- La regla: **nada privado al proyecto**. El freno automático la protege, pero la regla es suya.

Quedar en una fecha para que lo tengan hecho; si se atascan, una llamada corta con Álvaro.

## 3. Preguntas (15 min)

1. ~~¿Quién lleva la economía?~~ **Aclarado por Álvaro antes de la reunión**: los dos tienen acceso a la
   cuenta y cualquiera sube el extracto, que trata su Claude con el repo. Confirmar con ellos que les vale, y
   que el extracto lo lee su Claude (pasa por su cuenta de Claude; nunca va al repo).
2. **Cuotas de 2027**: qué cuotas hay (anual, CSC, otras), de cuánto y quién está exento.
3. **Banco y extracto**: qué banco y si deja bajar los movimientos en Excel o
   CSV. Que se lo baje a su ordenador y **no se lo mande a nadie**.
4. **Calendario de 2027**: si hay fechas y campos, será lo primero que cargue David con su Claude.
5. **A Alfonso, el albatros**: Olivar, hoyo 12 (par 5, 471 m) en 2 golpes, Final de 2022. Si es verdad se
   quita el «por confirmar»; si no, se corrige la tarjeta.
6. Qué echan en falta en la app.

## 4. Cierre (5 min)

Repasar lo decidido y quién hace qué. Lo apunta Álvaro (o su Claude) esa noche en `ESTADO.md` y
`organizacion-2027.md`: si no está en el proyecto, el Claude de los demás no lo sabe.

## Decisiones de Álvaro (tomadas a mediodía)

- **Sin regla de GitHub que obligue a pull request en `main`, todavía.** Frenaría los cambios del día a
  día; se activa si algo entra mal.
- **Los movimientos del banco llegarán a la base privada a través del Worker, con la clave del comité**, no
  dando acceso a la cuenta de Cloudflare (que dejaría tocar secretos y base).

## Resultado

> **Desde el 2026-12-10, el resumen y los pendientes de esta reunión viven en la app** («Comité →
> Reuniones»). Lo de abajo se queda como se escribió; los pendientes se siguen allí, no aquí.

Sacado de la transcripción de Teams (18:30–19:40) el mismo día, a petición de Álvaro. La transcripción
**no está en el repo**: es privada (se dijeron una clave y datos de la cuenta del club). Vive en
`privado/2026-12-10-reunion-comite.vtt` y su versión compacta `.txt` (sacada con
`herramientas/vtt_a_texto.py`), en el ordenador de Álvaro. Teams tenía el idioma de la reunión en
inglés y los primeros minutos salieron mal: **en la próxima, idioma hablado español** desde el principio.

Asistentes: Álvaro y David desde el principio; **Alfonso desde las 19:10** (en el coche, al salir de la
Federación); a las 19:30, **llamada a Álvaro Nieto** por WhatsApp desde el teléfono de David (en la
transcripción sale todo como «David Sequera»).

### Lo que pasó con la entrada al comité

- En el **iPhone**, «Entrar con mi clave» no hacía nada; en el **portátil**, «clave no válida». **Álvaro
  volvió a escribir `CLAVE_DAVID` en Cloudflare durante la reunión y entonces entró** en los dos: el valor
  guardado no era el que David tenía. Lo del iPhone era además la ventanita `prompt()`, que ya no se usa
  (arreglado esa noche, ver `ESTADO.md`).
- Para compartir pantalla en Teams hubo que hacer a David moderador.
- **La clave de David se dijo en voz alta y queda en la transcripción**, y sigue un patrón fácil de
  adivinar. Recomendado: cambiarla por una al azar (la pone Álvaro con `wrangler secret put CLAVE_DAVID`).

### Paseo por la app (lo que dijeron)

- **Mensajes de WhatsApp**: a David le vale; adaptará la introducción a su manera. Abrir en WhatsApp le
  funcionó por WhatsApp Web tras dar permiso al navegador.
- **Petición de datos al campo**: se le abrió en su Outlook con el campo de Santander; bien.
- **Fichas de los campos**: se irán completando con los contactos nuevos; David quiere que su Claude se
  los saque de su correo.
- **Inscritos para el campo**: 14 en la comida en ese momento. Idea de Álvaro: que el correo lleve la lista
  escrita en vez de un Excel adjunto (el enlace de correo no adjunta ficheros). **Sin decidir.**
- **Premios**: David pulsó «Marcar todos como entregados» y desmarcó los que cree pendientes: **José
  Antonio Santana y Ángel Santana** (de Ángel quizá dos). Lo demás de 2026 se da por entregado.
  Alfonso le pidió a David 6 bolas (2 cajas) por un premio que la app no tiene pendiente; se las dio. Sin
  aclarar de qué torneo. Cajas: David contó unas 14 cajas grandes en su despacho (de 4 cajas de 3 bolas)
  y quizá una o dos en el coche; dejó el ajuste en **56 cajas de 3**, y si encuentra 2 en el coche, 60.
  De aquí salió que entregar y deshacer confundían y que «Marcar todos» estaba demasiado a la vista
  (arreglado esa noche).
- **Propuestas e ideas**: David apuntó la primera, **premio a la bola más cercana en el último torneo**;
  Álvaro la aceptó. Alfonso pide tener un sitio donde conste lo decidido en cada reunión.
- **Ritmo de juego por jugador**: les gustó mucho a los dos (Alfonso lo comentó en la Federación). Se queda
  en el comité: pocas vueltas todavía, medido desde el T4; útil a mitad de 2027. Pendiente comparar salir
  por hándicap frente a por clasificación. Lo que no se mide: una partida lenta de fuera del club delante.
- **Guía de etiqueta**: idea de Álvaro de mandar una regla por semana al grupo; les pareció bien.
- **Cómo empezar a colaborar**: David quiere hacerlo **un día con Álvaro**, sin prisa (cuenta de GitHub,
  conectar su Claude). No se habló de plan de pago de Claude ni del resto de preguntas del punto 3
  (cuotas, banco, calendario de 2027, albatros): **quedan para otra reunión**, junto con «las cuentas».

### La Final del 19 en Santander: comida o alternativa

Leído en la reunión el correo del restaurante (ver `ESTADO.md`): comida sentados en salón privado hacia
las 17:30–18:00, bebidas de antes pagadas en la cafetería, cierre a las 18:30 y camarero extra con coste
para quedarse a las copas. A Alfonso le pareció «un poco encerrona» (beber antes y después a precio del
club, más el camarero); a David, razonable por persona.

- **Duda que hay que aclarar con el restaurante**: si el coste del camarero es **por hora o total**.
  David iba a preguntarlo.
- **Alternativa de Alfonso: Las Huertas.** Terminar en Santander, ducharse e ir a un salón de Las Huertas
  a una **merienda-cena o cóctel hacia las 19:00–19:45**, con entrega de premios y amigo invisible; quien
  quiera se va a casa. Se hizo así hace unos años.
- **Álvaro Nieto** (llamado durante la reunión) **preguntará en Las Huertas**: un salón, para unas 18–23
  personas, precio y hasta qué hora. Cree que se podrá. Él, Nacho y Paquito no podrán quedarse después:
  tienen otra celebración ese día.
- **Plazo**: respuesta de Nieto **el sábado 12**; se decide ese fin de semana. Al Santander se le contesta
  **el lunes 14 o el martes 15** con el número de personas, o que al final solo se juega.
- David y Álvaro ven la opción del Santander como la segura si lo de Las Huertas no está claro.
- La ficha de la Final dice hoy lo del Santander (salón, hora, cafetería): **si se cambia, hay que
  cambiarla**.
