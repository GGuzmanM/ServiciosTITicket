/* ============================================================
   ASSET TI — UTILIDADES, FORMATEADORES E ICONOS (HELPERS MODULE)
   ============================================================ */

export const AREAS_LISTA = ['Sistemas', 'Contabilidad', 'Gerencia', 'Ventas', 'RRHH', 'Marketing', 'Logística', 'Soporte'];

const areaIcons = { Systems: '🖥️', Sistemas: '🖥️', Contabilidad: '📊', Gerencia: '👔', Ventas: '📈', RRHH: '👥', Marketing: '📣', Logística: '📦', Soporte: '🔧' };
const tipoIcons = { 'Laptop': '💻', 'Desktop / CPU': '🖥️', 'Monitor': '🖥', 'Teclado': '⌨️', 'Mouse': '🖱️', 'Impresora': '🖨️', 'Teléfono móvil': '📱', 'Switch': '🔌', 'Router': '📡', 'UPS': '🔋', 'Servidor': '🗄️', 'Cargador': '🔌', 'Lector de códigos': '📷', 'Otro': '📦' };

export function areaIcon(a) {
  return areaIcons[a] || '🏢';
}

export function tipoIcon(t) {
  return tipoIcons[t] || '📦';
}

export function badgeEstado(e) {
  if (e === 'Asignado') return '<span class="badge badge-green">Asignado</span>';
  if (e === 'Disponible') return '<span class="badge badge-blue">Disponible</span>';
  if (e === 'En mantenimiento') return '<span class="badge badge-warn">Mantenimiento</span>';
  if (e === 'Dado de baja') return '<span class="badge badge-red">Baja</span>';
  return `<span class="badge badge-gray">${e}</span>`;
}

export function rolBadge(r) {
  if (r === 'Super Admin') return '<span class="role-pill role-superadmin">Super Admin</span>';
  if (r === 'Administrador') return '<span class="role-pill role-admin">Administrador</span>';
  return '<span class="role-pill role-user">Usuario</span>';
}

export function badgePrioridad(p) {
  if (p === 'Alta' || p === 'Crítica') return `<span class="badge badge-red">${p}</span>`;
  if (p === 'Media') return `<span class="badge badge-warn">${p}</span>`;
  return `<span class="badge badge-gray">${p}</span>`;
}

export function badgeEstadoR(e) {
  if (e === 'Resuelto') return '<span class="badge badge-green">Resuelto</span>';
  if (e === 'En proceso') return '<span class="badge badge-blue">En proceso</span>';
  return '<span class="badge badge-warn">Abierto</span>';
}

export function togglePwd(inputId, btnEl) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.type = el.type === 'password' ? 'text' : 'password';
  if (btnEl) btnEl.textContent = el.type === 'password' ? '👁' : '🙈';
}
