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

*(Se rellena al terminar la reunión.)*
