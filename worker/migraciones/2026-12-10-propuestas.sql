-- 2026-12-10 · Propuestas del comité (idea de Alfonso Hidalgo). Para la base que ya existía
-- (esquema.sql ya las trae para una base nueva). Solo crea tablas nuevas: no toca las que hay.
-- Aplicar UNA vez desde worker/:
--   npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-10-propuestas.sql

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
