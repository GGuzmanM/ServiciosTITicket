-- ============================================================
-- ESQUEMA DE BASE DE DATOS SQLITE — ASSET TI
-- Capa de Persistencia / Estructura Relacional de Datos
-- ============================================================

PRAGMA foreign_keys = ON;

-- 1. Tabla de Usuarios / Colaboradores del Sistema
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    correo TEXT UNIQUE NOT NULL,
    pwd TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('Super Admin', 'Administrador', 'Usuario')),
    area TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Activos TI
CREATE TABLE IF NOT EXISTS activos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE NOT NULL,
    tipo TEXT NOT NULL,
    marca TEXT NOT NULL,
    modelo TEXT NOT NULL,
    serie TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('Disponible', 'Asignado', 'En mantenimiento', 'Dado de baja')),
    asignado TEXT DEFAULT '',
    area TEXT DEFAULT '',
    obs TEXT DEFAULT '',
    combo_id TEXT DEFAULT NULL,
    pwd TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Combos de Equipo (Estaciones de Trabajo)
CREATE TABLE IF NOT EXISTS combos (
    id TEXT PRIMARY KEY,
    tipo TEXT NOT NULL CHECK (tipo IN ('PC', 'Laptop')),
    usuario TEXT DEFAULT '',
    area TEXT DEFAULT '',
    obs TEXT DEFAULT '',
    fecha TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Componentes asociados a cada Combo
CREATE TABLE IF NOT EXISTS combo_componentes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    combo_id TEXT NOT NULL,
    tipo TEXT NOT NULL,
    activo_id INTEGER DEFAULT NULL,
    requerido INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (combo_id) REFERENCES combos(id) ON DELETE CASCADE,
    FOREIGN KEY (activo_id) REFERENCES activos(id) ON DELETE SET NULL
);

-- 5. Tabla de Asignaciones de Activos (Actas de Entrega/Devolución)
CREATE TABLE IF NOT EXISTS asignaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    num TEXT UNIQUE NOT NULL,
    activo_id INTEGER NOT NULL,
    usuario TEXT NOT NULL,
    area TEXT NOT NULL,
    fecha_entrega TEXT NOT NULL,
    fecha_devolucion TEXT DEFAULT '',
    estado TEXT NOT NULL CHECK (estado IN ('Activa', 'Devuelta')),
    obs TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activo_id) REFERENCES activos(id) ON DELETE CASCADE
);

-- 6. Historial de Auditoría y Trazabilidad por Activo
CREATE TABLE IF NOT EXISTS historial_activos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activo_id INTEGER NOT NULL,
    evento TEXT NOT NULL,
    combo_id TEXT DEFAULT NULL,
    detalle TEXT NOT NULL,
    fecha_inicio TEXT NOT NULL,
    fecha_fin TEXT DEFAULT NULL,
    estado TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activo_id) REFERENCES activos(id) ON DELETE CASCADE
);

-- 7. Tabla de Cuentas de Correo Corporativo
CREATE TABLE IF NOT EXISTS correos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    correo TEXT UNIQUE NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('Outlook', 'Gmail', 'Otro')),
    asignado TEXT NOT NULL,
    area TEXT NOT NULL,
    pwd TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 8. Tabla de Reportes e Incidencias Tecnológicas
CREATE TABLE IF NOT EXISTS reportes_incidencias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT NOT NULL,
    tipo TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    prioridad TEXT NOT NULL CHECK (prioridad IN ('Baja', 'Media', 'Alta', 'Crítica')),
    estado TEXT NOT NULL DEFAULT 'Abierto' CHECK (estado IN ('Abierto', 'En proceso', 'Resuelto')),
    fecha TEXT NOT NULL,
    activo TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Índices de búsqueda para optimización de consultas
CREATE INDEX IF NOT EXISTS idx_activos_codigo ON activos(codigo);
CREATE INDEX IF NOT EXISTS idx_activos_estado ON activos(estado);
CREATE INDEX IF NOT EXISTS idx_asignaciones_num ON asignaciones(num);
CREATE INDEX IF NOT EXISTS idx_historial_activo ON historial_activos(activo_id);
