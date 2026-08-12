-- ============================================================
-- MIGRACIÓN 001: CREACIÓN DE TABLAS BASE (POSTGRESQL & SQLITE)
-- ============================================================

-- 1. Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    pwd VARCHAR(255) NOT NULL,
    rol VARCHAR(50) NOT NULL CHECK (rol IN ('Super Admin', 'Administrador', 'Usuario')),
    area VARCHAR(100) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Activos TI
CREATE TABLE IF NOT EXISTS activos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    serie VARCHAR(100) NOT NULL,
    estado VARCHAR(50) NOT NULL CHECK (estado IN ('Disponible', 'Asignado', 'En mantenimiento', 'Dado de baja')),
    asignado VARCHAR(150) DEFAULT '',
    area VARCHAR(100) DEFAULT '',
    obs TEXT DEFAULT '',
    combo_id VARCHAR(50) DEFAULT NULL,
    pwd VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Combos de Equipo
CREATE TABLE IF NOT EXISTS combos (
    id VARCHAR(50) PRIMARY KEY,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('PC', 'Laptop')),
    usuario VARCHAR(150) DEFAULT '',
    area VARCHAR(100) DEFAULT '',
    obs TEXT DEFAULT '',
    fecha VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Componentes asociados a Combos
CREATE TABLE IF NOT EXISTS combo_componentes (
    id SERIAL PRIMARY KEY,
    combo_id VARCHAR(50) NOT NULL REFERENCES combos(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL,
    activo_id INTEGER DEFAULT NULL REFERENCES activos(id) ON DELETE SET NULL,
    requerido INTEGER NOT NULL DEFAULT 1
);

-- 5. Tabla de Asignaciones (Actas de Entrega/Devolución)
CREATE TABLE IF NOT EXISTS asignaciones (
    id SERIAL PRIMARY KEY,
    num VARCHAR(50) UNIQUE NOT NULL,
    activo_id INTEGER NOT NULL REFERENCES activos(id) ON DELETE CASCADE,
    usuario VARCHAR(150) NOT NULL,
    area VARCHAR(100) NOT NULL,
    fecha_entrega VARCHAR(20) NOT NULL,
    fecha_devolucion VARCHAR(20) DEFAULT '',
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('Activa', 'Devuelta')),
    obs TEXT DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Historial de Auditoría de Activos
CREATE TABLE IF NOT EXISTS historial_activos (
    id SERIAL PRIMARY KEY,
    activo_id INTEGER NOT NULL REFERENCES activos(id) ON DELETE CASCADE,
    evento VARCHAR(50) NOT NULL,
    combo_id VARCHAR(50) DEFAULT NULL,
    detalle TEXT NOT NULL,
    fecha_inicio VARCHAR(20) NOT NULL,
    fecha_fin VARCHAR(20) DEFAULT NULL,
    estado VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Tabla de Correos Corporativos
CREATE TABLE IF NOT EXISTS correos (
    id SERIAL PRIMARY KEY,
    correo VARCHAR(150) UNIQUE NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Outlook', 'Gmail', 'Otro')),
    asignado VARCHAR(150) NOT NULL,
    area VARCHAR(100) NOT NULL,
    pwd VARCHAR(255) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Tabla de Reportes e Incidencias
CREATE TABLE IF NOT EXISTS reportes_incidencias (
    id SERIAL PRIMARY KEY,
    usuario VARCHAR(150) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    descripcion TEXT NOT NULL,
    prioridad VARCHAR(20) NOT NULL CHECK (prioridad IN ('Baja', 'Media', 'Alta', 'Crítica')),
    estado VARCHAR(20) NOT NULL DEFAULT 'Abierto' CHECK (estado IN ('Abierto', 'En proceso', 'Resuelto')),
    fecha VARCHAR(20) NOT NULL,
    activo VARCHAR(50) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
