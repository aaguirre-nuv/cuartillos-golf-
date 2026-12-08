-- 2026-12-08 · De dónde sale cada fila de handicap_socios, al juntar el histórico (Álvaro: «junta el
-- histórico desde 2018 con lo del Worker»). Para la base que ya existía (esquema.sql ya trae la columna).
-- Aplicar UNA vez desde worker/:
--   npx wrangler d1 execute cuartillos --remote --file migraciones/2026-12-08-fuente-handicap.sql
-- Las 48 filas que había son las de la primera lectura del Worker (2026-12-08): golfdirecto.
ALTER TABLE handicap_socios ADD COLUMN fuente TEXT;
UPDATE handicap_socios SET fuente = 'golfdirecto' WHERE fuente IS NULL;
