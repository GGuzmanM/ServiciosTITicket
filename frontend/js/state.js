/* ============================================================
   ASSET TI — ESTADO GLOBAL DE LA APLICACIÓN (MODELO DEL CLIENTE)
   ============================================================ */

export const state = {
  activos: [],
  usuarios: [],
  combos: [],
  asignaciones: [],
  correos: [],
  reportes: [],
  currentActivoId: null,
  reemplazoCtx: { comboId: null, tipo: null, activoIdActual: null },
  asignWizard: { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null },
  // Usuario autenticado: se completa con la respuesta de POST /api/auth/login
  // { id, nombre, correo, rol, area, dni }
  currentUser: null
};

/** Limpia los datos cargados (al cerrar sesión). */
export function resetState() {
  Object.assign(state, {
    activos: [], usuarios: [], combos: [], asignaciones: [], correos: [], reportes: [],
    currentActivoId: null,
    reemplazoCtx: { comboId: null, tipo: null, activoIdActual: null },
    asignWizard: { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null },
    currentUser: null
  });
}
