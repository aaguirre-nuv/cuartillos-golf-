# Organización a partir de 2027 · dos organizadores, un área privada

Plan acordado el 2026-12-03 para la temporada 2027: **Álvaro y David Sequera llevan el microsite entre
los dos**, cada uno con su propia cuenta de Claude, y se revisa y amplía el microsite. Este documento
recoge el reparto, la arquitectura que lo hace posible sin exponer nada privado y el orden de trabajo.

**Si eres Claude y trabajas en este repo, lee esto antes de tocar datos que no son de tu persona**, y
pregunta quién es tu usuario si no está claro.

---

## 1. Reparto de responsabilidades

| Área | Responsable | Cómo se toca |
|---|---|---|
| Calendario: fechas, horarios, precios, enlaces de golfdirecto | **David** | `datos/calendario.json`, por git |
| Inscripciones a las Ligas de Clubes sin Campo (CSC) | **David** | Área de organizadores (cuando exista). Nunca por git |
| Economía: cuotas, pagos, deudas, gastos | **David** | Área de organizadores. **Nunca por git** (ver §2) |
| Carga de torneos, clasificaciones, equipos | **Álvaro** | `herramientas/cargar_torneo.py` |
| Resultados de las CSC (`datos/csc.json`) | **Álvaro** | Por git, leyendo antes `docs/reglamento-csc-2026.md` y `docs/rediseno-csc.md` |
| Incidencias (bajas, no clasificados, socios nuevos, desempates) | **Álvaro** | Por git, con la decisión anotada en `docs/` |
| Mejoras del microsite | **Los dos** | Rama + pull request (ver §4) |

Si una tarea cae en el área del otro, se le avisa antes de hacerla.

---

## 2. Regla de oro: el repo es público

El repo `aaguirre-nuv/cuartillos-golf-` es **público**, porque GitHub Pages solo sirve gratis repos
públicos. Todo lo que se sube se puede leer en internet, **historial incluido**: borrarlo después no
lo oculta. Hacer el repo privado no lo arreglaría, porque la web de Pages seguiría siendo pública y
serviría todos los ficheros.

Por tanto:

- **Nunca van al repo**: datos económicos por persona, teléfonos, correos, claves, PINs, tokens,
  justificantes ni facturas.
- **Ninguna clave escrita en el HTML protege nada.** Cualquiera puede leer el código de la página.
  Había dos así, heredadas: la clave maestra de JSONBin y el PIN de organizador de la sección CSC.
  **Quitadas de la página el 2026-12-05**, al pasar las inscripciones al Worker
  ([`inscripciones-csc.md`](inscripciones-csc.md)). Siguen en el historial de git: la de JSONBin hay que
  darla por comprometida y regenerarla cuando las otras aplicaciones estén migradas (§3).
- Si algo privado llega a subirse por error, no basta con borrarlo: hay que dar por comprometido el
  dato y, si es una clave, regenerarla.

---

## 3. Arquitectura

| Capa | Qué tiene | Dónde vive | Quién lo ve |
|---|---|---|---|
| **Pública** | Calendario, resultados, clasificaciones, equipos, estadísticas | Repo de GitHub (`datos/*.json`), como ahora | Todo el mundo |
| **Inscripciones** | Quién se apunta a cada partido de las CSC | JSONBin, **solo a través del Worker** | Todos leen; apuntarse o desapuntarse pasa por el Worker |
| **Privada** | Economía y cualquier dato solo para organizadores | Almacén detrás del Worker (base de datos gratuita de Cloudflare o un bin privado de JSONBin) | Solo con clave |
| **Documentos** | Facturas, justificantes, PDF | Carpeta de Google Drive compartida entre los dos | Solo los organizadores; el área privada solo enlaza |

### El Worker (Cloudflare Workers, plan gratuito)

Un intermediario pequeño entre el microsite y los datos que se escriben. Guarda las claves como
secretos de Cloudflare, nunca en el repo.

- **Operaciones públicas**: leer las inscripciones; apuntarse y desapuntarse uno mismo. El Worker
  comprueba que el jugador es elegible y que el partido está abierto, y escribe **de una en una**, así
  que dos inscripciones simultáneas ya no se pisan (hoy el microsite descarga la lista entera, la
  modifica y la vuelve a subir).
- **Inscritos y salidas de golfdirecto**: la ficha de cada torneo los pide al Worker, que los lee de
  la API pública de golfdirecto con una caché corta. El navegador no puede leerlos directamente
  porque golfdirecto solo admite llamadas desde su propia web. Detalle en
  [`golfdirecto.md`](golfdirecto.md).
- **Operaciones de organizador**: desapuntar o modificar a otros, leer y apuntar movimientos
  económicos. Exigen clave.
- **Una clave por persona** (Álvaro y David). Queda registrado quién hizo cada cambio, y la de uno se
  puede revocar sin tocar la del otro.
- La página manda la clave al Worker y es el Worker quien la comprueba. Los datos privados solo viajan
  a quien la ha dado.

Límites del plan gratuito, según Cloudflare a finales de 2026 (comprobar en su página de precios antes
de montarlo): unas 100.000 peticiones al día por cuenta y del orden de 100 Workers. Sobra de lejos.

### Área del comité (antes «área de organizadores»)

**Hecho el 2026-12-05**: en la app, «Más → Comité de dirección». Cada miembro entra con su clave, que
valida el Worker (secretos `CLAVE_<NOMBRE>`; alta de alguien nuevo con
`npx wrangler secret put CLAVE_<NOMBRE>` desde `worker/`, sin tocar código). La clave se recuerda en el
dispositivo hasta «Salir». El código de la página es público, y no importa: enseña *cómo* se piden los
datos, no los datos.

**El comité** (Álvaro, 2026-12-05): **David Sequera, Presidente; Alfonso Hidalgo, Tesorero; Álvaro
Aguirre, Competiciones.** Claves: `CLAVE_DAVID`, `CLAVE_ALFONSO`, `CLAVE_ALVARO`. La firma de los
correos que prepara la app sale de ahí (`FIRMAS` en `app.html`).

Lo que necesita el comité (Álvaro, 2026-12-05):

| # | Herramienta | Qué hace | Estado |
|---|---|---|---|
| 1 | **Petición de datos al campo** | El correo estándar con lo que hay que preguntar siempre, relleno con campo, fecha, hora y jugadores, firmado por quien entra. Destinatarios de la ficha del campo. Se copia o se abre como borrador en el correo de quien lo usa. | **Hecho el 2026-12-05.** Texto en `datos/plantillas/peticion-datos-campo.txt` (se edita ahí, sin tocar código). Revisado por Álvaro el mismo día: fuera barras, anticipo, condiciones de cambio o suspensión y cóctel (lo normal es comida); de carro y buggy se pregunta precio y si hay que reservarlos, no cuántos hay. |
| 2 | **Fichas de los campos** | Correos (el habitual primero, con nota), teléfono, web y notas de cada campo. | **Hecho el 2026-12-05**, en D1 (privado: lleva correos de personas). Cargadas 15 fichas desde el Gmail de Álvaro, de más reciente a más antiguo (orden por el identificador de los hilos, sin abrir los correos). **Valdeluz es Montealvar, en Guadalajara** (Álvaro): su ficha lleva los correos de montealvar.com. Sin correos: Barberán y Norba; Palomarejos solo con el de la tienda. |
| 3 | **Inscritos para el campo** | **Licencia y nombre completo de la federación**, **hándicap** (el exacto de golfdirecto; el «real» de la RFEG es mejora prevista para 2027, `fuentes-rfeg.md`), **DNI** (por defecto solo en Santander) y la comida, **cuántos y quiénes**. Excel para adjuntar (lo genera la app en el dispositivo) y correo preparado con la comida (`datos/plantillas/inscritos-campo.txt`). | **Hecho el 2026-12-05.** Decidido por Álvaro: el Worker entra en golfdirecto con su cuenta (secretos `GD_USUARIO`, `GD_CLAVE`) cuando se pide, en lugar de subir el Excel; Excel adjunto y correo con la comida. Cómo lee golfdirecto: `golfdirecto.md`. Medido con la Final: **9 inscritos, los 9 con DNI y con la cena contestada.** *Correcciones del mismo día*: primero salían 3 sin DNI y 1 sin cena porque el cruce cogía la inscripción **cancelada** de Álvaro; después, 2 sin DNI porque el Excel de golfdirecto deja vacías las respuestas con espacios alrededor. Ahora las canceladas no se usan y lo que falte en el Excel se completa con la API (`golfdirecto.md`). |
| 4 | **Saldos y cuotas** | Saldo de la cuenta del club y quién tiene pagadas las cuotas y las CSC. | Por definir. **Los movimientos los subirá David desde su Claude Code**, cuando esté conectado al repo: el extracto a `privado/` (ignorado) y de ahí, por un guion, a D1 **a través del Worker con su clave del comité** (decisión de Álvaro, 2026-12-10: no hace falta darle la cuenta de Cloudflare, que le dejaría tocar secretos y base); nunca al repo. **Aclarado por Álvaro el 2026-12-10: David y Alfonso tienen acceso a la cuenta del banco, y cualquiera de los dos sube el extracto**; su Claude lo lee en `privado/`, identifica cada movimiento (quién paga y qué: cuota, CSC…) y lo carga en la base privada por el Worker. Lo que no sepa identificar lo pregunta, no lo supone. Como lo pueden subir los dos, y con extractos que se solapan, la carga tiene que reconocer un movimiento ya cargado y no duplicarlo (ver «Datos privados» en `CLAUDE.md` y el gancho de `herramientas/git-hooks/`). **Diseño del 2026-12-15** (cuota de 50 € al año = condición de socio; cobros y pagos de las CSC; bolas, comidas y adelantos), en [`tesoreria.md`](tesoreria.md). Se monta con David con un extracto real delante. |
| 6 | **Ritmo de juego por jugador** | Minutos que pierde cada partida frente a la de delante (los negativos, 0), sumados a cada jugador de la partida, con su detalle ronda a ronda, un modelo que separa a cada uno de sus compañeros y las partidas que pasaron de 15 min. | **Hecho el 2026-12-06** (Álvaro). Datos: el ritmo de juego de golfdirecto, que el Worker ya lee (`/ritmo/<id>`); lo agrega `/comite/ritmo?temporada=AAAA`, solo con clave. Método y cautelas en `golfdirecto.md`, «Jugadores lentos». **No se publica fuera del comité.** |
| 7 | **Mensajes de WhatsApp** | Convocatoria y recordatorio de cada torneo de la Liga: datos del calendario (fecha, hora, salidas, campo, barras, precio, comida, observaciones), cierre de inscripción, inscritos de golfdirecto y enlaces a golfdirecto y a la app. Copiar o abrir en WhatsApp. | **Hecho el 2026-12-06** (Álvaro). Plantillas en `datos/plantillas/whatsapp-convocatoria-liga.txt` y `whatsapp-recordatorio-liga.txt` (una línea cuya marca queda vacía se quita). Cierre: el viernes anterior, salvo `cierreInscripcion` en el calendario (la Final: miércoles 16 a las 16:00). El recordatorio dice cuántos somos (sin nombres, Álvaro 2026-12-12) y cuántos se quedan a la comida (respuestas de golfdirecto, con la clave del comité). **Los de las CSC, cuando esté definida su reforma.** |
| 8 | **Propuestas e ideas** | Cajón de sastre del comité: cualquiera apunta una idea o mejora, los demás la comentan y se marca aceptada, hecha o descartada. | **Hecho el 2026-12-10** (idea de Alfonso Hidalgo, por WhatsApp a Álvaro ese día). En D1 (`/comite/propuestas`, `worker.md`), privado. Probado en local (API y pantalla). **Desplegado y publicado el mismo día** con aprobación de Álvaro (Worker `3e14d1d7`). |
| 9 | **Reuniones** | Resumen de cada reunión del comité (temas tratados con su conclusión) y pendientes con quién y para cuándo, que salen arriba hasta que alguien los marca resueltos (con nota). Cualquiera añade pendientes desde el móvil. | **Hecho el 2026-12-10** (lo pidió Alfonso en la reunión de ese día). En D1 (`/comite/reuniones`, `worker.md`), privado. Las reuniones las sube el Claude de quien tenga la transcripción con `herramientas/subir_reunion.py`. Desplegado y publicado el mismo día con aprobación de Álvaro (Worker `7070f979`). |
| 5 | **CSC: añadir o modificar a otro, emparejamientos y correo a la federación** | Lo que el comité necesita de las CSC (cada jugador se inscribe él mismo). | **Retirada del comité el 2026-12-05** hasta la reforma de las CSC; requisitos en [`rediseno-csc.md`](rediseno-csc.md). |

**Correos**: ninguno sale solo. Las herramientas 1 y 2 preparan el texto (para copiar o abrir en el
programa de correo de quien lo usa), y lo envía la persona.

**Petición estándar a cada campo (idea de Álvaro, 2026-12-04).** Para cada torneo hace falta pedir al
campo siempre lo mismo: precio del green fee (a tiro y en consecutivas, con o sin IVA), carro
eléctrico, buggy, opciones de comida o cóctel con su precio, hora y tipo de salida, hoyos asignados y
fecha límite para dar el número de jugadores. Hoy se pregunta por correo cada vez y algo se queda
fuera: en la Final de 2026 no se pidió el precio de carro y buggy, y no se publica lo que el campo no
ha dado. Propuesta: en el área de organizadores, un **texto de correo estándar ya relleno con el
torneo** (campo, fecha, número aproximado), listo para copiar y pegar, y quizá un formulario para
anotar lo que contesta el campo y pasarlo a `calendario.json`. Mientras no exista, basta con dejarle
a David el correo modelo para copiar y pegar.

**Excel de inscritos para el campo (idea de Álvaro, 2026-12-04).** Desde el área de organizadores,
generar el fichero que pide cada campo con los inscritos del torneo: nombre, licencia, DNI si lo
piden, y lo contratado aparte (comida, cóctel o menú, con el segundo plato si lo hay). Los datos
salen de golfdirecto, por el Worker, porque las inscripciones están allí. **Medido el 2026-12-04**:
las respuestas de los campos personalizados salen en el Excel de Inscrip. (online) (una columna `D -
<campo>`), pero esa exportación **solo se puede sacar con la sesión del organizador**; desde el
micrositio público no se llega. Así que el Worker necesitaría entrar como organizador (con una cuenta
de servicio o la de uno de los dos), o seguir sacándolo a mano y subirlo. Por decidir.

### Otras aplicaciones con la misma cuenta de JSONBin

La clave maestra de JSONBin es **de toda la cuenta**, y la usan también otras aplicaciones de Álvaro
(por ejemplo la de Mari Carmen) en otros repos. Regenerarla las rompe todas a la vez. Por eso la
migración va aplicación por aplicación:

1. **Inventario**: qué aplicaciones usan JSONBin, qué bin usa cada una y si su repo es público.
2. **Cada aplicación por separado**: su propio Worker con su propia clave de acceso de JSONBin
   (no la maestra); se cambia la aplicación para llamar al Worker; se comprueba que funciona. Mientras
   tanto la clave maestra vieja sigue valiendo y las demás aplicaciones no se rompen.
3. **Al final, con todas pasadas**, se regenera la clave maestra.

Un Worker por aplicación: cada uno con sus reglas y sin depender de los demás. El microsite del club
va primero y sirve de modelo.

---

## 4. Cómo se trabaja con git entre dos

### Alta de David

La guía paso a paso para ellos, escrita para quien no ha usado GitHub, está en la app: «Comité → Cómo
empezar a colaborar» (2026-12-10; texto en `datos/guias/colaborar.json`, ver [`empezar-a-colaborar.md`](empezar-a-colaborar.md)). Lo de abajo es el resumen para Álvaro.

1. David crea su cuenta de GitHub.
2. Álvaro le invita: *Settings → Collaborators → Add people*. David acepta desde el correo.
3. David conecta su GitHub a su Claude (claude.ai/connect-github). La app de Claude para GitHub ya
   está instalada en el repo; si no le aparece al abrir una sesión, revisar la instalación ahí mismo.
4. David abre Claude Code con este repo. Su Claude lee el mismo `CLAUDE.md` y los mismos `docs/`.
5. **Activa el gancho que frena los datos privados**, una vez en su clon:
   `git config core.hooksPath herramientas/git-hooks`. Comprobarlo con un commit de prueba que lleve
   un DNI inventado (tiene que frenarse) antes de subir ningún extracto.

En un repo personal **no hay permisos intermedios**: un colaborador puede escribir en `main`, que es lo
que está en producción. Se controla con las normas de abajo y, si se quiere, con una regla de GitHub
(*Settings → Rules*) que exija pull request para entrar en `main`.

### Normas

- **Empezar siempre trayendo lo último de `main`.** Los dos Claude, en cada sesión.
- **Cambios del día a día** (un precio, un horario, cargar un torneo): pequeños y directos a `main`
  cuando estén comprobados, para no frenar.
- **Mejoras del microsite**: cada una en su rama y con pull request que revisa el otro.
- **Las decisiones se escriben en `docs/`**, sobre todo en `docs/ESTADO.md`. Las conversaciones con
  Claude no se comparten entre los dos: lo que no está en el repo, el otro no lo sabe.

### El punto de choque: `calendario.json`

Los ficheros de `datos/` están en **una sola línea**. Si dos personas tocan el mismo a la vez, git no
puede mezclar los cambios y el conflicto es casi imposible de resolver a mano.

El caso real es `datos/calendario.json`: es de David (horarios y precios), pero
`herramientas/cargar_torneo.py` también lo escribe al marcar el torneo como `jugado`. Mientras siga
así:

- No editar el calendario el mismo día que se carga un torneo, o avisarse.
- Si aun así hay conflicto, no resolverlo a mano: descartar el cambio propio, traer `main` y volver a
  aplicarlo.

**Arreglo definitivo, dentro de la revisión del microsite**: sacar la marca de jugado (y el resto de lo
que escribe la carga) a un fichero propio, para que el calendario solo lo toque David.

---

## 5. Orden de trabajo para 2027

1. **Worker del microsite**, con claves por persona. Sustituye a la clave de JSONBin en el HTML y al
   PIN de adorno. Es la base de todo lo demás. **Hecho el 2026-12-05** (inscripciones CSC en D1, en la
   app); faltan las claves de organizador, que pone Álvaro.
2. **Alta de David**: cuenta de GitHub, colaborador del repo y este reparto enlazado desde `CLAUDE.md`.
3. **Área de organizadores**: primero lo que ya existe (gestionar inscripciones CSC), después la
   economía.
4. **Migración del resto de aplicaciones de JSONBin** y regeneración de la clave maestra.
5. **Revisión y mejoras del microsite**, ya trabajando los dos, empezando por separar lo que escribe
   la carga de torneos del calendario.

## Pendiente de decidir

- Si el área de organizadores va dentro del microsite o en una página aparte.
- ~~Dónde se guarda la economía~~ **Decidido**: en D1, y se carga **a través del Worker con la clave del
  comité**, no con `wrangler` ni con la cuenta de Cloudflare (Álvaro, 2026-12-10). Reconsiderar si el
  guion necesitara algo que el Worker no puede hacer.
- ~~Si se activa la regla de GitHub que exige pull request para `main`~~ **Decidido: todavía no** (Álvaro,
  2026-12-10): frenaría los cambios del día a día. Se activa si algo entra mal en `main`.
- ~~Quién lleva la economía~~ **Aclarado** (Álvaro, 2026-12-10): los dos tienen acceso al banco y cualquiera
  sube el extracto (herramienta 4).
- Lista concreta de mejoras del microsite para 2027.
- ~~Dónde queda lo decidido en las reuniones del comité~~ **Decidido** (Álvaro, 2026-12-10): en la app,
  «Comité → Reuniones» (herramienta 9), con el resumen y los pendientes vivos, en la base privada. La
  transcripción no se guarda: ya la tienen los tres en el chat de la reunión de Teams. Reconsiderar si un
  día hace falta comprobar qué se dijo exactamente y Teams ya no la tiene.


## Calendario de la temporada (herramienta del comité, 2026-12-25)

«Comité → Calendario de la temporada» (`#/comite/calendario`): el borrador de torneos del año que viene, en un calendario
de colores mes a mes (Liga, asamblea y actos del club, festivos y puentes de Madrid, CSC entre semana y fin de semana,
otras pruebas de la Federación, viajes del club), con avisos de choque por torneo y el botón «Pedir al campo», que abre
la «Petición de datos al campo» ya rellena. **De dónde salen los datos:** el borrador, en D1 (`calendario_borrador`,
`GET|POST /comite/calendario`, privado hasta publicarse; lo editan David y Álvaro); lo que hay que evitar, en
`datos/eventos_<año>.json` (público: festivos de las noticias del decreto de la Comunidad, por confirmar en el BOCM;
calendario CSC 2027 de la Federación, del 25-11-2026; el viaje al WAGC de Vietnam). **Publicar** un torneo confirmado en
`calendario.json` lo hace Claude cuando se le pide. Sembrado el 2026-12-25 con la propuesta de Álvaro: asamblea el jueves
21 de enero (Teams) y 11 torneos, con la Final el 11 de diciembre. **Rellenarlo desde un fichero** (2026-12-31):
`python herramientas/calendario_borrador.py --temp <año> --cambios privado/<fichero>.json`, que simula y con `--aplicar`
guarda; solo rellena lo vacío, nunca pisa lo escrito. Lee la clave de `privado/clave-comite.txt` sin enseñarla; Claude lo
usa cuando Álvaro lo pide.
