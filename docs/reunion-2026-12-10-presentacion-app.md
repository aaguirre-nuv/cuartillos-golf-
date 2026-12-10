# Reunión del 2026-12-10, 18:30 · presentar la app y dejar a David trabajando con su Claude

Con David Sequera (Presidente) y Alfonso Hidalgo (Tesorero, **pendiente de confirmar**). Lleva Álvaro.
Plan preparado el mismo día por la mañana. Al terminar, lo decidido va a `ESTADO.md` y a
`organizacion-2027.md`, y este documento se marca como hecho.

## Objetivos, por orden

1. Que los dos vean la app nueva y entren al área del comité con su clave.
2. **Que David salga con su Claude abierto en este repo, capaz de hacer un cambio y subirlo.**
3. Salir con los datos que faltan para construir «Saldos y cuotas» (hoy no existe: `organizacion-2027.md`,
   herramienta 4, «por definir»). **Hoy David no va a poder meter datos económicos**: no hay dónde. Lo que
   sí se puede es dejar preparado su equipo y traer el extracto de muestra.

## Medido esta mañana

| Qué | Resultado |
|---|---|
| Colaboradores del repo en GitHub | Solo `aaguirre-nuv`; ninguna invitación pendiente. **David no está dado de alta.** |
| Reglas de rama (`rulesets`) | Ninguna: un colaborador puede escribir directo en `main`, que es lo publicado. |
| Economía en Worker, D1 y app | Nada. En la app, la tarjeta «Saldos y cuotas» dice «Por definir». |
| Claves del comité | `CLAVE_DAVID` y `CLAVE_ALFONSO` puestas y enviadas el 2026-12-05 (`ESTADO.md`). |
| Calendario | Solo queda la Final, 2026-12-19 en Santander. **No hay nada de 2027 en `calendario.json`.** |
| Gancho de datos privados | Activo en el clon de Álvaro. En el de David hay que activarlo a mano (paso 3.6). |

## 1. Antes de las 18:30 (Álvaro)

- [ ] **Confirmar a Alfonso.** Si no viene, el apartado 4 se hace con David y lo de Alfonso se le pregunta después.
- [ ] **Mensaje a David ahora**, para no perder media hora en la reunión (texto al final):
      que cree su cuenta de GitHub y te pase el usuario, que tenga a mano el móvil para la verificación en
      dos pasos, que confirme qué plan de Claude tiene (Claude Code necesita uno de pago: Pro o superior),
      qué ordenador trae (Windows o Mac) y que instale **Git** y la **aplicación de escritorio de Claude**.
- [ ] Con su usuario: **invitarle como colaborador** (repo → *Settings → Collaborators → Add people*),
      para que acepte el correo antes de la reunión.
- [ ] Comprobar en tu móvil y en el proyector: la app carga, la ficha de la Final enseña los inscritos de
      golfdirecto «a la hora de ahora» (prueba de que el Worker responde) y entras al comité con tu clave.
- [ ] **Decidir dos cosas** (abajo, «Decisiones de Álvaro»), porque condicionan lo que se le dice a David.

## 2. Presentación de la app (25 min, los tres)

En el móvil, que es para lo que está hecha. Orden propuesto, de lo que ve un socio a lo del comité:

1. **Inicio**: próxima cita (la Final) e inscritos.
2. **Ficha de la Final**: jugadores primero, partidas provisionales sin horas (y por qué: nadie se hace a la
   idea de una hora antes de cerrar), botones «En este torneo» con comida, campo y cómo funciona la Final.
3. **Clasificación** de la Liga y de equipos; ficha de un **equipo**.
4. **Ficha de un jugador**: la de Alfonso o la de David, con la **gráfica del hándicap**.
5. **Un torneo jugado**: «Cómo fue el torneo» (la clasificación hoyo a hoyo) y el ritmo de juego.
6. **Estadísticas y récords**: aquí sale el albatros de Alfonso «por confirmar» (ver apartado 4).
7. **Comité de dirección**: cada uno entra con **su** clave en su móvil. Recorrer petición de datos al
   campo, fichas de los campos, inscritos para el campo (Excel y correo de la comida), mensajes de WhatsApp,
   premios y ritmo de juego por jugador (este, solo dentro del comité).

Contar también lo que **no** está: CSC frenadas hasta su reforma, y «Saldos y cuotas» sin hacer.

## 3. Alta de David (40 min, con su portátil)

Cada paso tiene su comprobación; no se pasa al siguiente sin ella.

| # | Paso | Comprobación |
|---|---|---|
| 3.1 | Cuenta de GitHub y verificación en dos pasos (si no la trae hecha) | Entra en github.com con su usuario |
| 3.2 | Acepta la invitación al repo | En *Settings → Collaborators* sale como colaborador |
| 3.3 | Git instalado y su identidad **con el correo privado de GitHub** (`<id>+<usuario>@users.noreply.github.com`, en *Settings → Emails*): el repo es público y el correo de cada commit se ve en internet | `git config user.email` da el `noreply` |
| 3.4 | Clonar el repo en una carpeta suya | `git log -1` enseña el último commit de `main` |
| 3.5 | Abrir el repo en Claude (aplicación de escritorio, pestaña Code, o `claude` en el terminal) e iniciar sesión con su cuenta de Claude | Su Claude contesta «¿qué es este repo y qué me toca a mí?» citando `organizacion-2027.md` (calendario, CSC, economía) |
| 3.6 | **Activar el gancho**: `git config core.hooksPath herramientas/git-hooks` | Un fichero de prueba con un DNI inventado: el commit **se frena**. Se borra el fichero después |
| 3.7 | Que su Claude sepa quién es | Primera frase a su Claude: «Soy David Sequera, presidente del club» (el repo pide preguntarlo si no está claro) |

**Por qué la aplicación de escritorio y no Claude en la web**: la web trabaja sobre una copia en la nube, y
el extracto del banco no debe salir de su ordenador. Para tocar el calendario valdría cualquiera de las dos;
para la economía, solo la local.

## 4. Preguntas para ellos (15 min)

**Para los dos**

1. **¿Quién lleva la economía, David o Alfonso?** Lo escrito (2026-12-03) dice David, pero el tesorero es
   Alfonso (nombrado el 2026-12-05). Si es Alfonso, el alta de este apartado 3 la necesita él también.
2. **Cuotas de 2027**: qué cuotas hay (anual, CSC, otras), de cuánto y quién está exento.
3. **Calendario de 2027**: si ya hay fechas y campos, el primer encargo de David puede ser cargarlo.
4. Qué echan en falta de la app al verla.

**A David**

5. **Banco y extracto**: qué banco, y si puede descargar los movimientos en Excel o CSV. Que se lo baje en su
   ordenador a `privado/` del repo (ignorado por git, nunca se sube) y **no se lo pase a nadie**: con eso se
   diseña el guion de carga sin que el dato salga de su equipo.
6. Si quiere entrar en la cuenta de Cloudflare (para 2027 estaba previsto invitarle). Depende de la
   decisión B de abajo.

**A Alfonso**

7. **El albatros**: Olivar, hoyo 12 (par 5, 471 m) en 2 golpes, Final de 2022. ¿Es verdad? Si sí, se quita
   el «por confirmar»; si no, se corrige la tarjeta.

## 5. Primer encargo de David, en vivo (15 min)

Que lo haga **su** Claude, con Álvaro al lado:

- **Si hay fechas de 2027**: cargar el primer torneo de 2027 en `datos/calendario.json` **en una rama y con
  pull request**, que Álvaro revisa allí mismo y une. Prueba el circuito completo y no toca producción
  hasta unirlo.
- **Si no las hay**: una rama con un cambio de prueba y su pull request, que se cierra sin unir.

Recordarle las normas de `organizacion-2027.md` §4: traer `main` antes de empezar, cambios pequeños del día a
día directos, mejoras con rama y pull request, y **no editar el calendario el día que Álvaro carga un
torneo** (ese fichero es de una sola línea y el conflicto no se resuelve a mano).

## 6. Cierre (5 min)

Repasar en voz alta lo decidido y quién hace qué la semana que viene. Lo apunta Álvaro (o su Claude) en
`ESTADO.md` y `organizacion-2027.md` esa misma noche: si no está en el repo, el Claude de David no lo sabe.

## Decisiones de Álvaro, antes de la reunión

**A. ¿Regla de GitHub que obligue a pull request para entrar en `main`?** Hoy no hay ninguna.
Recomendación: **todavía no**. Con la regla, hasta cambiar un horario necesita que el otro apruebe y se
frena el día a día. Primero unas semanas con la norma escrita; si algo entra mal en `main`, se activa.

**B. ¿Cómo llegarán los movimientos del banco a la base privada?**
- *Por el Worker con su clave del comité*: el guion de David manda los movimientos a un punto del Worker
  que exige `CLAVE_DAVID`. No necesita cuenta de Cloudflare ni `wrangler`; queda registrado quién subió qué.
- *Con `wrangler` directo a D1*: necesita invitarle a la cuenta de Cloudflare, con lo que podría tocarlo
  todo (Worker, secretos, base).

Recomendación: **por el Worker**. Es el modelo que ya siguen las claves del comité y no da a David más
acceso del que necesita.

## Mensaje para David (antes de la reunión)

> David, para esta tarde a las 18:30: trae el portátil y, si puedes antes, hazte una cuenta en github.com
> (te pedirá el móvil para la verificación en dos pasos) y pásame tu usuario, que te invito al repo.
> Instala también Git (git-scm.com) y la aplicación de Claude para el ordenador (claude.ai/download).
> Dime qué plan de Claude tienes: para esto hace falta uno de pago. Y si puedes, mira si tu banco te deja
> descargar los movimientos de la cuenta del club en Excel; no me los mandes, solo dime si se puede.

## Resultado

*(Se rellena al terminar la reunión.)*
