-- ============================================================
-- MIGRACIÓN 006: SEGUIMIENTO DE TICKETS
-- Técnico que atiende el ticket y fecha en que se resolvió
-- ============================================================

ALTER TABLE reportes_incidencias ADD COLUMN IF NOT EXISTS tecnico VARCHAR(150) DEFAULT '';
ALTER TABLE reportes_incidencias ADD COLUMN IF NOT EXISTS fecha_resolucion VARCHAR(20) DEFAULT NULL;
