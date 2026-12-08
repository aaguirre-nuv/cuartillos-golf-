-- 2026-12-08 · Álvaro: apuntar la variación de cada cambio de hándicap, además del valor.
-- Para la base que ya existía (esquema.sql ya trae la columna para una base nueva).
-- Aplicar UNA vez desde worker/:
--   npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-08-variacion-handicap.sql
-- Las 48 filas de la primera lectura (2026-12-08) son la primera de cada licencia: variación null.
ALTER TABLE handicap_socios ADD COLUMN variacion REAL;
