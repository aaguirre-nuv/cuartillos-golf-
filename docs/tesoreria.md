# Tesorería del club · diseño para montarla con David

**Propuesta del 2026-12-15**, con lo que contó Álvaro ese día. Es la herramienta 4 del área del comité
(«Saldos y cuotas», [`organizacion-2027.md`](organizacion-2027.md)). Nada de esto está construido: se monta
en la sesión con David, con un extracto real delante. **Aquí no va ningún dato del banco**: solo el
diseño. Los extractos y los movimientos nunca entran en el repo (ver «Datos privados» en `CLAUDE.md`).

## Cómo funciona el dinero del club (Álvaro, 2026-12-15)

- **Una sola cuenta**, en ING. David y Alfonso tienen acceso y cualquiera de los dos descarga el extracto:
  Norma 43 o el Excel de ING, con fecha de operación, fecha valor, concepto, importe y saldo.
- **Se cargan todos los movimientos desde que se abrió la cuenta**, para que el saldo cuadre.
- **Ingresos**:
  1. **Cuota de socio: 50 € al año**, pagada a principios de enero. **Es socio de una temporada quien ha
     pagado su cuota**; quien se incorpora durante el año y la paga, pasa a serlo.
  2. **Ligas de Clubes sin Campo (CSC)**: dos listas (entre semana y fin de semana). El club paga cada
     jornada a la Federación de Madrid y **cada convocado ingresa su green fee**. En el extracto se ve
     quién transfiere y para qué jornada: hace falta **saber quién ha pagado cada jornada y quién no**.
  3. **Adelantos que se devuelven**: si el club reserva o adelanta algo (un viaje), los que van lo
     devuelven.
- **Gastos**: pagos a la Federación por las CSC, **bolas** para los premios de los torneos
  ([`premios.md`](premios.md)), la parte que pone el club en comidas (en la Final de 2026, **20 € por
  jugador** de la cena) y reservas o adelantos (viajes).

## Cómo se monta

```
extracto (ING) ──► privado/ (portátil de David o Alfonso, nunca git)
                     │  su Claude: herramientas/importar_banco.py (por hacer)
                     │   · lee Norma 43 o el Excel de ING
                     │   · reconoce lo ya cargado (no duplica)
                     │   · propone categoría y persona; lo dudoso, lo pregunta
                     ▼
               Worker (/comite/banco, clave del comité) ──► D1 (base privada)
                                                              ▼
                                            app · Comité → Tesorería (solo con clave)
```

### En la base privada (D1)

- **`banco_movimientos`**: un registro por movimiento. Fecha, fecha valor, concepto tal cual, importe,
  saldo, y lo que se le asigna: **categoría**, **temporada**, **persona** (el nombre del club),
  **referencia** (la jornada de CSC, el torneo, el viaje…), nota, quién lo clasificó y cuándo.
  **Clave para no duplicar**: fecha + importe + saldo + concepto. El saldo de después de cada
  movimiento lo hace único aunque dos pagos sean iguales el mismo día. Si dos personas suben extractos
  que se solapan, lo repetido se salta.
- **`banco_alias`**: cómo aparece cada persona en el banco → su nombre en el club. Por ejemplo,
  «TRANSFERENCIA DE GONZALEZ SALVADOR JUAN JOSE» → Juanjo Gonzalez Salvador. Se aprende la primera vez (lo confirma
  quien carga) y a partir de ahí se reconoce solo. Sirve también cuando paga el cónyuge u otro familiar.
- **Categorías**: cuota · CSC (cobro a un jugador) · CSC (pago a la Federación) · bolas y premios ·
  comidas · viajes y adelantos (salida y devolución) · comisiones del banco · otros.

### Reglas para clasificar (las propone el guion; las dudas se preguntan)

- **Cuota**: ingreso de 50 € (o el importe de la cuota del año) de una persona. La **temporada** es la del
  año al que corresponde: un pago de diciembre cuenta para el año siguiente (**a confirmar**).
- **CSC, cobro**: ingreso de un convocado. La jornada sale del concepto o, si no la dice, de la fecha
  (la jornada más cercana en la que estaba convocado). **Lo dudoso se pregunta, no se supone.**
- **CSC, pago**: salida a la Federación de Madrid (el beneficiario lo dice).
- **Lo demás** (bolas, comidas, viajes): lo clasifica quien carga, con una nota. En los viajes se apunta
  la referencia para casar el adelanto con las devoluciones.

### Lo que enseña la app (Comité → Tesorería, solo con clave)

1. **Saldo**, y si cuadra: el último saldo del extracto contra la suma de todos los movimientos desde el
   principio. Si no cuadra, falta algún tramo de extracto.
2. **Socios de la temporada**: quién ha pagado la cuota y cuándo, y quién la pagó el año anterior y aún
   no esta. Esto es lo que dice quién es socio.
3. **CSC**: por cada jornada, convocados, quién ha pagado y quién debe.
4. **Ingresos y gastos** por categoría y temporada (cuotas, CSC, bolas, comidas…).
5. **Sin clasificar**: lo que el guion no supo asignar, para resolverlo.

## Lo que hay que decidir o traer a la sesión con David

1. **Un extracto real** (Norma 43 o Excel de ING), para ver el formato exacto y cómo viene el
   ordenante en el concepto. Desde el principio de la cuenta, aunque sea en varios ficheros.
2. **Cuota**: ¿un pago de diciembre es de la temporada siguiente? ¿Hay importes distintos (media cuota,
   alta a mitad de año) o siempre 50 €?
3. **Socio = cuota pagada**: hoy la lista de socios de la app sale de `jugadores.json` (público, solo
   nombres). ¿Se genera esa lista a partir de las cuotas? Se publicaría solo el nombre, nunca el pago.
4. **CSC**: la trazabilidad de pagos necesita saber **quién estaba convocado a cada jornada y cuánto
   tiene que pagar**. Eso depende de la **reforma de las CSC** (el freno del 2026-12-05): hasta
   definirla, los cobros de CSC se pueden cargar y asignar a persona y fecha, y la tabla «quién debe»
   se monta cuando estén las convocatorias.
5. **Quién clasifica** lo dudoso: el que sube el extracto, preguntando en el momento.

## Orden para montarlo

1. Con el extracto: `herramientas/importar_banco.py` (Norma 43 y Excel de ING), en simulación, con el
   saldo cuadrado de principio a fin.
2. Tablas en D1 y rutas del Worker (`/comite/banco`), con clave del comité.
3. La primera carga entera, resolviendo con David los alias y lo dudoso.
4. La pantalla de Tesorería en la app.
5. Probar que el gancho de git frena un extracto o una línea con IBAN antes de que nadie suba nada.
