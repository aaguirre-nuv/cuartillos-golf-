# Estado del proyecto

**Al 2026-12-31.** Los estados anteriores están en el historial de git.

**2026-12-31 · Jornadas CSC de 2027 en la pantalla Calendario.** A petición de Álvaro, como excepción al freno de las CSC
(solo esa pantalla; ni la sección CSC ni `csc.json` se tocan). `#/calendario` enseña en «Próximamente», por meses, las
jornadas que la Federación ya ha cerrado (`datos/eventos_<año>.json`, tipos `cscES` y `cscFS`): 8 por liga, con los
cuartos el 21/10 en Layos (entre semana) y el 31/10 en El Encín (fin de semana). Salen con la última temporada elegida,
porque 2027 no está en el selector hasta que se juegue un torneo; desaparecen al pasar la fecha, o cuando ese día ya hay partido
en `csc.json`. Sin enlace, porque `#/csc` enseña aún 2026 (decisión de Claude, revisable). Probado en local con Edge a
390 px: filtros, temporada 2025 (no salen) y fecha simulada del 20/4/2027 (quedan 13). **Pendiente:** semifinales y
finales, por anunciar.
**Cada liga con su color** en esa pantalla (Álvaro: con el mismo no se distinguían): entre semana en naranja, fin de semana
en verde. El calendario del comité sigue con los suyos (turquesa y verde), porque allí el naranja quedaría entre el
amarillo de la Liga y el rojo de los festivos (decisión de Claude, revisable).

**2026-12-31 · Calendario de 2027.** David ha escrito a los campos (31/12) pidiendo fechas y precios. Leído el hilo y
cruzado con la propuesta sembrada en «Comité → Calendario de la temporada»; el detalle, en
`privado/2026-12-31-campos-calendario-2027.md` (solo en el portátil de Álvaro). Pasado el mismo día al
borrador del comité, a petición de Álvaro, con `herramientas/calendario_borrador.py` (10 torneos en «Pedido al campo»,
releídos). **Pendiente:** ir anotando las respuestas de los campos y pedir el de julio.

**2026-12-20 (sesión de Álvaro en el portátil), cierre.** Hecho: copia local alineada con GitHub (era de antes
de la reescritura del 15/12) y ramas integradas borradas; podio de la portada y desempate de «Cómo fue el
torneo» arreglados; **Finales de 2024 y 2025 completadas** (ventaja, tarjeta de David Sequera, carga de 2025
desde la plataforma anterior); puesto de las fichas de 2024-2025, descalificados de 2021:1 y 2023:7 y tarjeta de
José Antonio Santana en 2023:7 corregidos; **palmarés** `#/palmares` con el campeón de cada año de 2021 a 2026,
todos confirmados. Detalle en [`historia-de-la-final.md`](historia-de-la-final.md). **Pendiente para el lunes
21/12:** que el campo reenvíe la ronda 1 de la Final como no válida **antes de las 17:25** (plazo de 48 h de
golfdirecto; correo enviado por Álvaro) y comprobarlo con `gd-meta` o en la ficha de los jugadores; Álvaro mira si
la federación ha devuelto los hándicaps de los 30 inscritos.


**Hoy 2026-12-10, 18:30 · reunión por Teams con David y Alfonso** (Alfonso se une al salir de la
Federación, a las 19:00; convocatoria enviada por Álvaro): paseo por la app y qué tienen que instalar.
Plan en [`reunion-2026-12-10-presentacion-app.md`](reunion-2026-12-10-presentacion-app.md).
Medido por la mañana: **David aún no es colaborador**, no hay regla de rama en `main` y la economía no
está construida. **Decidido por Álvaro:** sin regla de pull request por ahora, y la economía entrará por
el Worker con la clave del comité.

**Hecho hoy:**

- «Propuestas e ideas» en el comité (idea de Alfonso): probado en local, desplegado con aprobación de
  Álvaro (tablas en D1 y Worker `3e14d1d7`) y probado por Álvaro con su clave en el móvil.
- **La guía para empezar a colaborar, en la app** (Comité → Cómo empezar a colaborar; texto en
  `datos/guias/colaborar.json`), para ellos y para futuras incorporaciones; no toca el Worker. Vista por Álvaro en su móvil: bien.
- **«Comité» en la barra de arriba del portátil**: en pantalla ancha no había forma de llegar al comité
  (lo vio Álvaro); arreglado y publicado.
- **Fichas de los campos más cómodas** (Álvaro: meter los datos era molesto): cada correo en su fila con
  su nota, «Hacer habitual», quitar con ✕, «+ Añadir correo», y lo escrito no se pierde al añadir o quitar
  filas (marca «sin guardar» hasta Guardar). Mismo formato en D1: no toca el Worker. Probado en local y
  por Álvaro en su móvil: bien.
- **Variante ChatGPT de la guía** (por si Alfonso no tiene Claude): selector Claude o ChatGPT y `AGENTS.md`
  para Codex, que remite a `CLAUDE.md`. Vista por Álvaro en su móvil: bien. Sin probar con una cuenta de
  ChatGPT real (si Codex clona solo y el nombre del botón de abrir carpeta).
- **Entrada al comité con un campo en la página** (a David, en su iPhone, no le salía dónde poner la
  clave): se pedía con `prompt()`, que los navegadores dentro de otras apps (WhatsApp, Teams…) no
  enseñan, y el botón parecía no hacer nada. Ahora la clave se escribe en la propia pantalla y los
  errores salen ahí, no en `alert()`. Probado en local con Edge emulando un iPhone, `prompt` y `alert`
  anulados y el Worker simulado (vacía, mala y buena con «Intro»). `CLAVE_DAVID` existe en el Worker
  (`wrangler secret list`). **Sin confirmar en el iPhone de David** que la causa era esa.
  Después, en el portátil a David le salía «clave no válida» (el Worker la rechazaba: comparación
  exacta y mínimo de 12 caracteres). **Resuelto**: Álvaro volvió a escribir `CLAVE_DAVID` en Cloudflare
  durante la reunión y David entró (el valor guardado no era el que tenía; sacado de la transcripción).
  **Recomendado cambiarla**: se dijo en voz alta en la reunión y es de patrón adivinable.
- **Marcar un premio entregado ya no sube la pantalla arriba del todo** (Álvaro: muy molesto). Al
  repintar, la vuelta a la posición iba a los 60 ms y el Worker respondía después; ahora el repintado
  no pone el esqueleto y deja la posición al llegar los datos (vale para todas las pantallas del comité
  que guardan algo). Probado con el Worker simulado a 500 ms: antes 2.124 → 0, ahora se queda en 2.124.
- **Premios más claros** (Álvaro: entregar y deshacer confundían; el botón de un pendiente decía
  «Entregado»): pendiente = «Sin entregar» y botón dorado «Entregar»; entregado = etiqueta verde
  «✓ Entregado» (no es botón), con fecha, quién y un enlace pequeño «deshacer». «Marcar todos como
  entregados», escondido en «Más opciones ▾». Probado con el Worker simulado: entregar, deshacer y
  desplegable, sin perder la posición.
- **«Marcar todos como entregados» confirma en la pantalla**, no con `confirm()` (que no sale en los
  navegadores dentro de WhatsApp o Teams). Probado con `confirm` anulado: cancelar y marcar los 20.
  Siguen con `confirm()`: quitar inscripción CSC y quitar un correo de una ficha; los errores, con `alert()`.
- **Correo del restaurante del campo de Santander (Final, 2026-12-19)**, recibido por Álvaro el
  2026-12-10: tiene el menú; comida en **salón privado hacia las 17:30 o 18:00**, cuando terminen todos;
  mientras, en la cafetería, bebidas pagadas al momento; **el restaurante cierra a las 18:30**; para
  quedarse a tomar copas hace falta un camarero extra, con coste (el importe está en el correo, no en el
  repo, que es público). Puesto en la ficha de la Final (`comida.cuando`), sin lo de las copas.
  **Pendiente:** (1) el comité decide si se contrata el camarero de las copas; (2) **confirmar al
  restaurante el número de asistentes la semana del 14** (la inscripción cierra el **miércoles 16 a las
  16:00**, Álvaro 2026-12-12; antes el viernes 18; la lista de quién come sale de «Inscritos para el campo»).
- **La guía «Cómo empezar a colaborar», solo con clave** (Álvaro): ya no sale en la entrada del comité
  ni se abre por su enlace sin haber entrado. Probado en local a tamaño de iPhone con y sin clave.
- El documento de Claude con la guía, que sobraba, lo borró Álvaro en Claude → Artifacts. Antes se
  hizo un documento de Claude con la misma guía; ya está borrado.

**«Comité → Reuniones», publicado** (2026-12-10 por la noche, con aprobación de Álvaro): resumen de
cada reunión y pendientes vivos, en D1 (Worker `7070f979`, tablas nuevas en la D1 remota). Sin
transcripción (decisión de Álvaro). Probado en local: 42 comprobaciones (API, guion y pantalla) y
revisión independiente; corregido lo que encontró (subida atómica, nota al resolver, aviso a la vista).
**Subidas las dos primeras reuniones** el mismo día con la clave de Álvaro: la del 25 de noviembre (8
temas, 13 pendientes, 3 ya resueltos) y la del 10 de diciembre (10 temas, 10 pendientes); releídas del
servidor publicado. Al subir salió **403 de Cloudflare (error 1010)**: bloquea el `User-Agent` de Python por
defecto; el guion manda ya uno propio (en local no pasaba, no hay Cloudflare delante). **Los pendientes de
abajo se siguen ya en la app**, no aquí.
**Después, por responsable y por tema** (Álvaro lo pidió al verlos todos juntos): seis temas fijos,
agrupación por responsable, tema o fecha, y «cambiar» tema, quién y fecha desde la app. Publicado con su
aprobación (Worker `ca876572`) y temas puestos a los 23 pendientes (abiertos: 5 de la Final, 5 de app y
organización, 4 de premios, 3 de temporada 2027, 2 de Federación y 1 de CSC). **6 abiertos sin
responsable** (del acta del 25 de noviembre): que el comité se los reparta con «cambiar».
**Visto por Álvaro en el ordenador al cerrar (2026-12-10):** «queda todo bastante regular… pensaba en
**filtros** más que en ordenar». Lo agrupado sigue siendo una lista larga y densa. **Lo primero mañana:**
replantear la pantalla con filtros (por responsable y por tema: ver solo lo de uno o lo de un tema) en
vez de grupos, y aligerar cada fila. No tocar nada hasta hablarlo con él.

**La reunión, hecha** (resultado en [`reunion-2026-12-10-presentacion-app.md`](reunion-2026-12-10-presentacion-app.md),
«Resultado»). Lo que queda en marcha:

1. **La Final: Santander o Las Huertas.** Álvaro Nieto pregunta en Las Huertas (salón, 18–23 personas,
   merienda-cena hacia las 19:00, precio y cierre) y contesta el **sábado 12**; se decide ese fin de
   semana. Al restaurante del Santander, **lunes 14 o martes 15**: número de personas o que no hay comida.
   Antes, aclarar con ellos si el camarero de las copas se cobra por hora o en total (lo iba a preguntar
   David). Si cambia, cambiar la ficha de la Final.
2. **Premios pendientes de 2026**: José Antonio Santana y Ángel Santana (de Ángel, quizá dos); lo demás,
   marcado como entregado por David. Cajas: 56, o 60 si David encuentra 2 en el coche.
3. **Sesión de Álvaro con David** para darle de alta (GitHub y su Claude), sin fecha.
4. **Otra reunión** para lo que no se trató: cuotas, banco y extracto, calendario de 2027, el albatros de
   Alfonso y «las cuentas». Con el idioma de Teams en español y la transcripción a `privado/`.
5. Sin decidir: el correo de inscritos al campo con la lista escrita en vez del Excel.

**La ronda 1 de la Final llegó a la Federación (2026-12-20).** Confirmado por el campo de Santander a Álvaro y por
golfdirecto (`GET /comite/gd-meta/<id>`, solo lee): ronda 1 enviada el 19/12 a las **17:25** y ronda 2 a las **17:29**
(hora de Madrid), las dos con «OK» y válidas para hándicap. La ronda 1 sigue con `isRfegProcessable: false`, y las dos
tienen `privacy.clubMasterAccess: write` (el club donde se juega puede editar y procesar). Quién lo envió: golfdirecto no
lo da (el detalle del envío responde 404 a nuestra cuenta). Los inscritos en la ronda 1 bajaron de hándicap casi en
proporción a su ventaja (Guil −3,9, Miche −3,8, Chiralt −3,4). **Para la próxima Final:** quitar el acceso de escritura
al campo en la ronda 1 y avisarle por escrito de que solo se procesa la ronda 2. Pendiente: que el campo anule la ronda 1 (golfdirecto: «Procesar Resultado › Reenviar» con «Marcar vuelta no válida
a efectos de hándicap»). La ronda 1 **no se modificó después del 17/12 23:32**: se envió estando marcada no procesable.
**Cerrado el 2026-12-21:** el campo reenvió la ronda 1 como no válida a efectos de hándicap (21/12 07:50, respuesta
OK, dentro de las 48 h; foto en `auditoria_gd`, id 3) y la RFEG la anuló. Validado con el torneo oculto: los 5
inscritos que no jugaron la ronda 2 (Nacho González, Cervera, Ruslan, Enrique González R., Miche) vuelven exactos a
su hándicap de antes; el resto, a su valor con solo la ronda 2. `HCP_EN_PAUSA` vaciada y lectura guardada en D1.
Agradecimientos enviados por Álvaro al campo y a golfdirecto (21/12). **Pendiente:** la respuesta de golfdirecto a cómo
bloquear el envío a la RFEG de una ronda concreta (la ronda 1 de la Final), para la Final de 2027.
**El campo lo reprocesará** (llamada a Álvaro, 2026-12-20): tardará unos días y avisará. **Consulta enviada a
golfdirecto** el mismo día por «Ayuda y soporte» (`POST /comite/soporte-gd`, con su OK): por qué se pudo enviar una ronda
no procesable, si al reenviar se puede marcar no válida, si procesar la 2 obliga a la 1, quién envió y cómo impedir que
el campo procese una ronda. Contestan al correo de la cuenta de golfdirecto. **Respuesta de golfdirecto
(20/12, 13:04; reenviada por Álvaro a su Gmail):** 1) con la ronda no procesable el campo no debería haber
podido enviarla, lo investigan; 2) **se puede reenviar marcándola no válida a efectos de hándicap aunque se
enviara válida, pero solo en las 48 horas siguientes al envío** (ronda 1 enviada el 19/12 a las 17:25: **el
plazo acaba el lunes 21/12 hacia las 17:25**); 3) en varias rondas, procesar la 2 obliga a procesar antes la 1;
4) quién hizo el envío no lo dan (confidencial: preguntar al campo); 5) para el futuro basta con marcar la ronda
no procesable (con acceso de escritura el campo no puede cambiarlo). **Choca con lo del campo** («tardará unos
días»): respuesta al campo pidiendo el reenvío antes del plazo, **enviada por Álvaro el 20/12** desde su Gmail
(hilo de la mañana); agradecimiento a golfdirecto **enviado por Álvaro el 20/12** desde la cuenta de
golfdirecto (les dice que el campo ya está avisado y quedamos atentos a lo que vean del envío). Pendiente: comprobar el lunes con `gd-meta` o en la ficha de los jugadores que
la ronda 1 consta como no válida. **Registro de auditoría** (Álvaro, 2026-12-20): foto cruda de las dos rondas en D1 (`auditoria_gd`, `POST|GET
/comite/auditoria/<id>`, privada) y copia con un resumen en `privado/auditoria/`. **Hándicaps en pausa**: borradas
las 30 lecturas del 20/12 de los inscritos en la ronda 1 (`POST /comite/handicaps/borrar`) y la lectura lunes/viernes
no guarda sus licencias (`HCP_EN_PAUSA` en `worker.js`) hasta que la RFEG lo corrija; entonces, vaciar la lista y
refrescar con el torneo oculto.

**Plan B de hándicaps, hecho el 2026-12-20 (Álvaro: «crea ese torneo y actualiza hoy los handicaps»).** Las lecturas
del 8 al 18 de diciembre confirmaron la H4: golfdirecto solo refresca el hándicap de quien se inscribe en un torneo.
Torneo oculto en golfdirecto **`6b27919f663462e5000549ab`** («Hándicaps socios (interno, no se juega)»: `hidden`, no
procesable, sin inscripción ni tarjetas en línea, fecha 3-ene-2027), con los 48 contactos de «Cuartillos 2026». Ruta
`POST /comite/torneo-hcp` (pasos `crear`, `importar`, `hcp`; simula sin `aplicar`): detalle en `golfdirecto.md`. Ese torneo
se borró el 2026-12-21 (salía a los socios en su app); para refrescar otra vez: `{"paso":"todo","aplicar":true}`, que lo
crea, actualiza y borra de una vez. Resultado del día 20: al importar,
golfdirecto ya trajo el hándicap de la RFEG (el «actualizar» dio los 48 al día) y la lectura guardó **38 cambios** en
D1. **Por confirmar:** algunas bajadas grandes que no salen de la Final (Guil 5,9 → 2,0, Miche 16,6 → 12,8, Chiralt
9,6 → 6,2, Marcos Ruiz 25,4 → 21,0); la ronda 1 de la Final es no procesable (comprobado), así que no es la ventaja.

**Refresco automático del hándicap (2026-12-25, Álvaro):** el cron de lunes y viernes (05:00 UTC) ya no solo lee los
contactos: hace el refresco completo con el torneo oculto (`refrescoProgramado` → `torneoHcp` paso «todo»: crear,
importar los socios, «actualizar hándicap» contra la RFEG, leer a D1 y borrar el torneo), el mismo los dos días, para
registrar la variación de la semana y la del fin de semana. Si falla, hace al menos la lectura de antes. Probado el
25/12 por HTTP con el mismo recorrido: 48 socios, torneo creado y borrado, cabe en el límite de llamadas.

**Nuevo del 2026-12-08 · hándicap de los socios.** El Worker guarda ya el hándicap de los 48 socios
leyendo los **contactos del club en golfdirecto**, **lunes y viernes** (cron desplegado y aprobado por
Álvaro), en D1 (`handicap_socios`, una fila solo cuando cambia, y `handicap_lecturas`). Primera lectura
hecha el mismo día; la primera del cron, el viernes 2026-12-11. Descartado por Álvaro: la web de la RFEG
(su buscador da 403 a lo que no es su página) y calcular nada. **Pendiente:** comprobar el viernes que
el cron corre y si golfdirecto refresca el hándicap de quien no juega (H4; si no, plan B de Álvaro: un
torneo en construcción con todos y «actualizar hándicap»). **La gráfica en escalones ya está en la ficha del jugador** (2026-12-08),
visible para todos. **El histórico desde 2018 ya está junto en D1** (2.755 filas de 60
socios; en 2026, mediana de 5 registros por socio). Detalle en
[`fuentes-rfeg.md`](fuentes-rfeg.md) y [`worker.md`](worker.md).

**Lo primero al volver (cerrado el 2026-12-08 por la noche):**

1. **Viernes 2026-12-11, después de las 06:00:** mirar que el cron ha leído
   (`npx wrangler d1 execute cuartillos --remote --command "SELECT * FROM handicap_lecturas"` desde
   `worker/`): una fila `ok` con fecha del 11 y 48 contactos. Si no está o sale `error`, es lo primero.
2. **H4, en dos o tres semanas:** cruzar los cambios de `handicap_socios` (`fuente = 'golfdirecto'`) con
   quién ha jugado o se ha inscrito en algo entre lecturas. Si solo cambia con torneos, plan B de Álvaro.
3. **Sin hándicap exacto:** tres tarjetas del 2021-06-05 (Álvaro Montoya, Nacho Casas, Ruslan Kochman),
   por si Álvaro lo encuentra.
4. **Que Álvaro vea la gráfica en su móvil** en la web publicada (probada en Edge sin ventana a tamaño de
   móvil y mirada en capturas; en la web, solo vista por él en ordenador).

---

## Lo siguiente (al cerrar el 2026-12-05)

- **Partidas de la ronda 1 de la Final creadas en golfdirecto desde el Worker (2026-12-17)**: 8, del 11:00 al 12:10
  por el tee del 1, con las reglas de la app (primera partida pedida y Nicolás con los Arcos). Ruta
  `POST /comite/partidas/<id>` ([`golfdirecto.md`](golfdirecto.md)).
  **Ronda 1 (la ficticia) terminada el mismo día, desde el Worker**: importados los resultados de la ventaja
  (31 actualizados; neto = 72 − ventaja en los 31, comprobado en la clasificación de golfdirecto), las 8
  tarjetas en «Finalizada» y la ronda en «Finalizado». Sin enviar tarjetas, sin procesado ni petición a la
  federación, Live Scoring apagado y sin actualizar hándicaps (comprobado después). El fichero y la
  clasificación bajada, en `privado/final/` (solo en la sesión). **Ronda 2 creada el mismo día desde el Worker**
  (`6b2462f2f900d12a03bca4e9`, en `urlGolfDirectoFinalR2`): 19/12 a las 11:00, **procesable**, Live Scoring,
  tarjeta online y marcador encendidos, sin inscripción y oculta; importados de la ronda 1 los 31 jugadores con
  sus partidas (las mismas 8, comprobado) y sus equipos. **Hándicaps de la ronda 2 actualizados el 18/12** desde el
  Worker (`POST /comite/actualizar-hcp/<id>`, solo acepta la ronda 2): cambiaron 3 (Ángel Hernández 7,5 → 7,9 y
  juego 8 → 9; David Sequera 13,1 → 13,6, juego 15; Juan José González 21 → 21,7 y juego 24 → 25), los otros 28
  ya estaban al día; la ronda 1 comprobada igual antes y después. Lucas Arcos (invitado) pasado a «SIN EQUIPO» en las dos
  rondas el 18/12 (`POST /comite/cambiar-equipo/<id>`; estaba en Cerdos Arqueros). Ese día también, por decisión de
  Álvaro, Ignacio Cadarso (estaba en «SIN EQUIPO») a No te la lleves Mamado y Thomas Dauterman (estaba en
  Guardianes del Datáfono) a GimBros, como en nuestros datos: los 31 casan ya en las dos rondas. **Baja de Ruslan Kochman (lesionado) el 18/12**: quitado
  de la ronda 2 (`POST /comite/quitar-jugador/<id>`, solo ronda 2; en la 1 sigue, con su inscripción, para no
  cancelarla ni que le llegue un correo). Su partida de las 11:10 queda de 3 y no se mueve a nadie: 30 jugadores,
  2 partidas de 3 y 6 de 4. La ficha de la Final, con la inscripción cerrada, lee ya la ronda 2 (foto de respaldo
  en `datos/golfdirecto/6b2462f2f900d12a03bca4e9.json`). **Tarjetas de la ronda 2 enviadas el 18/12 a las 16:00**
  (`POST /comite/enviar-tarjetas/<id>`, programado a petición de Álvaro): un envío a todos los de la ronda 2 (30,
  ya sin Ruslan); la ronda 1, cerrada y sin correos. ~~Falta «Enviar tarjetas» de la
  ronda 2~~ **Baja de Enrique González R el 18/12 por la tarde**: quitado de la ronda 2 y,
  para que las partidas de 3 sigan siendo las primeras, Javier Cervera pasa de las 11:20 a las 11:30
  (`POST /comite/mover-jugador/<id>`); nadie más cambia. 29 jugadores: 3 partidas de 3 y 5 de 4. **Tarjetas
  reenviadas** a las 18:36: 28 enviadas y 1 sin enviar (golfdirecto no tiene su correo; no se sabe quién: el
  Worker ya devuelve el nombre en los próximos envíos). **Baja de Javier Cervera el 18/12 a última hora**: quitado de la ronda 2 sin mover a
  nadie (la partida de las 11:30 vuelve a ser de 3): 28 jugadores, 4 partidas de 3 y 4 de 4; las reglas de la
  app habrían hecho 7 de 4 y cambiado casi todas las horas. Tarjetas reenviadas a las 20:11: 27 enviadas y 1 sin
  enviar, **Nacho González** (golfdirecto no tiene su correo; la de Lucas Arcos le llega a Javier). **Rehechas
  en 7 partidas de 4** a petición de Álvaro («todas de 4»), de 11:00 a 12:00, con las reglas de la app
  (primera partida pedida y Nicolás con los Arcos): se borraron las 8 de la ronda 2 y se crearon 7
  (`POST /comite/partidas/<id>` con `reemplazar`, solo en la ronda 2 de una Final). Desde las 11:30 son las
  mismas partidas que antes, 10 minutos antes. Tarjetas reenviadas a las 20:13 (27; Nacho González sin enviar).
  **Nacho González**: con el OK de Álvaro se le intentó enviar solo a él (`enviar-tarjetas` con `jugadores`) y
  golfdirecto tampoco lo hace, sin decir por qué. Comprobado: su correo de inscripción existe, es válido y no es
  compartido; no tiene marcas de baja ni rebote; tiene cuenta de usuario de golfdirecto, como 26 más a los que sí
  les llega. Sin resolver; el marcador de su partida puede apuntarle el resultado.
  **Baja de Miche López el 19/12 por la mañana** (fallecimiento de su madre). Por decisión de Álvaro, la partida
  de 3 va la primera (una de 3 al final se pasa la vuelta parada): quitado de la ronda 2 y 6 jugadores pasan a la
  partida siguiente, 10 minutos más tarde (Cadarso, Touceda, Francisco Hidalgo, Juan José González, Jorge Alberto
  Martínez y David Sequera; `mover-jugador`, del último hueco hacia delante). 27 jugadores: 11:00 de 3 y seis de 4
  hasta las 12:00. Tarjetas reenviadas a todos con el OK de Álvaro a las 9:25: 26 enviadas, Nacho González
  sin enviar (como siempre). La ronda 1, sin correos.
  **Baja de Nacho González** después: quitado de la ronda 2 y, con el OK de Álvaro, Ignacio Cadarso vuelve a la
  partida de las 11:00. 26 jugadores: 11:00 y 11:10 de 3, y cinco de 4 hasta las 12:00. No iba a la cena (siguen
  19). Sin enviar nada.
  **Final cargada y publicada el 19/12** (con el OK de Álvaro): `bajar_resultados.py` + `cargar_torneo.py` sobre la
  ronda 2, 26 jugadores con tarjeta. El orden del acumulado de golfdirecto y el scratch coinciden con los nuestros.
  **Campeón de la Liga 2026: Álvaro Nieto** (neto 75 − 10 = 65), 2.º Álvaro Aguirre (67), 3.º José Pablo Guil (70).
  Equipos de la Final: La Amenaza Fantasma; de la temporada: La Orden del Swing Sagrado (3185). Sin récords. (Horarios → Live Scoring; manda un correo a cada jugador: aquí sí se quiere). Y el sábado, cargar
  la Final con `bajar_resultados.py` + `cargar_torneo.py`.
- **Ficha de la Final (19/12, tarde)**: selector «Liga · neto − ventaja» / «Torneo del día · neto» (`posicionDia`, puesto
  del día en golfdirecto, que ahora escribe `cargar_torneo.py`), y el Worker vuelve a dar el ritmo y el gráfico del
  torneo (no reconocía `urlGolfDirectoFinalR2`). Debajo, la clasificación final de equipos de la temporada.
- **`TodasDimensiones.xlsx` fuera del repo (2026-12-15).** El Excel maestro estaba publicado en `datos/` desde el
  10/09/2026 con móviles (10) y correos (11) de socios en su hoja «Jugadores». Se quitó del repo, del gancho
  de permitidos y se añadió a `.gitignore`; lo guarda Álvaro. **Historial reescrito el mismo día** (Álvaro): con
  `git filter-repo` se quitó el Excel de todo el historial y se forzó la subida de las cuatro ramas
  (`main`, `reuniones`, `claude/amazing-thompson-2fw5dk`, `claude/cuartillos-torneo-posicion-4yu2yc`), todas ya
  integradas en `main`; el contenido de cada rama es idéntico salvo el Excel. **Quien tenga una copia anterior
  del repo** (David, la sesión de Reuniones, un portátil) **no debe hacer `git pull` ni subir nada desde ella**:
  `git fetch origin` y `git reset --hard origin/<rama>` (perdiendo lo no subido), o clonar de nuevo. Si alguien
  sube la historia vieja, el Excel vuelve. GitHub puede seguir sirviendo unos días los commits antiguos a quien
  tenga su identificador exacto; para borrarlos del todo hay que pedírselo a su soporte.
  **2026-12-20:** la copia local de Álvaro en el portátil (`C:\Personal\golf\cuartillos-golf-`) era una de
  esas copias; se comprobó que sus 398 commits estaban en GitHub con el mismo mensaje y se dejó igual que
  `origin/main` (el Excel sigue en local, ignorado). Las ramas `reuniones`, `claude/amazing-thompson-2fw5dk` y
  `claude/cuartillos-torneo-posicion-4yu2yc` se borraron en GitHub, sin commits fuera de `main`: hoy solo
  queda `main`. Quedan por comprobar las copias de David y de otras máquinas, si las hay.
- **Propuesta de modelo de datos para la reforma de las CSC (2026-12-15)** en [`modelo-csc.md`](modelo-csc.md): temporada por año en `datos/csc/`, jugadores por licencia, D1 para lo operativo. Pendiente de aprobar (seis decisiones al final).
- **Histórico de las CSC 2022 a 2026 recuperado (2026-12-15), partido a partido** en `fuentes/csc-cuartillos-2022-2026.json`: de NextCaddy, del Gmail de Álvaro y de
  la web de la Federación de Madrid (comité de Clubes sin Campo: circulares de 2015 a 2026, rankings y
  resultados de match play), en [`csc-historico.md`](csc-historico.md). **Cuartillos ganó la Liga de
  2022** (final en La Manga, 3-1 a Arganda). Datos en `fuentes/nextcaddy-csc-<año>.json`, `fuentes/csc-<año>/`
  y `fuentes/rfgm-csc/`. Aún no en la app (reforma de las CSC).
- **Tesorería (diseño, 2026-12-15):** cómo funciona el dinero del club y cómo montarlo con David en
  [`tesoreria.md`](tesoreria.md). Falta un extracto real y decidir lo de su apartado «Lo que hay que decidir».
- **La Final se carga sin portátil (2026-12-15).** El Worker baja los Excel de resultados de golfdirecto
  (`/comite/resultados/<id>`) y `herramientas/bajar_resultados.py` los deja para `cargar_torneo.py`, que ya
  sabe cargar la Final (decisiones de Álvaro: tarjeta = ronda 2; resultado = neto − golpes de ventaja, que
  es la clasificación final de la liga; equipos como un torneo más; Ranking con la clasificación final
  arriba). Probado con el T10 haciendo de Final en una copia del repo. **Pasos:** (1) al crear la ronda 2
  en golfdirecto (tras el cierre del miércoles 16), poner su enlace en `urlGolfDirectoFinalR2` del T11;
  (2) el sábado, «carga la Final»: `bajar_resultados.py --temp 2026 --torneo 11 --carpeta privado/T11`,
  `cargar_torneo.py` en simulación (contrasta con el acumulado de golfdirecto) y con `--aplicar`.
  Credencial: la clave de Álvaro está guardada en el entorno de la nube para el host del Worker.
- **«Liga» en vez de «Circuito» (Álvaro, 2026-12-06)** en la app: subtítulo, etiqueta de los torneos,
  filtro del calendario, pestaña de Estadísticas y récords. En los documentos sigue «circuito interno».
- **Mensajes de WhatsApp de la Liga (2026-12-06):** Comité → Mensajes de WhatsApp (convocatoria y
  recordatorio). Ver `organizacion-2027.md`, herramienta 7. Pendiente: los de las CSC, tras su reforma.
- **Ideas que quedan (Álvaro, 2026-12-06):** reforma de las CSC; ficha del jugador con toda su historia
  sacada de la federación; las temporadas anteriores a 2021 (falta saber qué hay guardado). Propuestas
  de Claude: resumen del torneo para el grupo, «añadir a mi calendario», app instalable, cara a cara,
  pronóstico de la Final.
- **Récords e hitos del circuito (2026-12-06, Álvaro).** En Estadísticas: hitos (hoyos en uno, albatros),
  récords de una vuelta (mejor bruto y neto, más hoyos bajo par, más pares, racha de pares o mejor, mejores
  9 hoyos) y de carrera (victorias, torneos jugados); el récord de cada campo en su ficha; y en la del
  jugador, sus hitos y récords. Récords solo de socios; empates, todos. Lo calcula `app.html` con las
  tarjetas y clasificaciones de todas las temporadas, sin fichero aparte. Al cargar un torneo,
  `cargar_torneo.py` avisa de lo que bate o iguala (`herramientas/records.py`, mismas reglas).
  **A confirmar:** el albatros de Alfonso Hidalgo (Olivar, hoyo 12 par 5 de 471 m, en 2 golpes, en la
  Final de 2022, T11). El dato es coherente (sus hoyos suman 86, su bruto), pero ese día hubo además un
  hoyo en uno y otro eagle en el mismo 12, y Alfonso acabó 14º. Sale marcado «por confirmar» (`REC_DUDA`
  en `app.html`); si se confirma, se quita de ahí, y si no, se corrige la tarjeta.
- **Estadísticas por campo al día (2026-12-06).** `estadisticas.json` estaba parado en el T3 de 2026: no
  salían Desert Springs ni Aguilón (T7) y El Encín, La Faisanera, Layos, Lerma y Saldaña iban sin sus
  torneos de 2026, como la asistencia del T4 al T10. Lo rehace `herramientas/estadisticas.py` con todas
  las tarjetas, y `cargar_torneo.py --aplicar` lo llama al final. Corregidas el mismo día las tarjetas del
  T3 de 2026 (Naturávila): traían el par del 17 y el 18 cambiados (5 y 4; Álvaro: siempre han sido 4 y
  5), y el calendario decía par 72 (es 73; la clasificación ya usaba 73). Y del T3 al T8 de 2026, `p3`,
  `p4` y `p5` guardaban cuántos hoyos hay de cada par en vez de los golpes sobre el par: recalculados con
  `derivar()` de `cargar_torneo.py`.
  **El error no es de golfdirecto** (comprobado el 2026-12-06): su ficha de El Fresnillo
  (`/api/v2/public/course/5de79a684d36dfe90dea2c3e`, sin cambios desde 2019) tiene el 17 par 4 y el 18
  par 5 en todas las barras, y la partida del T3 (`69df39a9de0435ef6ae79643`) usa par 73. Del T1 al T7
  de 2026 no se cargaron desde golfdirecto sino desde el Excel anterior (`TodasDimensiones.xlsx`, commit
  `fcecbc1`): de ahí vienen el par cambiado y el «par 72» del calendario. No hace falta avisarles; el
  borrador de correo a Juan Antonio Sánchez sobra. Los resultados no se han tocado. Desert Springs y Aguilón no tienen ficha oficial de
  hoyos (metros y hándicap) en `campos.json`.
- **Reconstrucción temporal de cada torneo: hecha el 2026-12-06** (idea de Álvaro). En la ficha del torneo
  jugado, «Cómo fue el torneo»: barra para ver la clasificación en cada momento (neto respecto al par de
  los hoyos jugados, solo socios clasificados), quién manda desde cuándo, tiempo en cabeza y cambios de
  líder. Cruza las tarjetas hoyo a hoyo con el ritmo de golfdirecto (`golfdirecto.md`, «Cómo fue el
  torneo»). Hay datos del T4 al T10 de 2026; la clasificación final coincide con la oficial en todos.
  No en directo (Álvaro: para eso está el directo de golfdirecto); sale al cargar el torneo. **Pendiente
  para la Final:** que cada jugador arranque con sus golpes de ventaja, o la clasificación final no
  coincidirá con la oficial; se ajusta al cargar sus resultados.

- **Premios de cada torneo, hecho el 2026-12-05** ([`premios.md`](premios.md)): campeones hándicap y
  scratch calculados por la app, entregas y cajas de bolas en D1, en el área del comité. Probado en la
  nube (API y pantalla). **Tablas creadas y Worker desplegado el mismo día** desde la nube con un token de
  Cloudflare guardado en el entorno (ver `premios.md`). **Falta**: apuntar las cajas en la app, y pasar
  `herramientas/orden_scratch.py` a los torneos anteriores al T10 cuando estén sus Excel SCRATCH. **Desempate scratch dado por Álvaro**: bruto, HJ más alto,
  últimos 9 en bruto ([`desempates.md`](desempates.md)); coincide entero con golfdirecto en el T10. **El
  scratch es el orden de golfdirecto** (Álvaro, 2026-12-05): `cargar_torneo.py` ya lo guarda al cargar
  (`rankingScratch`) y el T10 lo tiene.

0. **Worker desplegado el 2026-12-05** en <https://cuartillos.cuartillos-golf.workers.dev> (cuenta de
   Cloudflare de Álvaro, con wrangler desde `worker/`; ver [`worker.md`](worker.md)). Comprobado: la
   Final devuelve los 9 inscritos y lo jugado da 404. `app.html` ya lo usa, y en la web publicada
   (Edge sin ventana, 11:41) la ficha de la Final pone «Inscritos según golfdirecto, 5/12 a las 11:41»,
   la hora del momento, no la de la foto (10:56); visto también en el móvil de Álvaro (11:51). **Falta**:
   invitar a David a la cuenta para 2027. La foto de golfdirecto queda de respaldo: relanzarla al
   cerrar la inscripción.
1. **Inscripciones CSC por el Worker, hechas el 2026-12-05** ([`inscripciones-csc.md`](inscripciones-csc.md)):
   base D1 con el histórico de 2026 migrado de JSONBin (86 inscripciones, 4 asignaciones), convocatoria
   con «Soy…», apuntarse y área de organizadores en la app, probado en local de punta a punta. El
   microsite viejo ya no escribe ni lleva la clave de JSONBin ni el PIN, y **se abandona** (Álvaro).
   **Falta**: que Álvaro ponga las claves de organizador desde `worker/` con
   `npx wrangler secret put CLAVE_ALVARO` y `CLAVE_DAVID`; regenerar la clave maestra de JSONBin cuando
   estén migradas las otras aplicaciones.
2. **Freno sobre las CSC** (Álvaro, 2026-12-05): hay que reformarlas por completo y no se desarrolla
   nada más de esa sección sin definirlo antes. Lo de hoy es provisional. Requisitos que dio Álvaro
   (comité: añadir o modificar a otro, emparejamientos y correo a la federación con su plantilla;
   inicio con el próximo partido de la Cuartilla y de cada CSC con su botón; lista de cada liga) en
   [`rediseno-csc.md`](rediseno-csc.md). La tarjeta de las CSC, quitada del comité hasta entonces.
3. **Área del comité de dirección** en la app («Más → Comité de dirección»), con una clave por miembro
   (`CLAVE_<NOMBRE>`). Hoy solo lleva a las inscripciones CSC; las otras tres herramientas que pidió
   Álvaro (correo de inscritos al campo, petición de datos al campo, saldos y cuotas) están descritas
   con sus preguntas abiertas en [`organizacion-2027.md`](organizacion-2027.md), «Área del comité», y
   **no se construyen hasta contestarlas**. Probado en local (16 pasos de pantalla, 26 casos de API).
4. **Comité: David (Presidente), Alfonso (Tesorero), Álvaro (Competiciones).** Hechas el mismo día la
   **petición de datos al campo** (plantilla en `datos/plantillas/`) y las **fichas de los campos** (D1,
   15 cargadas desde el Gmail de Álvaro). Definidos los **inscritos para el campo** (falta cómo llega el
   Excel de golfdirecto con DNI y comida). **Protección de datos privados**: `privado/` ignorado y gancho
   `herramientas/git-hooks/pre-commit`, activado en este clon y probado (frena IBAN, DNI, extractos y
   `privado/`). `CLAVE_ALVARO` puesta por Álvaro en el panel de Cloudflare el 2026-12-05 (comprobado con
   `wrangler secret list`). `CLAVE_DAVID` y `CLAVE_ALFONSO` puestas el mismo día (comprobadas igual) y
   enviadas por Álvaro a cada uno: **los tres del comité tienen acceso**. Antes faltaban, cuando el resto
   del área esté hecho; revisar las fichas sin
   correo (Barberán, Norba, Palomarejos; Valdeluz es Montealvar y ya tiene los suyos); el formato del
   extracto del banco para el guion de David. Carta de petición revisada por Álvaro (seis puntos).
5. **Inscritos para el campo, hecho el 2026-12-05**: el Worker entra en golfdirecto con la cuenta de
   Álvaro (`GD_USUARIO`, `GD_CLAVE`), cruza jugadores y Excel de inscripciones, y la app saca el Excel
   para el campo y el correo con la comida. Medido con la Final: **los 9 con DNI y con la cena
   contestada**, tras dos correcciones del mismo día (el cruce cogía la inscripción cancelada de Álvaro,
   y el Excel de golfdirecto deja vacías las respuestas con espacios alrededor: se completan con la API).
   Probado en local (pantalla y Excel abierto con openpyxl) y **en producción por Álvaro con su clave
   el 2026-12-05: salen los 9**.

Hecho el 2026-12-05 en la app (todo en `main`): partidas provisionales sin horas ni números (por
clasificación o hándicap, sucesivas o a tiro, invitados con su anfitrión), inscritos en la portada,
green fee a 64 €, escudo del equipo junto a cada jugador en toda la app, ficha de equipo
(`#/equipo/<id>`) con clasificación por equipos en cada torneo y tabla torneo a torneo en ordenador, y
en la ficha del torneo sin jugar los jugadores primero y lo demás en botones «En este torneo». Y en
Estadísticas, la tabla de hoyos pasa a golpes sobre el par (bruto y neto), con metros y hándicap
oficial de cada hoyo (barras del último torneo allí, si no amarillas) y el puesto de dificultad para
nosotros, en tercios de color (rojo, marino, gris), más una línea con el hoyo que más se aparta de su
hándicap oficial (solo si son 4 puestos o más). Elegida por Álvaro entre dos maquetas. Probada en local
con Santander y El Encín.

## Lo de antes (al cerrar el 2026-12-04)

**La Final y la app están anunciadas**: Álvaro mandó al grupo de socios el mensaje con el enlace a la
app y el vídeo de presentación (`docs/video-app/app-cuartillos.mp4`) el 2026-12-04 por la noche.

1. **Green fee: confirmado en 64 €** (correo del campo a David del 2026-12-05, 08:10: «el precio son
   64€ con salidas consecutivas desde las 11h»; el de febrero también fue 64, no 63). **Hecho en la
   app**: `precio` 64 y quitada la coletilla de «pendiente» de las `observaciones` del T11. **Falta en
   golfdirecto**: cambiar 63 por 64 en el texto de la Final y quitar «el precio de febrero, pendiente…»
   (medido de nuevo el 2026-12-05 por la tarde en la API pública: sigue diciendo 63 y «pendiente»).
   Lo cambia Álvaro en el micrositio.
2. ~~Inscritos en la app: relanzar `golfdirecto_inscritos.py`~~ **Superado el 2026-12-05**: la app los
   lee en vivo del Worker; la foto solo queda de respaldo (relanzarla al cerrar la inscripción).
3. ~~Número para la cena: del Excel de Inscrip. (online)~~ **Superado el 2026-12-05**: sale en «Comité →
   Inscritos para el campo», que además completa lo que el Excel de golfdirecto deja vacío.
4. **Al cerrar la inscripción**, el proceso de las dos rondas de [`golfdirecto.md`](golfdirecto.md):
   generar e importar la ronda de ventaja con `herramientas/golfdirecto_ronda_ventaja.py`, finalizar la
   ronda 1, añadir la 2 con procesable y marcador, y salidas consecutivas desde las 11:00.
5. **Después del 19/12**: cambiar la vista previa de la app (`img/og-app.jpg` y las etiquetas `og:` de
   `app.html`), que anuncian la Final.

---

## Qué se hizo el 2026-12-04 · cómo montar la Final en golfdirecto con la ventaja de la liga

Probado con dos torneos **privados** de prueba en golfdirecto («PRUEBA FINAL - NO INSCRIBIRSE» y
«PRUEBA 2 FINAL - NO INSCRIBIRSE»), con Álvaro, Alfonso Hidalgo y David Sequera, avisados por su chat.
**Funciona**: una ronda 1 ficticia con la ventaja, importada desde Excel sin enviar tarjetas, y una
ronda 2 que copia a los jugadores y acumula. La ronda 1 va sin procesar y sin marcador, y la 2 con las
dos cosas: cada ronda tiene su configuración. Proceso, medidas y riesgos sin medir en
[`golfdirecto.md`](golfdirecto.md). Generador del fichero: `herramientas/golfdirecto_ronda_ventaja.py`.

- En el **primer** torneo de prueba se usó una vez «Enviar tarjetas» (les llegó un correo a los tres,
  avisados antes). El segundo, que es el proceso bueno, no mandó nada.
- **Los dos torneos de prueba están borrados** (confirmado por Álvaro; la lista de golfdirecto vuelve
  a los 11 de antes).
- Decidido por Álvaro: la inscripción solo en la ronda 1, y el socio verá de ella lo importado.
- **Final creada en golfdirecto, OCULTA, el 2026-12-04** (ronda 1, la de la inscripción):
  `6b12fb960becdadb32a85a2d`, «CUARTILLOS LIGA 2026 - THE FINAL», clonada del T10 con su
  inscripción. Comprobado reabriéndola en edición: Santander, amarillas y rojas, 19/12 a las 11:00,
  **sin procesable**, **Live Scoring, tarjeta online y marcador apagados**, los 7 equipos más «Sin
  equipo», inscripción del 04/12 00:00 al **18/12 16:00** (la misma pauta del T10: el día antes a
  las 16:00; revisable), **equipo obligatorio**, solo contactos de «Cuartillos 2026», sin productos y
  con un **campo obligatorio** «¿Te quedas al Cóctel de Navidad?» (Sí, me quedo / No). Decidido por
  Álvaro el 2026-12-04 después de medirlo: la pregunta y no el producto, porque el producto es un
  interruptor que no obliga a contestar. Producto quitado y comprobado tras guardar.
- **Primera inscripción real: Álvaro**, el 2026-12-04 a las 19:29, con el torneo todavía oculto
  (se puede con el enlace). Confirmada, en su equipo y con «Cóctel Navidad: Sí, me quedo». La
  respuesta sale en el Excel de Inscrip. (online), que solo se saca con sesión de organizador. Ver
  [`golfdirecto.md`](golfdirecto.md).
- **DNI**: los contactos de golfdirecto no tienen DNI. En el T1 de Santander se pidió con un campo
  personalizado obligatorio «DNI» («Indica tu DNI»), y en febrero David pasó los DNI al campo (corrigió
  uno el 20/02). **Añadido a la Final el 2026-12-04 por decisión de Álvaro**: campo obligatorio «DNI»
  (Inscripciones → Diseño), comprobado en el formulario del micrositio. **Álvaro se inscribió antes y
  su inscripción no lo tiene**: tiene que editarla. Falta confirmar con David que Santander lo pide.
- **Cabecera nueva del micrositio de golfdirecto**: la pantalla de edición pide **1.900 × 400** (la de
  serie era de 1.502 × 400). Sin escudo a la derecha (golfdirecto ya lo superpone abajo a la
  izquierda): en la Final, **bolas de golf como bolas de Navidad** colgando de cintas roja y amarilla;
  en la genérica, una bola sobre el tee. `img/golfdirecto-cabecera-final.jpg` **subida a la Final el
  2026-12-04** (la de las bolas, elegida por Álvaro) y comprobada en el micrositio;
  `img/golfdirecto-cabecera.jpg` es la genérica («LIGA 2026»), sin subir. Se generan con `herramientas/cabecera_golfdirecto.mjs` desde
  `herramientas/cabecera_golfdirecto.html` (`--ancho`, `--titulo`, `--subtitulo`, `--navidad`).
- **Respuesta de David (WhatsApp, 2026-12-04, 19:47-19:58)**: el club **no** subvenciona el green
  fee, solo la comida; **menú 1 para todos** (no se pueden mezclar); IVA del 10 % porque se contrata
  con el restaurante: **38,50 €**; el club pone **20 € por jugador**, cada uno paga **18,50 €**; es una
  **cena sentados, con mesa presidencial**, no un cóctel. Green fee de 63 €: «creo que sí, lo
  confirmo». Amigo invisible: regalos que **ronden los 20 €**.
- **Precio final de la cena (David, chat, 2026-12-11):** todo en el restaurante del Santander; el menú
  cuesta **40 €**, el club cubre **20 € por jugador** y quien se quede paga **20 €**. Cambiado en el
  calendario el 2026-12-12 (antes 38,50 €). Álvaro lo cambió en golfdirecto el mismo día (40 €, pagas 20 €; green fee 64 €). Solo queda
  allí el paréntesis «(el precio de febrero, pendiente de que lo confirme el campo…)» detrás de los 64 €.
- **Aplicado el mismo día** en golfdirecto (texto con el menú, la cena y el amigo invisible; pregunta
  obligatoria «¿Te quedas a la Cena de Navidad?», campo «Cena Navidad»; cabecera con los colores de la
  app) y en la app: `calendario.json` del T11 con precio 63, hora 11:00, `comida` y `secciones`
  (amigo invisible), que `app.html` pinta en la ficha del torneo. Comprobado a 390 px sin errores de
  consola. Amigo invisible, confirmado por Álvaro: a quien le quitan el regalo elige enseguida otro,
  nuevo o ya abierto, sin recuperar en ese momento el que le acaban de quitar (añadido en la app y en
  golfdirecto). **Falta**: la confirmación del green fee.
- **Publicada el 2026-12-04 hacia las 20:30** (de acuerdo con David, «tal cual»): la Final **sigue
  oculta** en golfdirecto y se difunde por el enlace. Green fee 63 € con el matiz «el precio de
  febrero, pendiente de que lo confirme el campo; si cambia, se actualizará», en golfdirecto y en la
  app. `calendario.json` del T11 ya tiene `urlGolfDirecto`, y la app enseña el botón de inscribirse.
  Foto de inscritos en `datos/golfdirecto/6b12fb960becdadb32a85a2d.json`, con **1 inscrito** (David):
  la API pública no devuelve a Álvaro. **Relanzar el guion** cuando Álvaro se reinscriba y al cerrar
  la inscripción. El guion ahora funciona en Windows sin el paquete `tzdata` (calcula la hora de
  Madrid con la regla europea; probado con los dos cambios de hora de 2026).
- **Vista previa al compartir la app** (WhatsApp): `app.html` lleva título, descripción e imagen
  (`img/og-app.jpg`, 1.200 × 630, la de la Final). Publicada y comprobada en GitHub Pages el
  2026-12-04. **Cambiarla después del 19/12**, que anuncia la Final. El anuncio al grupo enlaza el
  inicio de la app, no la ficha del torneo (decisión de Álvaro: el inicio ya abre con la Final).
- **Vídeo explicativo de la app**: pendiente de que Álvaro elija entre voz sintética (usaría el Azure
  de Nuvirta, que es de la empresa) o sin voz con rótulos, y si enseña toda la app o solo la Final.
- **20:53-20:54: inscripción de Álvaro arreglada.** Se canceló la vieja desde el área de organizador
  (sale «Cancelada (organización)») y Álvaro se reinscribió: cena «Sí, me quedo» y DNI rellenado.
  Con eso la API pública ya devuelve **los dos** inscritos y la foto de la app tiene 2: antes faltaba él,
  y lo único distinto era su inscripción sin las respuestas obligatorias (cuadra, pero no está
  demostrado que sea la causa). **El Excel de inscripciones incluye las canceladas**: para el número del
  campo, contar solo las «Confirmada».
- **Inscritos al 2026-12-04, 20:13**: Álvaro y David (Excel de Inscrip. (online), leído sin copiar datos
  personales). David entra completo: «Sí, me quedo» a la cena y DNI rellenado (va en la columna
  `D - DNI`, no en la fija `DNI`). **Álvaro sale sin respuesta a la cena y sin DNI**: contestó a la
  pregunta cuando se llamaba «Cóctel Navidad», y al renombrarla («Menú Navidad», luego «Cena
  Navidad») golfdirecto la trata como otra pregunta y su respuesta queda en la vieja. **Regla: con
  inscritos, no renombrar una pregunta.** Álvaro tiene que cancelar y volver a inscribirse.
- Al comprobar el formulario con el DNI se abrió el paso de datos de la inscripción con la licencia de
  Alfonso Hidalgo, sin avanzar. Si al inscribirse le saliera «ya está inscrito o en proceso», es por
  eso y se pasa solo en unos minutos. El texto de
  información pone 63 € de green fee y el cóctel subvencionado, todavía sin precio. **Carro y buggy
  quitados del texto** (decisión de Álvaro: no se publica un precio que el campo no ha dado), guardado
  y comprobado el mismo día. La petición estándar de datos al campo queda como mejora para 2027 en
  [`organizacion-2027.md`](organizacion-2027.md).
- **Pendiente para publicarla**: la respuesta de David (green fee, cóctel o menú, subvención). Después
  se ajusta el texto, se pone en «Público» y se añade `urlGolfDirecto` del T11 en `calendario.json`.
  No antes: el enlace en el microsite llevaría a un torneo oculto.

### Datos de la Final (T11, Santander, sábado 19/12)

Decidido por Álvaro el 2026-12-04:

- Salidas **consecutivas desde el tee del 1, a partir de las 11:00, cada 10 minutos, por
  clasificación**. Él dijo «a tiro»; en golfdirecto «a tiro» es que todas las partidas salen a la vez,
  así que se ha entendido como consecutivas. Revisable.
- Ronda 1 (la ficticia, donde se inscriben) **el mismo día 19 a las 11:00**; la hora se puede cambiar
  después. Álvaro: los torneos a dos rondas en el mismo día existen.
- Inscripción **solo en la ronda 1**, con **equipo obligatorio** y una opción obligatoria de
  restauración en lugar de «Comida».
- En la información: después del torneo, la **cena de Navidad del club en el mismo campo**,
  subvencionada por el club; hay que apuntarse a las dos cosas.

Leído en el correo de Álvaro (hilo de David con Santander, «CALENDARIO CUARTILLOS CLUB DE GOLF
(PRUEBA FINAL 2026)», medido el 2026-12-04):

- **Green fee: 63 € en consecutivas y 77 € a tiro**, salida a las 11:00, reservado para 32. Es una
  cotización de **diciembre de 2025**: falta que David confirme que sigue valiendo.
- El 2026-12-04 David ha pedido **menú** al restaurante. Le ofrecen **dos menús a 35 € + IVA** (con
  pan, bebida y café). El menú tiene que ser el mismo para todos; el segundo puede variar, con los
  números exactos. Con restauración contratada el IVA pasa al 10 %: **38,50 € por persona**. El número
  se da unos **10 días antes** (hacia el 9/12).
- **Choca con lo dicho por Álvaro**: él habló de un «Cóctel Navidad» y David está cerrando una cena
  con menú. Sin aclarar, no se configura la opción de la inscripción. Falta también cuánto subvenciona
  el club, si vienen acompañantes y el cierre de la inscripción. Pedido a David por WhatsApp.

---

## Qué se hizo el 2026-12-03 · microsite nuevo para el móvil, en prueba

Álvaro quiere estrenarlo con la Final (Santander, 19/12): **objetivo, anunciarlo el martes 8**. Diseño
acordado sobre una maqueta en claude.ai. Es **`app.html`**, una página nueva junto a `microsite.html`,
que no se toca y queda enlazado desde el pie. Lee los mismos `datos/`.

- Pantallas: inicio (próximo torneo, golpes para la Final, último resultado, general, equipos),
  calendario con el circuito y las **ligas CSC juntas** (filtros y aviso si coinciden el mismo fin
  de semana), torneo jugado (clasificación; al tocar un jugador, **su tarjeta en una ventana**, bruto
  o neto, ficha de cada hoyo con la media del día y «la vuelta a fondo»), torneo sin jugar (datos del
  calendario, golpes de ventaja, inscritos y salidas de golfdirecto si hay foto, el campo en
  nuestros torneos), clasificación (lista en móvil, tabla torneo a torneo en ordenador), jugador,
  estadísticas, ligas CSC (solo consulta) y guía de etiqueta.
- **Fuera para el martes**: reglas locales (faltan las de Cuartillos), área de organizadores y
  economía, e inscripción CSC (todo eso espera al Worker).
- Probado en Chromium a 390 y 1280 px con todas las rutas, 2021 y 2026, el torneo a dos vueltas
  (2026:7) y nombres con tilde: sin errores de consola. **Falta probarlo en móviles de verdad.**
- Foto de golfdirecto: `herramientas/golfdirecto_inscritos.py` (ver `docs/golfdirecto.md`). La
  Final aún no tiene `urlGolfDirecto`; cuando lo tenga, lanzarlo y subir el JSON.
- El hándicap de la ficha del jugador es el último de `handicaps.json` (noviembre de 2025) y la
  ficha enseña su fecha.

---

## Qué se hizo el 2026-11-28 · torneo 10 de Layos (Major) cargado

Cargado con `herramientas/cargar_torneo.py` desde los tres Excel del día. La comprobación previa
reprodujo la general (41 jugadores) y la de equipos publicadas, y el orden del Excel de hándicap
coincide con el criterio RFEG. **Gana Luis Fernandez con 68 netos** (600 puntos); Alfonso Hidalgo
segundo con 70 y Javier Arcos tercero con 73. 18 tarjetas, sin bajas ni no clasificados.

- **Lucas Arcos, invitado** (ya dado de alta como `Inv`): octavo en neto, sin puntos y fuera de
  equipos. Los socios que van detrás cobran el puesto de socio.
- **Thomas Dauterman** figura en el equipo 4 en el Excel y en el 7 en el maestro: manda el maestro
  (Gimbros). **Carlos Maestro** trae otra licencia en el Excel; casado por nombre.
- Gana el día **No Te La Lleves Mamado** (530); en la temporada sigue primero **Me Alivio Golf Club**
  (3.090), con La Orden del Swing Sagrado a 50.
- Décimo torneo: cuentan las **8 mejores** (`nTornPunt` 8, ya en el calendario).

**Con esto quedan fijados los golpes de ventaja para la Final** (Santander, 19/12): José Pablo Guil
+15, Luis Fernandez +13, Miche Lopez y Javier Chiralt +12, Álvaro Aguirre +11, y David Sequera,
Alfonso Hidalgo, Álvaro Nieto y José Antonio Santana +10.

---

## Qué se hizo el 2026-11-22 · torneo 9 de El Encín cargado

Cargado desde los tres Excel del torneo (`Jugadores` del día 22, `HANDICAP` y `SCRATCH`) con el
guion nuevo **`herramientas/cargar_torneo.py`**, que sirve para el T10 y siguientes. Antes de añadir
nada **reproduce la general y la de equipos ya publicadas** con las mismas reglas y para si no cuadran.

**Gana José Antonio Santana con 70 netos**; Javier Chiralt segundo con 71. 23 inscritos y 22 tarjetas:

- **José Pablo Guil, baja**: inscrito y sin tarjeta, sin puntos ni asistencia, como Santana en el T8.
- **Jaime Orlando Larregui, invitado**: tercero en neto. Cargado como Javier Aguirre en el 2026:3
  (`tipoParticipacion: Inv`, puesto de torneo 3, `rankingSocios` 0, 0 puntos), fuera de la general y
  de equipos. Los socios que van detrás cobran el puesto de socio, no el del torneo.
- **Javier Cervera, no clasificado**: jugó 13 hoyos y la tarjeta figura como no entregada
  (`notReturned`). **Decisión de Álvaro del 2026-11-22: no clasificado, con asistencia.** Va en
  `clasificacion_2026.json` con `noClasificado: true`, sin puesto ni puntos, y cuenta 10 de
  asistencia para No Te La Lleves Mamado. **No tiene tarjeta en `tarjetas_2026.json`, a propósito**:
  el microsite ordena el torneo por neto y su 62 de 13 hoyos lo pondría el primero, y el ranking de
  selección CSC también lo leería como su mejor resultado. *(Decidido por Claude; revisable. Si está
  mal, lo que cuesta es que no se ven sus 13 hoyos en la página del torneo.)*

El orden del Excel del club coincide en los 21 con el criterio RFEG. Al ser el **noveno torneo**,
cuentan las **7 mejores** (`nTornPunt` 7, ya puesto en el calendario) y la general sube para todos los
que tenían más de seis.

**Equipos.** Dos equipos tienen un solo resultado válido: No Te La Lleves Mamado (Cervera no
clasifica) y La Amenaza Fantasma (solo Touceda). Se han tratado **como en los torneos 2 y 4**:
`valid: false` y por detrás de los válidos, aunque su +5 sea mejor que el +8 y el +10 de Me Alivio y
Cerdos. En el torneo 6 se hizo al revés (Cerdos con un jugador, primero). *(Decidido por Claude con la
mayoría de precedentes; revisable. Si fuera al revés, No Te La Lleves y La Amenaza quedarían 4ª y 5ª
con 200 y 175 en vez de 150 y 125, y Me Alivio y Cerdos 6ª y 7ª.)* Gimbros y Guardianes empatan a +2
y lo resuelve el hándicap de juego sumado, 33 contra 40.

### Carlos Maestro ha cambiado de licencia

Medido el 2026-11-22 en el buscador público de la RFEG: su licencia hoy es **`CM00188458`**, con
club **Real Federación de Golf de Madrid** (licencia independiente, sin club), hándicap 1,1. La que
usa todo el repo desde 2022, **`4401188458`**, **ya no aparece** en el buscador. Que el cambio venga
de un cambio de club es lo más probable, pero **no se puede medir**: el buscador no guarda histórico
y nuestros datos no tienen el club. El T9 se ha cargado con la nueva; **el maestro (Excel y
`jugadores.json`) y los elegibles de `csc.json` siguen con la vieja**: pendiente nº 7.

### Defecto encontrado: P3, P4 y P5 de las tarjetas de 2026:3 a 2026:8

De 2021 al torneo 2 de 2026, `p3`, `p4` y `p5` son **los golpes sobre el par en los hoyos de par 3, 4
y 5** (suman `difPar`), y así los pinta el microsite, con signo. **Del torneo 3 al 8 de 2026 se
guardó el número de hoyos de cada par** (4, 9 y 5 en Naturávila para todos los jugadores): **302
valores**, todos de esas columnas. El T9 ya va bien. Pendiente nº 8: corregirlos desde `hoyos`.

## Frente nuevo · evolución de forma y hándicap por jugador (2026-10-20, en exploración)

Álvaro quiere ver en el microsite la evolución semanal de cada socio —forma y hándicap— como ayuda
para seleccionar a la CSC. Se está definiendo; **no hay nada construido ni diseño aprobado**. Las
fuentes de la RFEG medidas el 2026-10-20 están en [`fuentes-rfeg.md`](fuentes-rfeg.md): el hándicap
actual de cualquier licencia sale de una API pública de la web nueva, pero **las vueltas de otros
jugadores no tienen hoy fuente pública** (la página antigua de las 20 últimas está rota).

`docs/Untitled-1.txt` y `docs/Untitled-2.txt` son el texto de los dos flujos antiguos de PAD: **sin
subir a propósito** (pesan 6 MB y llevan el usuario de la web).

**Retomado el 2026-12-08 desde la sesión de `golf-dashboard`.** El paso que se había apuntado (que
Álvaro inicie sesión en MIGOLF y mirar cómo se llega a las vueltas de otra licencia) **ya no se hace**:
decidió no usar sus credenciales de la RFEG para leer datos de otros socios ni probar si la API lo
permite. Valen, por este orden: el hándicap semanal del buscador público por licencia, las tarjetas de
nuestra liga, las vueltas de un socio con su consentimiento y el histórico de OneDrive solo en el área
del comité. Se empieza por las dos primeras. Detalle, y diseño propuesto **sin aprobar**, en
[`fuentes-rfeg.md`](fuentes-rfeg.md), «Decisión del 2026-12-08» y «Diseño propuesto».
**Contestado por Álvaro el mismo día:** lo que quiere para elegir es el **nivel de juego en los
torneos**, que el hándicap (8 mejores de 20) no enseña; el hándicap semanal, visible para todos; y
automático, lunes y viernes. **Pero el buscador público da hoy 403 («Request blocked») a una llamada
fuera de la página** (medido el 2026-12-08; la web sí responde): la fuente 1 queda en suspenso y no se
intenta saltar el bloqueo. **Después, Álvaro: nada de la web; se reconstruye el hándicap con nuestros
datos.** Se probó a calcular un índice con nuestras tarjetas y **Álvaro lo descartó: no se calcula nada,
se va almacenando el hándicap oficial**. El almacén es `handicaps.json`, igual que el `hcp` de las
tarjetas en 971 de 974 casos, **parado desde el 2025-11-22**: `cargar_torneo.py` no lo escribe. Ver
[`fuentes-rfeg.md`](fuentes-rfeg.md), «Corrección · no se calcula nada; se almacena».

## Frente abierto · rediseño de la sección CSC (2026-10-26)

**El plan está en [`rediseno-csc.md`](rediseno-csc.md). Leerlo antes de tocar la sección CSC o
`csc.json`.** Decidido con Álvaro: **la convocatoria va arriba**, el alcance es **todo lo que se
pueda traer de nextcaddy** y se hace **ya, sobre la temporada en curso**.

**Lo que bloquea el alcance completo es la red del entorno**, que no deja entrar en
`www.nextcaddy.com` ni en `fedgolfmadrid.com`. Se abre en el menú del entorno → Edit → Network
access. Mientras no esté, se trabaja con nuestro grupo; el modelo está pensado para que ampliar el
alcance sea añadir filas, no cambiar la estructura.

## Qué se hizo el 2026-10-26 · nextcaddy abierto y barrido completo

### Sección CSC rehecha · paso 3 del rediseño

La sección lee ya **`csc2.json`**, con la convocatoria arriba. `buildGroupTable` y el `showCSC` viejo
—376 líneas— se han sustituido por 278, y con ellas se fueron **las ocho copias de
`calcNecesarios`**: el formato ahora sale de contar los partidos del encuentro, no de interpretar una
cadena de texto.

**Cómo queda la página**, de arriba abajo:

1. **CONVOCATORIA**, en grande: rival, fecha, campo, formato, cuántos faltan, los inscritos con su
   plaza por ranking y el botón de apuntarse. Si la temporada ha terminado, lo dice.
2. **Dónde estamos**: una línea con el grupo, la posición, los puntos, los partidos ganados y los ups.
3. **Clasificación**, **Calendario**, **Ranking de selección** y **Elegibles**, los cuatro **plegados**
   con `<details>`, que no necesita JavaScript.

**La puerta de la federación ya funciona.** `altaRFGM` lleva el 2026-02-16 —el plazo del §11 para
mandar la lista— en los 39 de la lista original, y **`null` en Jaime Villanueva, Marcos Ruiz y
Nicolás Sequera**, que se añadieron el 22 de octubre. Medido contra el primer commit de `csc.json`:
son los únicos posteriores. A esos tres el botón les sale **desactivado**, con el motivo escrito.
Cuando se confirme que constan en la RFGM, se les pone la fecha y pueden apuntarse.

**Las inscripciones ya guardadas no se pierden.** Cada encuentro arrastra su `insId` (`FS6`, `FSQF`…),
que es la clave con la que están en jsonbin. Si se hubiera cambiado por el id nuevo, los que ya se
apuntaron al 15 de noviembre habrían desaparecido.

**La portada sigue leyendo `csc.json`**, a propósito: el paso 4 del plan es pasarla también y sólo
entonces borrar el fichero viejo. Mientras tanto conviven, y el convertidor regenera `csc2.json`
desde las actas cuando haga falta.

### Convertidor al modelo nuevo · paso 1 y 2 del rediseño, hechos

`datos/csc2.json` ya existe, generado **desde las actas**, no desde `csc.json`. Las herramientas
están en `herramientas/`: `convertir.py`, `clubes.py` (la tabla de alias) y `clasificacion.py` (la
verificación). `csc.json` **sigue intacto**, como dice el plan: no se borra hasta que la sección esté
rehecha.

**Lo que trae:** 108 encuentros, **454 partidos individuales** con sus jugadores, los **9 grupos de
las dos ligas** y los elegibles con `altaRFGM`.

**Verificado por equivalencia**, que era el paso 2: los puntos de liga, los partidos ganados y los
ups de Cuartillos salen **idénticos** a `csc.json` en las dos ligas, incluidos los **15** de entre
semana y los **13,5** de fin de semana que usó la RFGM para el desempate. Y la suma de los partidos
de cada encuentro cuadra con su marcador en los trece.

**Dos validaciones de propina:**

- **Los grupos salen solos**, de quién juega contra quién: **4 de 4 equipos en entre semana y 5 de 4
  en fin de semana**, que es justo el escenario de 16 y el de 20 del §5. Las composiciones coinciden
  con el PDF federativo.
- **El modelo reproduce una decisión de la federación.** En el grupo de CG Caminos la tabla queda
  empatada a 1,5 con Tres Cantos; su enfrentamiento directo acabó **4-4** y lo desempatan los **ups de
  ese enfrentamiento**, 16 a 12 para Caminos (§7). Por eso Caminos es primero de grupo y por eso nos
  toca a nosotros en cuartos.

**Lo que no sabemos:** el **número federativo de los grupos ajenos**. El nuestro sí (Grupo 3 y Grupo
5, de `csc.json`); los demás van con id propio (`ES-g1`, `FS-g4`…) y `nombre: null`, porque las actas
no lo dicen y **no se inventa**.

**Siguiente paso:** el 3 del plan, rehacer la sección con la convocatoria arriba sobre `csc2.json`.


Álvaro abrió la red del entorno y **nextcaddy resulta ser una fuente muchísimo mejor de lo esperado**.

**Cómo funciona.** Cada «agrupación» (`/agrupacion/N`) es **una jornada entera de una liga**, con los
enfrentamientos de todos los grupos. Las de 2026 son de la **13 a la 26**, alternando entre semana y
fin de semana; la **25** son los cuartos de entre semana y la **26**, los de fin de semana. Y cada
acta (`/{id}/ryder-cup/livescoring`) **trae el resultado entero en un JSON embebido** en
`data-symfony--ux-react--props-value`: equipos, puntos, ups, cada partido con sus jugadores y quién
ganó. **No hay que interpretar capturas nunca más.**

Bajados los **113 partidos** de la temporada: 108 con datos, 454 partidos individuales. Los cinco sin
datos son los **cuatro cuartos de fin de semana**, que no se han jugado, y el **CG Caminos – Grow
Golf** de la jornada 3, que el PDF federativo ya daba sin jugar. Todo extraído a
[`fuentes/nextcaddy-2026.json`](fuentes/nextcaddy-2026.json), que es la materia prima de la
migración.

### El dato del repo queda validado entero

Contrastados **los 13 enfrentamientos de Cuartillos**, puntos y ups, contra el acta federativa:
**cero desajustes**. Incluye los 15 partidos ganados de entre semana y los **13,5 de fin de semana**,
que es la cifra con la que la RFGM desempató a los mejores segundos.

### Rival de cuartos de fin de semana: **CG Caminos**

Lo fija el emparejamiento que publica la propia RFGM en la agrupación 26: «1. C.G. Caminos VS
Cuartillos Golf». Ya está puesto en `csc.json`, donde estaba como `1º del Grupo 1 (cuartos)`.

### Cargada la última fila que faltaba

**Approach y Putt 3 – Putt & Drive 2** (11 ups a 10), jornada 6 de fin de semana. Con eso **el Grupo 5
queda completo**. No cambia nada de la clasificación: los dos acabaron con 0 puntos.

### Lo que esto cambia del plan de rediseño

[`rediseno-csc.md`](rediseno-csc.md) daba por hecho que habría que migrar **dejando huecos** donde no
supiéramos atribuir cada punto a cada jugador —casi todas las jornadas, porque el dato venía de
cargas antiguas sin acta—. **Con esta fuente no hay huecos.** El ES2, que tenía dos puntos sin dueño,
se resuelve solo.

**Pendiente del barrido:** los nombres de equipo cambian de acta a acta —«Golf de Golfos» / «CDE
GOLFDEGOLFOS», «Ingenieros Industriales» / «INGENIEROS INDUSTRIALES DE MADRID»— y la normalización
automática no los une todos. Para nuestros dos grupos no afecta; para los ajenos hace falta una tabla
de alias a mano.

## Lo primero al volver

**La temporada CSC 2026 ha terminado para Cuartillos: eliminado en cuartos en las dos ligas.**

| Liga | Cómo entró | Cuartos | Resultado |
|---|---|---|---|
| Entre semana | 2º del Grupo 3, 2 puntos | martes 20/10, El Encín | **perdido 1,5-2,5 vs Goldfers** (3-7 ups) |
| Fin de semana | tercer mejor segundo, 2 puntos | domingo 15/11, Los Ángeles de San Rafael | **perdido 1,5-2,5 vs CG Caminos** (3-8 ups) |

**2026-11-16 · cuarto de fin de semana cargado desde el acta de nextcaddy** (competición 74743,
agrupación 26), con los otros tres cuartos de esa liga. Individuales: Guil pierde 7&6 y Angel
Santana 1UP; fourball: Angel Hernandez y Santi Diaz ganan 3&2, Jose Antonio Santana y Miche Lopez
empatan. Suma 1,5-2,5 y 3-8 ups, que cuadra con el marcador del acta. **Ojo:** el acta marcaba los dos
fourball como `finalized: false` aunque ya tenían resultado; si la RFGM corrigiera algo, se vuelve a
bajar con `herramientas/bajar_actas.py 26 FS cuartos 74743 74746 74747 74748` y se regenera
`csc2.json` con `convertir.py`.

**Con eso desaparece la convocatoria de fin de semana** de la portada y de la sección CSC, que pasa a
decir «temporada terminada». Simulado con `node` sobre los dos ficheros; no mirado en el navegador. Las
inscripciones guardadas en jsonbin bajo `FSQF` siguen ahí, pero ya no se enseñan.

`herramientas/bajar_actas.py` es nuevo: el guion del barrido del 2026-10-26 no quedó en el repo, y la
URL de las actas tampoco estaba apuntada. Es `https://www.nextcaddy.com/<id>/ryder-cup/livescoring`, y
los ids de una jornada salen de `https://www.nextcaddy.com/agrupacion/<n>`.

**Y el T9 del circuito interno se ha movido dos veces**: del domingo 18 de octubre al sábado 31, y de
ahí al **domingo 22 de noviembre en El Encin**, ya con enlace de inscripción nuevo. Entre el T9 y el
T10 de Layos quedan seis días.

**2026-11-16 · el T10 de Layos (sábado 28/11) ya tiene inscripción en golfdirecto**, y la portada
enseña los dos torneos. Antes solo juntaba dos tarjetas si eran del mismo fin de semana (≤2 días);
ahora **el siguiente también sale si ya tiene `urlGolfDirecto`**, con la etiqueta «Y después — en N
días». Comprobado con `node --check` y simulando la selección sobre `calendario.json`: sale T9 + T10.
No mirado en el navegador. Cuando se publique la del T11 (Santander, 19/12) saldrá igual en cuanto el
T10 sea el próximo.

**Precio y hora salen del micrositio de golfdirecto** (`herramientas/info_golfdirecto.py`, que lee la
API pública `/api/v2/public/game/<id>/active`). Medido el 2026-11-16 y pasado a `calendario.json`:
T9 El Encín, salidas sucesivas desde las 11:30, 57 €, **sin opción de comida** (en golfdirecto el
precio con comida estaba en blanco; Álvaro confirma que no hay comida); T10 Layos, a tiro a las 9:00, 48 € sin comida y 70 € con cocido. Los dos dicen «computan 7/9»
y «8/10», que cuadra con `nTornPunt`. **La API no publica fecha de cierre de inscripción.** La
portada, «Próximos eventos» y el calendario enseñan ahora la hora; la tarjeta de portada, también las
observaciones.

**Datos sin cargar, los dos inocuos:** Approach y Putt – Putt & Drive de la jornada 6 de fin de
semana (los dos acabaron con 0 puntos y ninguno podía pasar de 1), y los otros tres cuartos de final
de cada liga, que no son nuestros.

## Qué se hizo el 2026-09-12

### Torneo 8 · La Faisanera · Major · par 71

Cargado entero desde los tres Excel del torneo (`Jugadores`, `HANDICAP` y `SCRATCH`). 21 inscritos y
20 con tarjeta: **José Antonio Santana fue baja de última hora** y **Gimbros no presentó a nadie**.

**Gana Miche López con 69 netos.** Marcos Ruiz empata a 69 y es segundo: el desempate lo resuelve el
hándicap de juego, 18 contra 25.

- El **par del campo es 71**, no los 72 que decía el calendario. Lo confirman los Excel (el par sale
  idéntico para los 20 jugadores) y las cinco ediciones anteriores de La Faisanera. Corregido.
- **Las posiciones del Excel coinciden con el criterio RFEG en los 20 jugadores.** Hubo siete empates
  y los siete se resolvieron por hándicap de juego, sin llegar al match of cards.
- Al ser el **sexto torneo puntuable**, la general pasa a contar las **6 mejores** de cada jugador y
  se recalculó entera. Miche López sube del 10º al 2º con los 600 puntos del Major.
- Alta de **Nacho González** en la general: era su primer torneo de 2026.

### Marcos y Nicolás, a Cerdos Arqueros · cerrado el pendiente nº 1

Álvaro confirmó el equipo de los dos. Con ellos, Cerdos Arqueros pasa de **+27 a +17** en el torneo 7,
aunque mantiene el cuarto puesto y sus 200 puntos. En el torneo 8 son 5 jugadores y quedan terceros.

Sus puntos individuales del torneo 7 (90 y 55) **no se han tocado**: estaban bien desde el día 10.

### Puntos de asistencia unificados a 10 por jugador

Había **tres fórmulas distintas** conviviendo en 2026, y ninguna era la de 2025 ni la de la hoja
`Puntos Equipos` del Excel. Por decisión de Álvaro, el criterio es fijo —10 por jugador presentado, sin
excepción por tipo de torneo— y se ha unificado toda la temporada. Afectó a **45 filas** y cambió la
clasificación de equipos. El detalle está en
[`clasificacion-por-equipos.md`](clasificacion-por-equipos.md).

### `jugadores.json` regenerado para 2026

Tenía datos hasta 2025 y **ninguna fila de 2026**. Añadidas las **58 filas** de la temporada desde el
Excel: 43 socios, 11 invitados y 4 que no participan, con su equipo, su mote y su liga CSC. Las 324
filas anteriores quedan intactas.

La liga CSC no sale del Excel, que sólo llega a 2025: sale de los elegibles de `datos/csc.json`, 13
de entre semana (`LABOR`) y 26 de fin de semana (`FINDE`), sin ningún jugador en las dos listas.

**Ojo con una idea equivocada que arrastraba este documento**: el microsite **no lee
`jugadores.json`**. No aparece en ninguna de sus llamadas de carga, ni usa `mote`, `icono` ni
`nombreEquipo`. Los ficheros que sí lee son `calendario.json`, `csc.json`, `estadisticas.json`,
`tarjetas_<año>.json`, `clasificacion_<año>.json`, `clas_matrix_<año>.json` y
`equipos_clasificacion_<año>.json`. Así que tener el maestro al día es lo correcto y sirve para
cualquier regeneración, pero **no cambia nada de lo que se ve en la web**.

### Documentación

Dos documentos nuevos, con las reglas que estaban en el código y en el dato pero no escritas:

- [`desempates.md`](desempates.md) — el criterio **RFEG (Libro Verde)**: neto, hándicap de juego, y
  match of cards sobre los últimos **9, 12, 15, 16 y 17** hoyos. Con la resolución oficial del torneo
  6 en `fuentes/` como fuente.
- [`clasificacion-por-equipos.md`](clasificacion-por-equipos.md) — cómo se puntúa un equipo, los
  puntos de asistencia y el desempate entre equipos.

**El criterio de desempate se había supuesto mal dos veces** (últimos 9-6-3, y luego 3-6-9). Los
tramos del reglamento crecen, y los de 6 y 3 hoyos no existen. Por esa suposición, el torneo 6 de
Layos llegó a figurar como el error más grave del repositorio cuando el dato era correcto. Está
contado en `desempates.md` para que no se repita.

## Qué se hizo el 2026-09-19

### El ranking de selección CSC contaba dos veces los torneos a doble vuelta

El microsite muestra un «Ranking de selección — 2 mejores de últimos 3 torneos liga» por modalidad,
que es criterio del club para elegir a quién llevar, no norma de la RFGM. Tomaba **tarjetas** en vez
de torneos, así que el torneo 7 —a doble vuelta— contaba como dos, y la tabla, que tiene una columna
por torneo, pintaba sólo una de las dos rondas: **el total no cuadraba con lo que se leía**.

Lo destapó **José Antonio Santana**, que mostraba `+12 | +0 | —` con un total de `+4`. Parecía que el
torneo 8, que no jugó, valía 0. No era eso: el `+4` era su segunda ronda del torneo 7, en Aguilón,
que entraba en la cuenta pero no se veía. **Los torneos no jugados no computan, se excluyen.**

Corregido: **un torneo, un resultado**, y en los de doble vuelta la **media de las rondas**, por
decisión de Álvaro. Detalle en [`reglamento-csc-2026.md`](reglamento-csc-2026.md) §15. Cambia el
orden de las dos listas: en fin de semana Luis Fernández pasa a primero y Alvaro Nieto a segundo.

Sólo toca `microsite.html`; no cambia ningún dato.

## Qué se hizo el 2026-09-20

### Beatriz Álvarez y Lucas Arcos, de alta como invitados

Jugaron el torneo 7 y no estaban en el maestro. Añadidos a la hoja `Jugadores` (tabla `dJugador`,
filas 60 y 61) con `Inv` en 2026 y `No` en las temporadas anteriores, y regeneradas las filas de 2026
de `jugadores.json`, que pasa de 58 a 60. **No entran en `Jugadores por EquipoAño`**: esa hoja lleva
sólo socios con equipo.

De ellos **sólo consta nombre y licencia**, sacados de sus tarjetas del torneo 7: Beatriz
`CM00065996` y Lucas `CMA8069482`. **Móvil, email e icono se han dejado vacíos a propósito**, y el
nombre completo repite el corto porque no hay otro dato. Los motes quedaron «Bea» y «Lucas».
Completarlo cuando se sepa.

Con esto **el maestro conoce ya a todos los que tienen tarjeta en 2026**.

## Qué se hizo el 2026-09-23

### Abierta la inscripción del 4 de octubre, con el 27 ya convocado

El microsite sólo permitía **una inscripción abierta por modalidad**, la del primer partido sin
resultado. Con el 27 de septiembre ya convocado pero sin jugar, no había forma de abrir la del 4 de
octubre sin inventarle un resultado al 27.

Un partido de `csc.json` admite ahora **`"inscripcionCerrada": true`**: deja de ser el abierto, pero
se sigue viendo en una tarjeta de sólo lectura con sus convocados y sus parejas, y en el calendario
figura como **CONVOCADO**. Cuando llegue el resultado del 27, esa tarjeta desaparece sola.

Marcado así el **FS5** (27/09, Cabanillas, Putt & Drive), con lo que **FS6** (04/10, La Faisanera,
Foro 2000) pasa a ser el abierto. Entre semana no cambia nada: sigue abierto el ES6 del 1 de octubre.

**La portada también.** Es donde se pulsa para apuntarse, así que en «Próximos eventos» salen las
dos: el 27 con la etiqueta CONVOCATORIA CERRADA y sus convocados, y el 4 con el botón de apuntarse.
Las dos vistas comparten ahora la función `cscPendientes()`; antes la portada tenía su propio bucle,
que no miraba ni los resultados metidos desde el panel ni la marca de cerrada.

Cómo repetirlo cada jornada, y los plazos federativos, en
[`reglamento-csc-2026.md`](reglamento-csc-2026.md) §16.

## Qué se hizo el 2026-10-22

### Alta de tres elegibles en fin de semana

**Jaime Villanueva, Marcos Ruiz y Nicolás Sequera**, con su licencia de `jugadores.json`. Jaime ya
había jugado el FS4 del 13 de junio sin estar en la lista; Marcos y Nicolás son los socios que se
incorporaron esta temporada. El criterio, de Álvaro: **el que no esté en entre semana va a fin de
semana**.

La lista pasa de **26 a 29 de los 30** que permite el §3, así que **queda un solo hueco**. También se
ha puesto `ligaCSC` a `FINDE` en sus filas de 2026 de `jugadores.json`, que es el reflejo de estas
listas. Comprobado que ninguno de los tres estaba en la lista de entre semana: el §3 prohíbe estar en
las dos.

**Queda pendiente lo que de verdad les habilita**, que es constar en la lista de la RFGM. Ver el
pendiente nº 6.


### Por qué el microsite no se actualizaba aunque se subiera `CV`

**El busca-caché vivía dentro del fichero que se cachea.** `CV` es una variable de `microsite.html`,
y `load()` la pega a cada JSON. Si el navegador sirve su copia guardada del HTML, usa el **`CV`
viejo**, pide el JSON con esa misma URL y se la da también de su caché. Resultado: subir `CV`,
publicar, y que el usuario siga viendo lo de antes. Es exactamente lo que pasó con el cuarto de final
de entre semana.

**Arreglado con `fetch(..., {cache:'no-cache'})`** en `load()`. Eso obliga al navegador a
**revalidar** contra el servidor en vez de servir a ciegas: si el fichero no ha cambiado, GitHub
Pages responde un 304 vacío y no cuesta nada; si ha cambiado, llega el nuevo. Los JSON que carga la
página son pequeños —`resultados.json`, que pesa 4,5 MB, **no lo pide nadie**— así que el coste es
despreciable.

**Lo que esto no arregla:** el propio `microsite.html`. Un cambio de código o de maquetado sigue
necesitando que el navegador se baje el HTML otra vez. Pero los cambios de **dato**, que son casi
todos, ya no dependen de eso.


### Cargado el cuarto de final de entre semana · eliminados

**Goldfers 2,5 – Cuartillos 1,5**, en El Encín, 7 ups a 3. El acta reparte el cuarto de final en dos
rondas, y así está grabado el `detalle`:

| Ronda | | Resultado |
|---|---|---|
| 1 · individuales | Álvaro Aguirre | **G 3&2** |
| 1 · individuales | Eduardo Buendía | P 5&4 |
| 2 · fourball | Montoya + Chiralt | **A/S** |
| 2 · fourball | Nacho González + Sequera | P 2UP |

Individuales 1-1, fourball 0,5-1,5. **La suma cuadra con la cabecera** en puntos y en ups, que es la
comprobación de siempre.

**Y con eso se fija el rival que estaba sin nombre:** el 1º del Grupo 2 de entre semana es
**Goldfers**, que ganó su vuelta a CG Colmenar Viejo el 1 de octubre.

**Dos cosas de los nombres**, las dos cruzadas contra `nombreCompleto` de `jugadores.json` antes de
cargar nada:

- **Ignacio González Salvador es Nacho González**, el mismo que no se presentó al ES6. Aquí sí
  jugó.
- **Eduardo Buendía no casaba** porque el maestro tenía su `nombreCompleto` con una errata:
  **«Eduado Buendía Pan»**, sin la erre. Se identificó por los apellidos y el mismo día se corrigió
  **en el Excel y en `jugadores.json`**, que son las 7 filas del jugador, una por temporada.

  La errata era una **cadena compartida suelta** de `xl/sharedStrings.xml` y salía una sola vez, así
  que se reescribió el zip entrada por entrada cambiando solo ese `<si>`: ni se añade ni se quita
  ninguna entrada, los índices no se mueven y **de las 144 entradas del libro cambia una**, lo que se
  comprueba en el propio script. **Nunca abrir este libro con openpyxl**: tiene tablas dinámicas,
  modelo de datos y Power Query, y guardarlo con openpyxl se los carga.

**En el microsite**, entre semana se queda sin inscripción abierta —la temporada ha terminado— y el
calendario pinta el cuarto como PERDIDO. De paso desaparece el «¡HOY!» que la portada enseñaba desde
el día 20, que era el partido sin resultado.

## Qué se hizo el 2026-10-18

### El T9 de Naturávila queda aplazado, sin fecha

Primero se movió del domingo 18 al sábado 31, y el 18 se cayó también el 31. **No está cancelado:
está pendiente de recolocar.** En `calendario.json` lleva ahora `"aplazado": true`, la observación
«Aplazado · fecha por determinar» y **sin `urlGolfDirecto`**, porque sin fecha no tiene sentido que
nadie se inscriba.

**La fecha del 31 se ha dejado puesta a propósito**, solo para que el torneo no se descoloque en el
calendario: el microsite ordena por fecha y `parseDate(null)` devuelve el día de hoy, que sería peor.
Lo que manda es el flag.

**Esto sí tocó el HTML**, porque no había forma de representar un torneo aplazado:

- La portada y el calendario **ya no lo toman como «próximo»**. Ahora el próximo evento es el cuarto
  de final del CSC del 20 de octubre, y después el T10 de Layos.
- El calendario le pinta una etiqueta **APLAZADO** en vez de «Pendiente».

### El T10 pasa a ser el 7º puntuable

**Decisión de Álvaro.** Si el T10 de Layos se juega antes que el T9, será el noveno torneo de la
temporada, y tras nueve cuentan las **7 mejores**. Así que el T10 pasa de `nTornPunt` 8 a **7**; el
T11 se queda en 8.

**Si el T9 se recoloca, hay que volver aquí.** La serie de `nTornPunt` está calculada suponiendo que
el T10 se juega antes; si al final el T9 cae en medio, los números de los tres últimos torneos hay
que revisarlos. **No deducirlos del dato**: preguntar.

## Qué se hizo el 2026-10-12

### El 5&4 de Nacho González en el ES6 era una incomparecencia

Estaba convocado, llegó tarde y el partido se dio por perdido. El reglamento salda la ausencia de un
jugador justo con un **5&4** (§6), que es exactamente lo que figuraba en el acta, así que **el dato
parecía un partido jugado y perdido**. Marcado en `csc.json` con
`"incomparecencias": ["Nacho Gonzalez"]` en el ES6.

**El marcador y los ups no cambian** —el 4-2 y el 8-5 son los mismos—; lo que cambia es la lectura
por jugador: esa derrota no es suya en el campo.

**Y hay una consecuencia para más adelante.** Para jugar la **Final** hace falta *haber disputado* al
menos una prueba de la temporada (§3 y §9). Un walkover no es haber disputado nada, así que si el ES6
es su única aparición del año —y lo es, en todo el CSC del repo— **para la Final podría no valerle**.
Para cuartos y semifinales da igual: ahí no hay requisito de participación. Conviene saberlo antes y
no el día de la convocatoria.

### El Fresnillo y Naturávila son el mismo campo

Lo confirmó Álvaro. `csc.json` lo llama **El Fresnillo**, que es como viene en las actas de la RFGM;
`calendario.json` y `campos.json` lo llaman **Naturávila**, que es como lo llamamos nosotros. Por eso
buscar «Naturávila» en el CSC no daba nada.

No se ha unificado: cada fichero usa el nombre de su fuente y cambiarlo tocaría seis temporadas de
tarjetas. Pero **hay que tenerlo en cuenta para cualquier cruce entre el circuito interno y el CSC**,
y para el importador de 2027. De paso, `campos.json` escribe **`Naturavila` sin tilde** solo en las
barras Azules, y `Naturávila` con tilde en las otras tres.

## Qué se hizo el 2026-10-06

### Cargado el FS6 y cerrada la fase de grupos de fin de semana

**Foro 2000 4 – Cuartillos 1**, en La Faisanera, 12 ups a 5. Gana sólo **Francisco Álvarez, 5&3**;
se pierden los otros cuatro (3&2, 1UP, 6&5 y 2UP). Con la ida ganada 2-1, el enfrentamiento cae
**5-3** y Foro 2000 se lleva el grupo con 3 puntos.

**Cuartillos entra igualmente en cuartos, como tercer mejor segundo.** La RFGM lo resolvió por correo
el mismo día: tres segundos empatados a 2 puntos y desempate por **partidos ganados en los tres
enfrentamientos**, que es el primer criterio de la normativa. **AEPJG 16 · Cuartillos 13,5 · Colmenar
Viejo 13.**

**Los 13,5 de la federación cuadran al decimal con `datos/csc.json`.** No es un detalle: valida las
seis jornadas del grupo, las tres correcciones de §13.2 del reglamento y la forma de contar los
medios puntos. Es el mejor contraste que ha tenido el dato de fin de semana.

**El acta trae los nombres completos y el repo usa los motes.** En el acta figura **Vicente López
Calderón**, que no está en la lista de elegibles y se cargó así, en crudo, en lugar de adivinar. Lo
confirmó Álvaro el 2026-10-06: **es Miche**, y de hecho lo decía ya `jugadores.json`, donde
`Miche Lopez` lleva `nombreCompleto: "Vicente Lopez Calderón"` y licencia `CMA8937096`. Corregido a
**Miche Lopez**, que es como se le nombra en todo el repo.

**La regla que sale de aquí:** las actas federativas vienen con el nombre legal completo y el repo
usa el nombre corto. Antes de dar por bueno que alguien no está en elegibles, **cruzar el nombre del
acta contra `nombreCompleto` de `jugadores.json`**. Hecho con los cinco del FS6, y los cinco cuadran:

| En el acta | En el repo |
|---|---|
| Jose Pablo Guil Salvador | José Pablo Guil |
| Francisco Alvarez Oliva | Francisco Alvarez |
| **Vicente Lopez Calderón** | **Miche Lopez** |
| Jorge Alberto Martinez Sanchez | Jorge Alberto Martínez Sánchez |
| Francisco Javier Gonzalez Salvador | Javier Gonzalez Salvador |

### Abierta la inscripción de los cuartos de fin de semana

**Domingo 15 de noviembre, Los Ángeles de San Rafael**, contra el 1º del Grupo 1. Añadido como
`FSQF` con las mismas tres particularidades que el `ESQF` del 20 de octubre —formato mixto de 6,
campo neutral e id fuera de la serie—, que ya estaban soportadas, así que esta vez **no hubo que
tocar el HTML**. Comprobado ejecutando el microsite.

### Corregido un motivo mal dado sobre los PDF federativos

Durante la fase se dijo aquí y en el reglamento que la carrera de los mejores segundos «no se puede
calcular porque `datos/csc.json` sólo guarda el Grupo 5». **El motivo estaba mal**: los dos PDF de
`docs/fuentes/` traen **todos los grupos** —los 4 de entre semana y los 5 de fin de semana—, y así
lo decía ya el §13.1 del propio reglamento. Lo que sí era cierto es que esos PDF son del 11 de
septiembre y les faltaban las dos últimas jornadas. **Antes de decir que un dato no está, mirar en
`fuentes/`.**

De ahí salió, por ejemplo, la composición del **Grupo 2 de entre semana**: Golf Sierra Norte,
Sultanes del Swing, Goldfers y CG Colmenar Viejo, con el primer puesto decidiéndose entre **Goldfers
y Colmenar Viejo** el 1 de octubre en El Fresnillo.

## Qué se hizo el 2026-10-04

### Abierta la inscripción de los cuartos de entre semana

**Martes 20 de octubre, El Encín.** Añadido a `datos/csc.json` como `ESQF`, detrás de las seis
jornadas de liga, que ya tienen todas resultado: con eso pasa a ser la inscripción abierta de entre
semana, tanto en la sección CSC como en la portada, con su botón **Apuntarme**.

Tres cosas de este partido no son como las de liga, y están explicadas en
[`reglamento-csc-2026.md`](reglamento-csc-2026.md) §16:

- **`"formato": "2 fourball + 2 individuales"`**, que el microsite lee como **6 necesarios** y como
  2 fourballs y 2 individuales en el modal de asignación.
- **`"local": null`**, porque el campo lo pone la federación. Para esto sí hubo que tocar el HTML:
  el calendario solo sabía pintar LOCAL o VISITA, y un `false` habría dicho VISITA, que es falso.
  Ahora pinta **NEUTRAL** cuando `local` viene a `null`.
- **`"id": "ESQF"`**, fuera de la serie ES1..ES6. Nada interpreta el número del id.

**El rival va como `1º del Grupo 2 (cuartos)`** hasta que se sepa el equipo, que es lo que dice el
cuadro match de la circular. Esa cadena sale tal cual en el calendario, en la portada y en el título
de la tarjeta de inscripción.

**Comprobado ejecutando el microsite**, no leyendo el código: `cscPendientes` da `ESQF` como abierto,
`calcNecesarios` da 6, el calendario pinta la fila con NEUTRAL y la portada saca el botón Apuntarme.
Y la página de fin de semana sigue igual, con el FS6 de hoy como próximo.

**Corregida de paso una fila de §16:** el plazo federativo del 1 de octubre estaba calculado con la
regla de los miércoles por ser «entre semana», pero el partido era **jueves** y el plazo lo fija el
día de la semana, no la liga. Las seis jornadas de entre semana de 2026 se jugaron en jueves.

## Qué se hizo el 2026-10-01

### Cargado el ES6 y Cuartillos se mete en cuartos

**Cuartillos 4 – Club El Estudiante 2**, en El Fresnillo, 8 ups a favor y 5 en contra. Ganan Aguirre
(3&2), Buendía (2&1) y Chiralt (3&2); empatan Carlos Maestro y Montoya; pierde Nacho González (5&4).
Con la ida perdida 1-2, el enfrentamiento cae **5-4** y suma el segundo punto de liga.

El dato salió de tres capturas del acta de nextcaddy. **La suma de los seis individuales cuadra con
la cabecera oficial del acta**, 4-2 y 8-5 ups, que es lo que da confianza en la lectura.

Detalle de la clasificación y por qué ya no depende de nadie, en
[`reglamento-csc-2026.md`](reglamento-csc-2026.md) §14.2.

**Encontrado de paso:** el campo `local` de `partidos` se contradice con `partidos_grupo` en **ES1 y
ES5**, que quedan sin tocar. Las filas de grupo son coherentes entre sí —cada pareja juega una vez de
local y otra de visitante— así que el que está mal es el `local` del partido. Sólo afecta a la
etiqueta LOCAL/VISITA del calendario. El del ES6 sí se corrigió al cargarlo.

### Cargado el FS5, que llevaba cuatro días sin acta

**Cuartillos 4 – Putt & Drive 1**, en Cabanillas el 27 de septiembre, **12 ups a favor y ninguno en
contra**. Ganan Ángel Santana (2&1), Francisco Hidalgo (5&4) y Miche López (5&3), y empatan Ángel
Hernández y Santi Díaz: no se perdió ningún partido.

Con la ida ganada 2-1, el enfrentamiento cae **6-2** y suma el segundo punto de liga. Misma
comprobación que en el ES6: **la suma de los cinco individuales cuadra con la cabecera del acta**,
4-1 y 12-0 ups.

Al tener ya resultado, el partido pasa a histórico y se le quitó la marca `inscripcionCerrada`, que
a partir de ahí no pinta nada.

### Cargado también el otro partido de la jornada 5 de fin de semana

**Foro 2000 3,5 – Approach y Putt 1,5**, 10 ups a 1, del acta de nextcaddy «9. FORO 2000 VS APPROACH
Y PUTT». Foro gana tres individuales (4&3, 2&1, 4&3), empata uno y pierde el primero por 1UP. Misma
comprobación de siempre: **3 + 0,5 contra 1 + 0,5 y los ups 4+2+4 contra 1 cuadran con la cabecera**.

No es un partido nuestro, pero **cambia la foto del grupo**: con la ida ya ganada 2-1, Foro cierra el
enfrentamiento en 5,5-2,5 y **sube a 2 puntos, los mismos que Cuartillos**. El domingo deja de ser
«ganar para no depender de nadie» y pasa a ser una final por la primera plaza.

**Encontrado de paso, sin tocar:** la fila de la jornada 5 tiene a **Approach y Putt como local, igual
que la de la jornada 2**, así que ese enfrentamiento figura con el mismo local en la ida y en la
vuelta. Sólo afecta a la etiqueta del calendario: los puntos y los ups se han escrito con el equipo
correcto.

> **Rectificado el 2026-10-22.** Aquí se escribió que el título del acta («FORO 2000 VS APPROACH Y
> PUTT») demostraba que la fila de la jornada 5 era la del revés. **No lo demuestra:** el acta del ES6
> se titula «6. CUARTILLOS VS CLUB EL ESTUDIANTE» y en esa jornada el local era Club El Estudiante.
> El orden de los nombres en el título no dice quién es local. Ver el pendiente nº 5.

### Cargado Grow Golf – Foro 2000 y el Grupo 3 queda cerrado

**Foro 2000 5 – Grow Golf 1**, 19 ups a 5, del acta «5. GROW GOLF VS FORO 2000» del 1 de octubre.
Con la ida ganada 2-1, Foro cierra el enfrentamiento en 7-2 y llega a **3 puntos**.

**Clasificación final del Grupo 3 de entre semana:** Foro 2000 3, **Cuartillos 2**, Club El Estudiante
1, Grow Golf 0. Pasan los dos primeros, así que **Cuartillos va a cuartos como segundo**. Ups de la
liga: 51 a favor y 35 en contra.

**El detalle llegó en dos veces, y eso dejó una pequeña lección.** La primera captura cortaba antes
del sexto individual, así que la fila se cargó con el marcador —seguro, porque lo cierra la cabecera:
Foro con 5 puntos frente a los 4 vistos y 19 ups frente a los 14— pero **sin desglose**, en vez de
rellenar el hueco con un 5&4 o un 5&3 a ojo. Con la captura desplazada apareció: **Mayte Castro Celma
5&3** por Foro 2000, que son exactamente los 5 ups que faltaban. Los seis, en orden del acta: 1UP,
2UP, 6&5 y 5&4 de Foro, **5&4 de Jorge Chamochin** por Grow Golf, y 5&3 de Foro.

La deducción habría acertado el resultado, pero no el margen, y ese es justo el tipo de dato que
luego se cita como si fuera del acta. **Lo que no se ve no se inventa, aunque se pueda adivinar.**

## Estado actual, frente por frente

### Circuito interno · general

**Al 2026-11-22.** Cuentan las 7 mejores de 9 torneos jugados. Quedan el 10 (Layos, Major, 28/11) y
la Final (Santander, 19/12).

| | Jugador | Total |
|---|---|---|
| 1 | José Pablo Guil | 1404 |
| 2 | Miche Lopez | 1177 |
| 3 | Javier Chiralt | 1081 |
| 4 | Alvaro Aguirre | 1001 |
| 5 | Alvaro Nieto | 953 |
| 6 | Jose Antonio Santana | 953 |

### Circuito interno · equipos

| | Equipo | Total |
|---|---|---|
| 1 | La Orden del Swing Sagrado | 2835 |
| 2 | Me Alivio Golf Club | 2770 |
| 3 | Los Guardianes del Datáfono | 2465 |
| 4 | Cerdos Arqueros | 2335 |
| 5 | No Te La Lleves Mamado | 2060 |
| 6 | La Amenaza Fantasma | 1985 |
| 7 | Gimbros | 1875 |

### Circuito interno · plantillas de 2026

**Marcos Ruiz y Nicolas Sequera ya están en el Excel**, dados de alta el 2026-09-12 en las dos hojas:
`Jugadores` (tabla `dJugador`, filas 58 y 59, con `Si` en 2026 y `No` en las temporadas anteriores) y
`Jugadores por EquipoAño` (tabla `dJugadorEquipo`, filas 115 y 116, en Cerdos Arqueros). Ya no hay
riesgo de que una regeneración se lleve su alta por delante.

Dos cosas de esas altas que conviene repasar: **el mote de Nicolás quedó como «Nico»** y **Marcos se
quedó sin email**, porque el que traía el Excel del torneo era el de David Sequera.

Plantillas actuales (fichados, no jugadores de un torneo):

| Equipo | Fichados |
|---|---|
| Gimbros | 7 |
| No Te La Lleves Mamado | 6 |
| **Cerdos Arqueros** | **7** |
| La Orden del Swing Sagrado | 5 |
| Los Guardianes del Datáfono | 5 |
| Me Alivio Golf Club | 5 |
| La Amenaza Fantasma | 5 |

Más tres socios sin equipo: Franck Benouniche, Jaime de la Cal y Juan Sanz. **Juan Sanz sale en gris
con la etiqueta «sin equipo» y eso es correcto**, decisión de Álvaro del 2026-09-11: «Juan Sanz viene
así». No es un fallo pendiente.

### CSC · entre semana · Grupo 3

**Liga terminada.** Foro 2000 3 puntos, **Cuartillos 2**, Club El Estudiante 1, Grow Golf 0. En el
escenario de 16 equipos pasan los dos primeros de cada grupo, así que **Cuartillos está en cuartos
como segundo de grupo**. Ups de Cuartillos en la liga: **51 a favor, 35 en contra**; los de Foro,
76-28.

**Eliminados en cuartos.** El 20 de octubre, en El Encín, **Goldfers 2,5 – Cuartillos 1,5** (7 ups a
3). Individuales 1-1 —Aguirre gana 3&2, Buendía pierde 5&4— y fourball 0,5-1,5 —Montoya y Chiralt
empatan, Nacho González y Sequera pierden 2UP—. **La temporada de entre semana termina aquí.**

### CSC · fin de semana · Grupo 5

**Liga terminada.** Foro 2000 3 puntos, **Cuartillos 2**, Approach y Putt 0, Putt & Drive 0. Se
perdió 1-4 la vuelta del 2026-10-04 en La Faisanera y el enfrentamiento con Foro cayó 5-3. Ups de
Cuartillos en la liga: **37 a favor, 25 en contra**; partidos ganados, **13,5**.

**Clasificado como tercer mejor segundo**, por resolución de la RFGM: tres segundos empatados a 2
puntos y desempate por partidos ganados —AEPJG 16, Cuartillos 13,5, Colmenar Viejo 13—. **Cuartos
contra el 1º del Grupo 1, el domingo 15 de noviembre en Los Ángeles de San Rafael.**

**Los 13,5 de la federación cuadran exactamente con lo que tiene el repo.** Es la mejor validación
que ha tenido el dato de fin de semana.

## Pendiente

### 1. Javier Dodero figura como socio en el torneo 2, y es invitado

**El maestro lo confirma**: `dJugador` lo tiene como `Inv` en 2026. Pero el dato publicado dice otra
cosa, y encima dice dos cosas distintas entre sí:

| | |
|---|---|
| `tarjetas_2026.json` | `invitado: false`, `rk: 19`, **`pts: 47`** |
| `clasificacion_2026.json` | `tipoParticipacion: "Si"`, `rankingSocios: 19`, **`puntos: 0`** |

Es la **única incoherencia entre tarjetas y clasificación de las seis temporadas**. Y al ocupar un
puesto de socio, los tres que van por debajo cobraron los puntos de un puesto peor del que les tocaba:
Enrique Gonzalez R 45 en vez de 47, Joaquín Sánchez 44 en vez de 45 y Alvaro Nieto 43 en vez de 44.
A los tres les computa el torneo 2, así que son +2, +1 y +1 en la general.

La forma correcta si se decide dejarlo en la clasificación es la que ya usa Javier Aguirre en el
torneo 3: `tipoParticipacion: "Inv"`, `rankingSocios: 0`, `puntos: 0`.

**Pendiente de decisión**: cambia puntos ya publicados de tres socios.

### 2. Criterio de selección CSC · revisado y aplazado a 2027

Se le dio una vuelta el 2026-09-20 y **se decidió dejarlo como está esta temporada**. Las dos ideas
que se valoraron, con lo que salió al medirlas, y lo de fondo —separar forma de implicación— están en
[`reglamento-csc-2026.md`](reglamento-csc-2026.md) §15. **No volver a discutirlo desde cero: leer eso
primero.**

### 3. Dudas abiertas, sin urgencia

- **Siete parejas de desempate que no cuadran** con el criterio RFEG, repartidas en cinco temporadas.
  La más clara es 2026 T1, donde el reglamento daría el puesto a Angel Santana por hándicap de juego
  (2 contra 14) y el dato da el contrario. Detalle y lo que **no** se puede concluir de ellas, en
  [`desempates.md`](desempates.md).
- **Dos ajustes de puntos de 2024 sin explicar**, con el mismo mecanismo de la incorporación pero
  sobre socios antiguos: Ruslan Kochman en Cabanillas y Carlos Maestro en Palomarejos. Detalle en
  [`incorporacion-de-socios.md`](incorporacion-de-socios.md).
- **En el torneo 3 de 2024**, entre tres empatados a `difNeto` 5, el 3º cobra 135 y el 4º cobra 190:
  los puntos cruzados respecto al puesto. Las posiciones sí son correctas según el criterio.
- **El campo `valid` de equipos es inconsistente** con equipos de un solo jugador: en 2026 hay dos
  marcados `false` y uno `true`. Con dos o más nunca ha habido duda.
- **El PDF federativo de fin de semana se contradice en una celda** (Foro 2000 – Putt & Drive: da ida
  12-0 y vuelta 5-1 en ups pero totaliza 17-2). No afecta a Cuartillos.

### 4. Falta el rival de cuartos de fin de semana

El de entre semana ya se sabe y se jugó: era **Goldfers**. Falta **quién gana el Grupo 1 de fin de
semana** (Golf de Golfos, Tres Cantos, CG Caminos y Grow Golf), que es contra quien jugamos el 15 de
noviembre. En `csc.json` el `FSQF` lleva `rival` puesto a `1º del Grupo 1 (cuartos)`; cuando se sepa,
se cambia esa cadena y se sube `CV`, nada más.

Del PDF federativo de `fuentes/` solo salen las jornadas hasta el 13 de junio de ese grupo: faltan
las del 27/09 y el 04/10, que no tenemos.

### 5. El `local` de fin de semana no es de fiar, y el título del acta tampoco lo arregla

**En entre semana las seis filas de `partidos_grupo` alternan local y visitante en las seis
parejas**, o sea que son coherentes entre sí. El campo `local` del partido las contradecía en ES1 y
ES5, y **esos dos se han corregido** el 2026-10-22.

**En fin de semana no.** Ahí **cuatro de las seis parejas tienen el mismo local en la ida y en la
vuelta**, así que el fallo está en las propias filas de grupo y no se puede deducir cuál de las dos
es la mala. **No se ha tocado nada**: haría falta el acta de cada jornada.

**Y una corrección de lo que se escribió el 2026-10-01.** Al cargar la jornada 5 de fin de semana se
dio por hecho que el título del acta («FORO 2000 VS APPROACH Y PUTT») decía quién era el local. **No
lo dice**: el acta del ES6 se titula «6. CUARTILLOS VS CLUB EL ESTUDIANTE» y en esa jornada el local
era Club El Estudiante. El número de delante es el orden del partido dentro de la agrupación, y el
orden de los nombres no significa nada. Así que aquella fila **no está demostrada del revés**, solo
es una más de las que no cuadran.

Esto solo afecta a la etiqueta LOCAL/VISITA del calendario. Puntos, ups y clasificación van aparte y
están bien.

### 6. ¿Están los tres nuevos de fin de semana comunicados a la RFGM?

El 2026-10-22 se dieron de alta en `modalidades[FS].elegibles` de `csc.json` a **Jaime Villanueva,
Marcos Ruiz y Nicolás Sequera**, por criterio de Álvaro: el que no está en la lista de entre semana
va a la de fin de semana. La lista pasa de 26 a **29 de los 30** que permite el §3.

**Pero esa es nuestra lista, no la que vale.** La que decide quién puede jugar es la que tenga la
federación: el §3 exige «estar en la lista de elegibles enviada en la inscripción», y el §11 que las
ampliaciones se manden a `competiciones@fedgolfmadrid.com`. **Falta confirmar que se ha comunicado.**

Hasta entonces hay una trampa abierta: **en el microsite ya pueden apuntarse**, porque el botón de
Apuntarme mira esta lista. Si no constan en la RFGM, podrían salir convocados y no poder jugar. Si
se confirma que no se ha comunicado, lo prudente es sacarlos de `elegibles` hasta que se haga.

### 7. Licencia de Carlos Maestro en el maestro y en la CSC

Hoy es `CM00188458` (RFEG, medido el 2026-11-22); el Excel `TodasDimensiones.xlsx`, `jugadores.json`
(7 filas), `csc.json` y `csc2.json` siguen con `4401188458`, que ya no existe en el buscador. El
cargador lo casa por nombre y avisa, así que no bloquea nada. Para cambiarlo en el Excel, la misma
técnica que con la errata de Eduardo Buendía (reescribir solo esa cadena del zip; **nunca openpyxl**).
**Sin hacer: pendiente de que Álvaro lo pida.**

### 8. P3, P4 y P5 mal guardados de 2026:3 a 2026:8

Ver la sección del 2026-11-22. Se arregla recalculándolos desde `hoyos` (la función `derivar` de
`herramientas/cargar_torneo.py` ya lo hace) y subiendo `CV`. No cambia ningún punto. **Sin hacer.**

## Cuatro trampas de este repo

1. **Cambiar un dato no basta: hay que subir `CV` en `microsite.html`.** Si no, los navegadores que ya
   han visitado la página siguen sirviendo la copia vieja, y el dato parece mal cuando está bien.
2. **Un dato correcto puede no verse.** El campo `sinEquipo` a `true` oculta puesto, puntos, total y
   golpes de ventaja de esa fila entera.
3. **El Excel es la fuente; los JSON son la salida.** Corregir solo el JSON deja el origen mal, y la
   próxima regeneración se lleva la corrección por delante.
4. **Comprobar el remoto antes de afirmar nada sobre el estado del dato.** El 2026-09-12 se trabajó
   un rato sobre un clon de nueve días atrás y se llegó a sostener, con evidencia y todo, que Marcos
   y Nicolás no tenían puntos del torneo 7. Los tenían desde el día 10.
