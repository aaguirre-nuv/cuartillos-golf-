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
