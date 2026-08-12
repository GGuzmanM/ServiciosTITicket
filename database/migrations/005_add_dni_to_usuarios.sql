-- ============================================================
-- MIGRACIÓN 005: AGREGAR CAMPO DNI A LA TABLA DE USUARIOS
-- ============================================================

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS dni VARCHAR(20) DEFAULT '';
