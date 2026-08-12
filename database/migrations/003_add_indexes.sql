-- ============================================================
-- MIGRACIÓN 003: ÍNDICES DE RENDIMIENTO Y OPTIMIZACIÓN DE BÚSQUEDA
-- ============================================================

-- 1. Índices en Activos TI
CREATE INDEX IF NOT EXISTS idx_activos_codigo ON activos(codigo);
CREATE INDEX IF NOT EXISTS idx_activos_estado ON activos(estado);
CREATE INDEX IF NOT EXISTS idx_activos_tipo ON activos(tipo);

-- 2. Índices en Asignaciones
CREATE INDEX IF NOT EXISTS idx_asignaciones_num ON asignaciones(num);
CREATE INDEX IF NOT EXISTS idx_asignaciones_activo ON asignaciones(activo_id);
CREATE INDEX IF NOT EXISTS idx_asignaciones_estado ON asignaciones(estado);

-- 3. Índices en Historial de Activos
CREATE INDEX IF NOT EXISTS idx_historial_activo ON historial_activos(activo_id);

-- 4. Índices en Usuarios y Correos
CREATE INDEX IF NOT EXISTS idx_usuarios_correo ON usuarios(correo);
CREATE INDEX IF NOT EXISTS idx_correos_correo ON correos(correo);
