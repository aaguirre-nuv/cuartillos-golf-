# Reuniones del comité en la app · diseño corto

**Estado:** aprobado por Álvaro el 2026-12-10. **Corrección del mismo día (Álvaro): sin transcripción.** Ya la tienen los tres en el chat de la reunión de Teams, lleva cosas que no conviene guardar (una clave, el saldo, comentarios sobre socios) y la automática se lee mal. En su lugar, temas tratados con su conclusión en una o dos líneas. Lo tachado abajo es lo superado.

## Para qué

Alfonso pidió en la reunión del 2026-12-10 un sitio donde conste lo que se habla y se decide, porque las
ideas y los acuerdos se pierden. Álvaro: «no con la seriedad de un acta, pero sí con los temas tratados y
los temas a resolver», en la parte privada del comité. Éxito: cualquiera de los tres abre «Reuniones» en
el móvil y ve de un vistazo **qué está pendiente, de quién y para cuándo**, y puede leer qué se habló en
cada reunión.

- **Sí:** resumen ligero por reunión (fecha, asistentes, temas tratados con su conclusión) y pendientes
  vivos, todo privado.
- **No:** actas formales, votaciones, sustituir a «Propuestas e ideas» (ideas para discutir, siguen allí).
- **Antiobjetivo:** que algo de esto acabe en el repo, que es público (la transcripción lleva claves,
  saldos y conversación privada).

## Enfoque (decidido)

- **Elegido por Álvaro: pendientes vivos (A).** Cada pendiente tiene texto, quién lo lleva y para cuándo
  (fecha opcional). Se marca resuelto (con nota opcional) o se reabre. Los abiertos de todas las reuniones
  salen arriba del apartado: se arrastran hasta que se resuelven. Descartado (B): lista fija dentro de cada
  resumen, que obliga a releer reuniones viejas para saber qué sigue abierto.
- ~~Elegido por Álvaro: la transcripción se guarda ahí~~ **Revocado por Álvaro el mismo día**: sin
  transcripción (ver Estado).
- **Llamada de Claude, cómo se construye:** igual que «Propuestas e ideas». Dos tablas nuevas en D1 y un
  punto `/comite/reuniones` en el Worker, solo con clave del comité. Descartado: meter los pendientes en la
  tabla de propuestas (mezcla ideas con tareas con responsable y fecha) y guardarlo fuera de D1 (otro
  acceso más para los tres).

## Cómo funciona

**Subir una reunión (lo hace el Claude de quien tenga la transcripción).** Se deja el `.vtt` de Teams;
Claude lo compacta (`herramientas/vtt_a_texto.py`) para leerlo, escribe el resumen y lo sube con
`herramientas/subir_reunion.py`, que hace `POST /comite/reuniones` con la clave del comité. La clave la lee
de `privado/clave-comite.txt` (ignorado por git; lo crea la persona, Claude no lo lee ni lo imprime). El
resumen se prepara en `privado/`, nunca en `docs/`; la transcripción se queda en Teams.

**En la app (Comité → Reuniones):**

```
Reuniones
┌ Pendientes abiertos (3) ───────────────────────┐
│ Preguntar en Las Huertas: salón, precio, cierre │
│ Álvaro Nieto · sáb 12 dic · reunión del 10 dic  │
│                              [Resuelto]         │
│ …                                               │
│ + Añadir pendiente                              │
└─────────────────────────────────────────────────┘
10 dic · La app nueva y el área del comité    ›
```

Ficha de una reunión: fecha, título, asistentes, temas tratados (cada uno con su conclusión), sus
pendientes con estado. Un pendiente resuelto enseña quién y cuándo, y «reabrir» como enlace pequeño.

**Datos (D1):**

- `reuniones`: id, fecha, titulo, asistentes, tratados (JSON: lista de textos), subida_por, creada.
- `reuniones_pendientes`: id, reunion (o nulo si se añade suelto), texto, quien, para (fecha opcional),
  estado (`abierto` | `resuelto`), nota, creado_por, creado, resuelto_por, resuelto_fecha.

**Worker `/comite/reuniones`:** `GET` lista reuniones y todos los pendientes. `POST` con `accion`:
`subir` (reunión con tratados y pendientes), `reemplazar` (resumen de una ya subida, sin tocar sus
pendientes), `pendiente` (añadir uno), `resolver` y `reabrir`. Límites: texto de pendiente ≤ 1.000;
tratados ≤ 30 puntos de ≤ 1.000.

## Lo que deja hecho la primera vez

- La reunión del 2026-12-10 subida, con sus pendientes (la Final, premios, sesión con David, otra reunión).
- **La reunión del 2026-11-25** (comida de trabajo de la junta; Álvaro dejó su acta en `.docx`), subida
  igual: los tratados son sus ocho apartados con su conclusión (el acta se queda en
  `privado/2026-11-25-acta-junta.*`) y los pendientes, las 13 tareas de su tabla. Las que la reunión del
  2026-12-10 ya cerró o sustituyó se suben resueltas, con nota, si Álvaro lo confirma.
- `docs/reunion-2026-12-10-presentacion-app.md` se queda como está, con una línea que apunta a la app; a
  partir de ahí el resumen vive en la app y `ESTADO.md` solo recoge lo que afecta al desarrollo.

## Riesgos y aprobaciones

- **Desplegar es escribir en producción** (migración de D1 remota y `wrangler deploy`): con aprobación
  explícita de Álvaro, como «Propuestas e ideas». Antes, probado en local con una D1 falsa.
- **La transcripción del 2026-12-10 lleva la clave de David** (en Teams, no en la app): recomendado
  cambiarla.

## Lo que queda al constructor

Estilos y textos de pantalla siguiendo los de «Propuestas e ideas» y «Premios»; orden de los pendientes
(primero con fecha, por fecha; luego sin fecha, por antigüedad); aviso de vencido en rojo.
