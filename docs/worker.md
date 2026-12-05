# El Worker del microsite (Cloudflare)

Código: [`worker/worker.js`](../worker/worker.js). Por qué existe y qué hará en el futuro (inscripciones
CSC, área de organizadores): [`organizacion-2027.md`](organizacion-2027.md).

## Qué hace hoy

`GET /golfdirecto/<id>` devuelve los inscritos y las partidas de un torneo de golfdirecto, con el mismo
formato que la foto `datos/golfdirecto/<id>.json`. `app.html` lo pide al abrir la portada y la ficha del
torneo (constante `WORKER` al principio del script) y, si falla o tarda más de 5 segundos, usa la foto.
Detalles de golfdirecto: [`golfdirecto.md`](golfdirecto.md).

- Solo sirve torneos **sin jugar que estén en `calendario.json`**: no es una puerta abierta a golfdirecto.
- Devuelve solo nombre (el del club), hándicap de juego, equipo y partida.
- Guarda cada respuesta **5 minutos**; la app, 2 minutos por pantalla abierta.
- Lee `calendario.json` y `jugadores.json` de la web publicada (GitHub Pages), con caché de 1 hora.
- Responde solo a `https://aaguirre-nuv.github.io` (CORS).

Probado el 2026-12-05 en local: con la Final devuelve los 9 inscritos casados con los socios; con el
T10 (jugado) devuelve 404; con otra ruta, 404. La app probada con el Worker respondiendo, fallando y
sin configurar.

## Cómo se despliega (una vez, unos 10 minutos)

1. Crear una cuenta gratuita en **cloudflare.com** (Sign up). No pide tarjeta para Workers.
2. En el panel: **Workers & Pages → Create → Create Worker** (plantilla «Hello World»). Nombre:
   `cuartillos`. **Deploy**.
3. **Edit code**: borrar el ejemplo, pegar entero `worker/worker.js` y pulsar **Deploy**.
4. Copiar la dirección que da Cloudflare, del estilo `https://cuartillos.<algo>.workers.dev`.
5. Comprobarla en el navegador: `https://cuartillos.<algo>.workers.dev/golfdirecto/6b12fb960becdadb32a85a2d`
   debe enseñar el JSON de los inscritos de la Final.
6. Poner esa dirección en `var WORKER = '...'` de `app.html` y publicar.

Para cambiar el Worker más adelante: pegar la versión nueva en **Edit code** y **Deploy**. Si se quiere
que Claude lo despliegue solo, hace falta un token de la API de Cloudflare con permiso de editar Workers
(se guarda como secreto del entorno, nunca en el repo).

## Límites

Plan gratuito: unas 100.000 peticiones al día. Con la caché de 5 minutos, golfdirecto recibe como mucho
una llamada cada 5 minutos por torneo, aunque entren todos los socios a la vez.

## Pendiente

- Desplegarlo (pasos de arriba) y poner la dirección en `app.html`.
- Cuando exista, `herramientas/golfdirecto_inscritos.py` deja de ser necesario para el día a día; la foto
  sigue valiendo como respaldo si el Worker falla.
