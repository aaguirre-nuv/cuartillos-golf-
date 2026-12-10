-- 2026-12-10 · Tema de los pendientes de Reuniones (lista fija: final, premios, federacion, temporada,
-- csc, app; decisión de Álvaro). Para la base que ya existía (esquema.sql ya la trae para una base
-- nueva). Solo añade una columna nula: no toca los datos que hay.
-- Aplicar UNA vez desde worker/:
--   npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-10-reuniones-tema.sql
ALTER TABLE reuniones_pendientes ADD COLUMN tema TEXT;
