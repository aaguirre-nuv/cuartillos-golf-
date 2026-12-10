# Pendientes de Reuniones por responsable y por tema · diseño corto

**Estado:** aprobado por Álvaro el 2026-12-10 («la lista fija con esos seis temas, adelante»).
Amplía [`2026-12-10-reuniones-design.md`](2026-12-10-reuniones-design.md).

## Para qué

Álvaro, al ver los 20 pendientes abiertos en una lista: «así a lo bestia no hay forma de hacerse una idea
de lo que hay que hacer». Éxito: cada uno ve de un vistazo **lo suyo** y **todo lo de un mismo asunto**
(por ejemplo, la Final), y puede ordenar lo que esté mal asignado desde el móvil.

- **Sí:** agrupar los pendientes abiertos por responsable, por tema o por fecha; un tema de una lista fija
  por pendiente; cambiar responsable, tema y fecha de un pendiente desde la app.
- **No:** temas por reunión, filtros combinados, borrar pendientes.
- **Antiobjetivo:** temas escritos a mano que se dispersan («Final», «La Final», «Cena de Navidad»).

## Enfoque

- **Elegido por Álvaro: lista fija de seis temas.** Descartado: texto libre con sugerencias (se dispersa).
  Claves y nombres: `final` *La Final y fin de año*, `premios` *Premios y material*, `federacion`
  *Federación*, `temporada` *Temporada 2027* (calendario, viaje y criterios), `csc` *Ligas CSC*, `app`
  *App y organización*. Sin tema: «Sin tema». Añadir uno es cambiar la lista en el Worker y en la app.
- **Llamadas de Claude:**
  - Por responsable, un pendiente de «Álvaro y David» (o con comas) sale en el grupo de cada uno; vacío,
    en «Sin asignar». Orden de grupos: personas por orden alfabético, luego «Comité», luego «Sin asignar».
  - Por defecto, «Por responsable»; la elección se recuerda en el dispositivo.
  - Dentro de cada grupo, el orden de siempre (con fecha primero, por fecha; luego por antigüedad).
  - Cambiar un pendiente: enlace «cambiar» en cada abierto, que abre en la misma fila tema, responsable y
    fecha, con Guardar y Cancelar.

## Cómo funciona

- **D1:** columna nueva `tema` (texto, nulo) en `reuniones_pendientes`
  (`migraciones/2026-12-10-reuniones-tema.sql`, `ALTER TABLE … ADD COLUMN`).
- **Worker:** `tema` admitido (y validado contra la lista) en `subir` y `pendiente`; acción nueva
  `editar` `{id, tema?, quien?, para?}` que cambia solo lo que se manda; tema vacío lo quita.
- **App:** botones «Por responsable · Por tema · Por fecha» encima de los pendientes abiertos; grupos con
  su título y cuántos tiene; selector de tema al añadir y al cambiar.
- **Guion:** `subir_reunion.py` valida `tema`; opción `--editar <json>` (lista de `{id, tema?, quien?,
  para?}`) para cambios en bloque.
- **Datos:** Claude pone tema a los 23 pendientes que hay (con `--editar`) y lo anota en los resúmenes de
  `privado/`; Álvaro los revisa en la app.

## Riesgos

Desplegar y cambiar los pendientes publicados es escribir en producción: con aprobación de Álvaro, como
lo anterior. La columna nueva no toca lo que hay.
