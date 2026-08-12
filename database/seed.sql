-- ============================================================
-- SCRIPT DE DATOS INICIALES (SEED) — ASSET TI
-- Inserción de datos de prueba e inicio del sistema
-- ============================================================

-- 1. Usuarios
INSERT OR IGNORE INTO usuarios (id, nombre, apellido, correo, pwd, rol, area, estado) VALUES
(1, 'Super', 'Admin', 'admin@pymcourier.pe', '1234', 'Super Admin', 'Sistemas', 'Activo'),
(2, 'María', 'García', 'mgarcia@pymcourier.pe', 'Maria#Sis25', 'Administrador', 'Sistemas', 'Activo'),
(3, 'Carlos', 'Ruiz', 'cruiz@pymcourier.pe', 'Cruiz@Cont1', 'Usuario', 'Contabilidad', 'Activo'),
(4, 'Ana', 'Torres', 'atorres@pymcourier.pe', 'Ana$Ger2025', 'Usuario', 'Gerencia', 'Activo'),
(5, 'Pedro', 'Sánchez', 'psanchez@pymcourier.pe', 'P3dro#Vtas', 'Usuario', 'Ventas', 'Activo'),
(6, 'Lucía', 'Flores', 'lflores@pymcourier.pe', 'Lucia@2025', 'Usuario', 'Contabilidad', 'Activo'),
(7, 'Jorge', 'Mendez', 'jmendez@pymcourier.pe', 'J0rge#Sys1', 'Usuario', 'Sistemas', 'Activo'),
(8, 'Rosa', 'Vega', 'rvega@pymcourier.pe', 'Rosa$RRHH5', 'Usuario', 'RRHH', 'Activo');

-- 2. Activos TI
INSERT OR IGNORE INTO activos (id, codigo, tipo, marca, modelo, serie, estado, asignado, area, obs, combo_id, pwd) VALUES
(1, 'LAP1000', 'Laptop', 'Dell', 'XPS 15 9510', 'DXPS15-A001', 'Asignado', 'María García', 'Sistemas', 'Con funda', 'COMBO-PC001', 'MG@Dell2025'),
(2, 'MON1001', 'Monitor', 'LG', '27UK850-W', 'LGM-27-001', 'Disponible', '', '', '', NULL, ''),
(3, 'IMP1002', 'Impresora', 'HP', 'LaserJet M404', 'HPLJ-M404', 'Asignado', 'Carlos Ruiz', 'Contabilidad', '', NULL, ''),
(4, 'TEL1003', 'Teléfono móvil', 'Apple', 'iPhone 14 Pro', 'APL-14P', 'Asignado', 'Ana Torres', 'Gerencia', '', NULL, '1234'),
(5, 'DES1004', 'Desktop / CPU', 'HP', 'ProDesk 400 G7', 'HPPD-400', 'En mantenimiento', '', '', 'Revisión RAM', 'COMBO-PC002', ''),
(6, 'LAP1005', 'Laptop', 'HP', 'EliteBook 840 G9', 'HPE-840', 'Disponible', '', '', '', NULL, ''),
(7, 'MON1006', 'Monitor', 'Samsung', '27" Odyssey G3', 'SAM-G3', 'Disponible', '', '', '', NULL, ''),
(8, 'TEC1007', 'Teclado', 'Logitech', 'K120', 'LOG-K120-01', 'Asignado', 'María García', 'Sistemas', '', 'COMBO-PC001', ''),
(9, 'MOU1008', 'Mouse', 'Logitech', 'M185', 'LOG-M185-01', 'Asignado', 'María García', 'Sistemas', '', 'COMBO-PC001', ''),
(10, 'CAR1009', 'Cargador', 'Dell', '65W USB-C', 'DELL-CHG-01', 'Asignado', 'María García', 'Sistemas', '', 'COMBO-PC001', ''),
(11, 'DES1010', 'Desktop / CPU', 'Lenovo', 'ThinkCentre M70', 'LEN-M70-01', 'Asignado', 'Carlos Ruiz', 'Contabilidad', '', 'COMBO-PC002', 'CR@Len2025'),
(12, 'TEC1011', 'Teclado', 'HP', 'KU-0316', 'HP-KBD-002', 'En mantenimiento', '', '', 'Teclas pegadas', 'COMBO-PC002', ''),
(13, 'MOU1012', 'Mouse', 'HP', 'X500', 'HP-MS-002', 'Asignado', 'Carlos Ruiz', 'Contabilidad', '', 'COMBO-PC002', ''),
(14, 'MON1013', 'Monitor', 'Dell', '24" P2422H', 'DELL-MON-01', 'Disponible', '', '', '', NULL, ''),
(15, 'TEC1014', 'Teclado', 'Lenovo', 'USB SK-8825', 'LEN-KB-015', 'Disponible', '', '', '', NULL, '');

-- 3. Combos
INSERT OR IGNORE INTO combos (id, tipo, usuario, area, obs, fecha) VALUES
('COMBO-PC001', 'Laptop', 'María García', 'Sistemas', 'Equipo principal Sistemas', '2025-01-10'),
('COMBO-PC002', 'PC', 'Carlos Ruiz', 'Contabilidad', 'Estación Contabilidad', '2025-02-15');

-- 4. Componentes de Combos
INSERT OR IGNORE INTO combo_componentes (id, combo_id, tipo, activo_id, requerido) VALUES
(1, 'COMBO-PC001', 'Laptop', 1, 1),
(2, 'COMBO-PC001', 'Teclado', 8, 1),
(3, 'COMBO-PC001', 'Mouse', 9, 1),
(4, 'COMBO-PC001', 'Monitor', NULL, 0),
(5, 'COMBO-PC001', 'Cargador', 10, 1),
(6, 'COMBO-PC002', 'Desktop / CPU', 11, 1),
(7, 'COMBO-PC002', 'Monitor', NULL, 1),
(8, 'COMBO-PC002', 'Teclado', 12, 1),
(9, 'COMBO-PC002', 'Mouse', 13, 1);

-- 5. Asignaciones
INSERT OR IGNORE INTO asignaciones (id, num, activo_id, usuario, area, fecha_entrega, fecha_devolucion, estado, obs) VALUES
(1, 'ASIGN-0001-2025', 1, 'María García', 'Sistemas', '2025-01-10', '', 'Activa', 'Incluye cargador y funda'),
(2, 'ASIGN-0002-2025', 3, 'Carlos Ruiz', 'Contabilidad', '2025-02-15', '', 'Activa', ''),
(3, 'ASIGN-0003-2025', 4, 'Ana Torres', 'Gerencia', '2025-03-01', '', 'Activa', 'Incluye funda');

-- 6. Historial de Activos
INSERT OR IGNORE INTO historial_activos (id, activo_id, evento, combo_id, detalle, fecha_inicio, fecha_fin, estado) VALUES
(1, 1, 'Asignación', 'COMBO-PC001', 'Asignado a María García', '2025-01-10', NULL, 'Asignado'),
(2, 5, 'Mantenimiento', 'COMBO-PC002', 'Revisión RAM — DES1004', '2025-06-01', NULL, 'En mantenimiento'),
(3, 12, 'Mantenimiento', 'COMBO-PC002', 'Teclas pegadas', '2025-06-10', NULL, 'En mantenimiento');

-- 7. Correos Corporativos
INSERT OR IGNORE INTO correos (id, correo, tipo, asignado, area, pwd, estado) VALUES
(1, 'mgarcia@pymcourier.pe', 'Outlook', 'María García', 'Sistemas', 'Sist3mas2025!', 'Activo'),
(2, 'cruiz@pymcourier.pe', 'Outlook', 'Carlos Ruiz', 'Contabilidad', 'C0nta@2025', 'Activo'),
(3, 'atorres@pymcourier.pe', 'Gmail', 'Ana Torres', 'Gerencia', 'Ger3ncia#25', 'Activo');

-- 8. Reportes e Incidencias
INSERT OR IGNORE INTO reportes_incidencias (id, usuario, tipo, descripcion, prioridad, estado, fecha, activo) VALUES
(1, 'Carlos Ruiz', 'Hardware', 'Teclado no responde correctamente', 'Alta', 'Abierto', '2025-06-15', 'TEC1011'),
(2, 'María García', 'Software', 'Error al iniciar sesión en sistema ERP', 'Media', 'En proceso', '2025-06-14', ''),
(3, 'Ana Torres', 'Red / Conectividad', 'Sin conexión a internet esporádicamente', 'Alta', 'Abierto', '2025-06-13', '');
