-- 2026-12-10 · Reuniones del comité. Para la base que ya existía (esquema.sql ya las trae para una
-- base nueva). Solo crea tablas nuevas: no toca las que hay.
-- Aplicar UNA vez desde worker/:
--   npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-10-reuniones.sql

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
  resuelto_fecha TEXT
);
