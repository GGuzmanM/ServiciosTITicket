/* ============================================================
   ASSET TI — ESTADO GLOBAL DE LA APLICACIÓN (STATE MODULE)
   ============================================================ */

export const state = {
  activos: [],
  usuarios: [],
  combos: [],
  asignaciones: [],
  correos: [],
  reportes: [],
  currentActivoId: null,
  currentUserId: null,
  reemplazoCtx: { comboId: null, tipo: null, activoIdActual: null },
  asignWizard: { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null },
  currentUser: {
    nombre: 'Super Admin',
    correo: 'admin@pymcourier.pe',
    rol: 'Super Admin'
  }
};
