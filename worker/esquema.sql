-- Esquema de D1 para las inscripciones CSC (docs/inscripciones-csc.md).
-- Aplicar:  npx wrangler d1 execute cuartillos --remote --file esquema.sql   (desde worker/)
-- Es idempotente: se puede volver a lanzar sin perder datos.

CREATE TABLE IF NOT EXISTS inscripciones (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  temporada INTEGER NOT NULL,
  liga      TEXT    NOT NULL,          -- ES | FS
  encuentro TEXT    NOT NULL,          -- insId o id del encuentro en csc2.json
  jugador   TEXT    NOT NULL,          -- nombre tal cual en elegibles de csc2.json
  alta      TEXT,                      -- ISO 8601 UTC; NULL en lo migrado de JSONBin
  alta_por  TEXT    NOT NULL,          -- socio | alvaro | david | jsonbin
  baja      TEXT,                      -- ISO 8601 UTC; NULL mientras está inscrito
  baja_por  TEXT
);

-- Un jugador no puede estar dos veces inscrito (activo) en el mismo encuentro.
CREATE UNIQUE INDEX IF NOT EXISTS ux_inscripcion_activa
  ON inscripciones (temporada, liga, encuentro, jugador) WHERE baja IS NULL;

CREATE INDEX IF NOT EXISTS ix_inscripciones_temporada ON inscripciones (temporada, liga, encuentro);

-- Ficha de contacto de cada campo, para el área del comité (organizacion-2027.md, «Área del comité»).
-- Privada: lleva correos de personas del campo. `campo` es el nombre tal cual en calendario.json.
CREATE TABLE IF NOT EXISTS campos_ficha (
  campo       TEXT PRIMARY KEY,
  correos     TEXT NOT NULL DEFAULT '[]',  -- JSON: [{correo, nota}], el primero es el habitual
  telefono    TEXT,
  web         TEXT,
  notas       TEXT,
  actualizado TEXT,
  por         TEXT
);

CREATE TABLE IF NOT EXISTS convocatorias (
  temporada   INTEGER NOT NULL,
  liga        TEXT    NOT NULL,
  encuentro   TEXT    NOT NULL,
  parejas     TEXT    NOT NULL,        -- JSON: [{tipo:'fourball'|'individual', jugadores:[...]}]
  actualizado TEXT,
  por         TEXT    NOT NULL,
  PRIMARY KEY (temporada, liga, encuentro)
);

-- Premios de cada torneo (docs/premios.md): una caja de 3 bolas al campeón hándicap y otra al scratch.
-- Quién gana sale de los resultados del repo; aquí se apunta solo la entrega y las cajas.
CREATE TABLE IF NOT EXISTS premios_entregas (
  temporada INTEGER NOT NULL,
  torneo    TEXT    NOT NULL,          -- id de calendario.json, p. ej. 2026:10
  tipo      TEXT    NOT NULL,          -- handicap | scratch | equipos (Final: cada jugador del equipo campeón) | liga (Final: campeón, no es caja)
  jugador   TEXT    NOT NULL,          -- nombre tal cual en jugadores.json
  entregado TEXT    NOT NULL,          -- ISO 8601 UTC
  por       TEXT    NOT NULL,          -- miembro del comité que lo apuntó
  nota      TEXT,
  PRIMARY KEY (temporada, torneo, tipo, jugador)
);

-- Movimientos de cajas: compras (positivo) y ajustes (negativo). Quedan = suma − entregas.
CREATE TABLE IF NOT EXISTS premios_stock (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha    TEXT    NOT NULL,
  cajas    INTEGER NOT NULL,
  custodio TEXT,                       -- quién las guarda desde este movimiento
  nota     TEXT,
  por      TEXT    NOT NULL
);

-- Hándicap de los socios (docs/fuentes-rfeg.md, 2026-12-08): el Worker lee los contactos del club en
-- golfdirecto los lunes y viernes (cron) y apunta una fila solo cuando cambia el hándicap de una licencia.
-- Solo licencia y hándicap: nada de nombres ni datos de contacto. El hándicap es público en la RFEG.
CREATE TABLE IF NOT EXISTS handicap_socios (
  licencia TEXT NOT NULL,
  fecha    TEXT NOT NULL,                -- día de la lectura, AAAA-MM-DD en hora de Madrid
  hcp      REAL,                         -- federated.hcpExact de golfdirecto
  variacion REAL,                        -- hcp − el anterior de esa licencia (null en la primera fila)
  fuente   TEXT,                         -- golfdirecto (Worker) | historico (handicaps.json) | torneo (tarjetas)
  leido    TEXT NOT NULL,                -- ISO 8601 UTC
  PRIMARY KEY (licencia, fecha)
);

-- Cada lectura, haya cambios o no: sirve para saber si golfdirecto refresca el hándicap (H4).
CREATE TABLE IF NOT EXISTS handicap_lecturas (
  leido     TEXT PRIMARY KEY,            -- ISO 8601 UTC
  fecha     TEXT NOT NULL,
  contactos INTEGER,
  cambios   INTEGER,
  estado    TEXT NOT NULL,               -- ok | error
  error     TEXT
);

-- Propuestas del comité (idea de Alfonso Hidalgo, 2026-12-10): ideas y mejoras que cualquiera del
-- comité apunta para comentarlas y decidirlas después. Privadas: solo con clave del comité.
CREATE TABLE IF NOT EXISTS propuestas (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  texto        TEXT NOT NULL,
  autor        TEXT NOT NULL,            -- miembro del comité (alvaro, david, alfonso)
  creada       TEXT NOT NULL,            -- ISO 8601 UTC
  estado       TEXT NOT NULL DEFAULT 'abierta',  -- abierta | aceptada | hecha | descartada
  estado_por   TEXT,
  estado_fecha TEXT
);
CREATE TABLE IF NOT EXISTS propuestas_comentarios (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  propuesta INTEGER NOT NULL REFERENCES propuestas (id),
  texto     TEXT NOT NULL,
  autor     TEXT NOT NULL,
  creado    TEXT NOT NULL
);

-- Reuniones del comité (Álvaro, 2026-12-10; docs/superpowers/specs/2026-12-10-reuniones-design.md):
-- resumen ligero de cada reunión y pendientes vivos, que se arrastran hasta resolverse. Sin
-- transcripción (Álvaro: ya la tienen en Teams). Privadas: solo con clave del comité.
CREATE TABLE IF NOT EXISTS reuniones (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha       TEXT NOT NULL,             -- AAAA-MM-DD
  titulo      TEXT NOT NULL,
  asistentes  TEXT,
  tratados    TEXT NOT NULL,             -- JSON: lista de textos (tema y su conclusión)
  subida_por  TEXT NOT NULL,             -- miembro del comité (alvaro, david, alfonso)
  creada      TEXT NOT NULL              -- ISO 8601 UTC
);
CREATE UNIQUE INDEX IF NOT EXISTS reuniones_fecha_titulo ON reuniones (fecha, titulo);
CREATE TABLE IF NOT EXISTS reuniones_pendientes (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  reunion        INTEGER REFERENCES reuniones (id),  -- nulo si se apunta suelto
  texto          TEXT NOT NULL,
  quien          TEXT,                   -- quién lo lleva (texto libre)
  para           TEXT,                   -- AAAA-MM-DD, opcional
  estado         TEXT NOT NULL DEFAULT 'abierto',  -- abierto | resuelto
  nota           TEXT,
  creado_por     TEXT NOT NULL,
  creado         TEXT NOT NULL,
  resuelto_por   TEXT,
  resuelto_fecha TEXT,
  tema           TEXT                    -- final | premios | federacion | temporada | csc | app (lista fija), o nulo
);

-- Calendario de la temporada en preparación (comité; app «Comité → Calendario de la temporada»). Privado hasta que se
-- publica en calendario.json. El Worker la crea si no existe.
CREATE TABLE IF NOT EXISTS calendario_borrador (
  id INTEGER PRIMARY KEY AUTOINCREMENT, temporada INTEGER NOT NULL, orden INTEGER, nombre TEXT,
  fecha TEXT, fecha2 TEXT,            -- fecha2: segunda jornada de un torneo a dos vueltas
  campo TEXT, alternativas TEXT, tipoTorneo INTEGER, -- 1 Final, 2 normal, 3 Major, 4 asamblea u otro acto del club
  estado TEXT,                        -- idea | pedido | confirmado | publicado
  precio TEXT, notas TEXT, actualizado TEXT, por TEXT
);
