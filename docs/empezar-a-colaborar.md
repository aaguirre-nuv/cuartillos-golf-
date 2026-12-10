# Cómo empezar a colaborar en la app del club

Para David y Alfonso (y quien se sume al comité). Con esto podréis pedirle a vuestro propio Claude que
añada o cambie información de la app: fechas, precios, el calendario del año que viene y, cuando esté
lista, la economía. Se hace una vez y se tarda una media hora. Si algo se atasca, se para y se le pregunta
a Álvaro.

**Lo que no necesita nada de esto:** usar la app y el área del comité (entrar con vuestra clave, apuntar
una propuesta, preparar los correos al campo). Eso va en el móvil, como hasta ahora.

## Antes de nada: una regla

**Todo lo que se sube a este proyecto se puede leer en internet, para siempre.** La app es pública y su
contenido también. Nunca se sube nada privado: movimientos del banco, cuotas de cada uno, DNI, teléfonos,
correos de personas ni claves. Lo privado va al área del comité, que solo se abre con clave. Vuestro Claude
lo sabe y hay un freno automático que lo para, pero la regla es vuestra.

## 1. Cuenta de GitHub (5 minutos)

GitHub es donde vive la app. Hace falta una cuenta para poder cambiarla.

1. Entra en <https://github.com/signup> y crea una cuenta (gratis). Te pedirá el móvil para la
   **verificación en dos pasos**: hazla con una aplicación de códigos o por SMS.
2. Mándale a Álvaro tu **nombre de usuario**. Te invitará al proyecto.
3. Te llegará un correo de GitHub: pulsa **Accept invitation**.
4. En GitHub, en *Settings → Emails*, marca **Keep my email addresses private** y apunta la dirección que
   acaba en `@users.noreply.github.com`. Es la que firmará tus cambios, para que tu correo no salga en
   internet.

## 2. Claude (5 minutos)

1. Hace falta un **plan de pago de Claude** (Pro o superior); con el gratuito no se puede trabajar en el
   proyecto.
2. Descarga la **aplicación de Claude para el ordenador** desde <https://claude.ai/download> e inicia
   sesión con tu cuenta.

## 3. Git (5 minutos)

Git es el programa que baja la app a tu ordenador y sube tus cambios.

- **Windows**: descárgalo de <https://git-scm.com/download/win> e instálalo con todas las opciones por
  defecto.
- **Mac**: abre la aplicación Terminal, escribe `git --version` y pulsa Intro. Si no está, el Mac te
  ofrece instalarlo: acepta.

## 4. Bajar el proyecto y presentarte a tu Claude (10 minutos)

1. Crea una carpeta para el club, por ejemplo `Documentos/Cuartillos`.
2. Abre la aplicación de Claude, ve a la pestaña **Code** y elige esa carpeta.
3. Escríbele, tal cual:

   > Clona el repositorio https://github.com/aaguirre-nuv/cuartillos-golf- en esta carpeta y ábrelo.
   > Soy David Sequera, presidente del club (o: Soy Alfonso Hidalgo, tesorero). Mi correo de GitHub
   > para los commits es `<el tuyo, el que acaba en @users.noreply.github.com>`. Configúralo en este
   > repo, activa el gancho de datos privados y lee el CLAUDE.md y docs/organizacion-2027.md.
   > Luego cuéntame qué me toca a mí.

4. La primera vez que suba algo se abrirá el navegador para que entres en GitHub: entra con tu cuenta.

Cuando te conteste qué te toca (a David: el calendario; a los dos: el comité), está listo.

## 5. Cómo se trabaja

- **Empieza siempre diciéndole a Claude «trae lo último»**: así trabajas sobre la versión de hoy, con lo
  que haya subido el otro.
- **Pídele las cosas como se las pedirías a una persona**: «el torneo de marzo pasa a las 9:30», «añade el
  calendario de 2027 con estas fechas», «¿qué torneos quedan este año?».
- **Revisa lo que te enseña antes de decirle que lo suba.** Lo que se sube aparece en la app en uno o dos
  minutos.
- **Cambios pequeños** (una fecha, un precio): los sube directamente. **Mejoras de la app**: en una rama
  aparte, para que el otro las revise antes.
- **El día que Álvaro carga los resultados de un torneo, no toquéis el calendario** (o avisadle): los dos
  cambios van al mismo fichero y chocan.
- **Lo que no esté escrito en el proyecto, el Claude del otro no lo sabe.** Si decidís algo, pedidle a
  vuestro Claude que lo apunte.
- **Si el freno de datos privados salta**, no lo saltes: para y pregúntale a Álvaro.

## Qué viene después

- **La economía** (saldos y cuotas) aún no está hecha. Irá así: el extracto del banco se baja a una
  carpeta privada de tu ordenador que nunca se sube, y un programa lo pasa a la base privada del área del
  comité con tu clave. Para diseñarlo, a Álvaro le hace falta saber qué banco es, en qué formato deja
  bajar los movimientos (Excel o CSV) y qué cuotas hay.
- Para cualquier duda sobre cómo está montado: `docs/organizacion-2027.md`.
