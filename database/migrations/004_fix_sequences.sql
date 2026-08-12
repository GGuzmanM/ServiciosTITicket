-- ============================================================
-- MIGRACIÓN 004: REINICIALIZAR SECUENCIAS SERIAL EN POSTGRESQL
-- Sincroniza las secuencias de autoincremento tras datos iniciales
-- ============================================================

-- PostgreSQL: Ajustar secuencias al valor máximo actual de cada tabla
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'usuarios') THEN
        PERFORM setval(pg_get_serial_sequence('usuarios', 'id'), COALESCE((SELECT MAX(id) FROM usuarios), 1));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'activos') THEN
        PERFORM setval(pg_get_serial_sequence('activos', 'id'), COALESCE((SELECT MAX(id) FROM activos), 1));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'combo_componentes') THEN
        PERFORM setval(pg_get_serial_sequence('combo_componentes', 'id'), COALESCE((SELECT MAX(id) FROM combo_componentes), 1));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'asignaciones') THEN
        PERFORM setval(pg_get_serial_sequence('asignaciones', 'id'), COALESCE((SELECT MAX(id) FROM asignaciones), 1));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'historial_activos') THEN
        PERFORM setval(pg_get_serial_sequence('historial_activos', 'id'), COALESCE((SELECT MAX(id) FROM historial_activos), 1));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'correos') THEN
        PERFORM setval(pg_get_serial_sequence('correos', 'id'), COALESCE((SELECT MAX(id) FROM correos), 1));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'reportes_incidencias') THEN
        PERFORM setval(pg_get_serial_sequence('reportes_incidencias', 'id'), COALESCE((SELECT MAX(id) FROM reportes_incidencias), 1));
    END IF;
END $$;
