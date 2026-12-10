-- 2026-12-10 · Tema de los pendientes de Reuniones (lista fija: final, premios, federacion, temporada,
-- csc, app; decisión de Álvaro). Para la base que ya existía (esquema.sql ya la trae para una base
-- nueva). Solo añade una columna nula: no toca los datos que hay.
-- **Aplicar ANTES de `wrangler deploy`**: el Worker nuevo lee y escribe `tema`, y sin la columna
-- /comite/reuniones da 500. Después, comprobar con
--   npx wrangler d1 execute cuartillos --remote --command "PRAGMA table_info(reuniones_pendientes)"
-- Aplicar UNA vez desde worker/:
--   npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-10-reuniones-tema.sql
ALTER TABLE reuniones_pendientes ADD COLUMN tema TEXT;
