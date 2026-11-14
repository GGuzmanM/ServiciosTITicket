/* ============================================================
   ASSET TI — PERMISOS POR ROL (CLIENTE)
   Espejo de las reglas del backend (backend/src/utils/auth.py).
   El backend es quien realmente protege los datos; aquí solo se
   decide qué menús, páginas y botones mostrar.
   ============================================================ */

import { state } from '../state.js';

export const ROLES = { SUPER: 'Super Admin', ADMIN: 'Administrador', USUARIO: 'Usuario' };

const TODAS = ['home', 'activos', 'asignaciones', 'combos', 'correos', 'reportes', 'perfil', 'usuarios'];

const PAGINAS = {
  [ROLES.SUPER]: TODAS,
  [ROLES.ADMIN]: TODAS,
  [ROLES.USUARIO]: ['home', 'reportes', 'perfil']
};

// Acciones que cambian datos, por rol
const ACCIONES = {
  [ROLES.SUPER]: ['inventario.gestionar', 'tickets.atender', 'tickets.eliminar', 'tickets.a_nombre_de', 'usuarios.ver', 'usuarios.gestionar'],
  [ROLES.ADMIN]: ['inventario.gestionar', 'tickets.atender', 'tickets.eliminar', 'tickets.a_nombre_de', 'usuarios.ver'],
  [ROLES.USUARIO]: []
};

export function rolActual() {
  return state.currentUser ? state.currentUser.rol : null;
}

export function esAdmin() {
  const r = rolActual();
  return r === ROLES.SUPER || r === ROLES.ADMIN;
}

export function puedeVer(pagina) {
  return (PAGINAS[rolActual()] || []).includes(pagina);
}

export function puede(accion) {
  return (ACCIONES[rolActual()] || []).includes(accion);
}

/** Qué colecciones debe pedir el cliente según el rol (evita 403 innecesarios). */
export function datosPermitidos() {
  if (esAdmin()) return ['activos', 'usuarios', 'combos', 'asignaciones', 'correos', 'reportes'];
  return ['activos', 'reportes']; // un Usuario recibe solo SUS activos y SUS tickets
}
