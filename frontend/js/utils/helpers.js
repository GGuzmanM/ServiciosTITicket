/* ============================================================
   ASSET TI — UTILIDADES, FORMATEADORES E ICONOS (HELPERS MODULE)
   ============================================================ */

/** Escapa texto antes de insertarlo con innerHTML (previene XSS con datos de la BD). */
export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

/** Estructura oficial de combos (espejo de COMBO_ESTRUCTURA en backend/src/services/combo_service.py). */
export const COMBO_ESTRUCTURA = {
  PC: [
    { tipo: 'Desktop / CPU', requerido: true }, { tipo: 'Monitor', requerido: true },
    { tipo: 'Teclado', requerido: true }, { tipo: 'Mouse', requerido: true },
    { tipo: 'Lector de códigos', requerido: false }
  ],
  Laptop: [
    { tipo: 'Laptop', requerido: true }, { tipo: 'Cargador', requerido: true }, { tipo: 'Mouse', requerido: false }
  ]
};

export const TIPOS_CON_PWD = ['Laptop', 'Desktop / CPU', 'Teléfono móvil'];

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Filtro de texto genérico: true si algún campo contiene la consulta (sin distinguir mayúsculas). */
export function coincide(q, ...campos) {
  if (!q) return true;
  const needle = q.trim().toLowerCase();
  return campos.some(c => String(c ?? '').toLowerCase().includes(needle));
}

/**
 * Validación de formularios en el cliente.
 * reglas: [{ id, label, required, pattern, message, minLength }]
 * Marca los campos inválidos y devuelve el primer mensaje de error, o null si todo es válido.
 */
export function validarForm(reglas) {
  let primerError = null;
  for (const r of reglas) {
    const el = document.getElementById(r.id);
    if (!el) continue;
    const val = (el.value || '').trim();
    let err = null;
    if (r.required && !val) err = `El campo "${r.label}" es obligatorio.`;
    else if (val && r.minLength && val.length < r.minLength) err = r.message || `"${r.label}" debe tener al menos ${r.minLength} caracteres.`;
    else if (val && r.pattern && !r.pattern.test(val)) err = r.message || `El campo "${r.label}" no tiene un formato válido.`;
    el.classList.toggle('input-invalid', !!err);
    if (err && !primerError) { primerError = err; el.focus(); }
  }
  return primerError;
}

export const AREAS_LISTA =['Sistemas', 'Contabilidad', 'Gerencia', 'Ventas', 'RRHH', 'Marketing', 'Logística', 'Soporte'];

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
  return `<span class="badge badge-gray">${esc(e)}</span>`;
}

export function rolBadge(r) {
  if (r === 'Super Admin') return '<span class="role-pill role-superadmin">Super Admin</span>';
  if (r === 'Administrador') return '<span class="role-pill role-admin">Administrador</span>';
  return '<span class="role-pill role-user">Usuario</span>';
}

export function badgePrioridad(p) {
  if (p === 'Alta' || p === 'Crítica') return `<span class="badge badge-red">${esc(p)}</span>`;
  if (p === 'Media') return `<span class="badge badge-warn">${esc(p)}</span>`;
  return `<span class="badge badge-gray">${esc(p)}</span>`;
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

/* ── Componentes de celda reutilizables (estilo opcion.html) ── */

const AVATAR_TINTS = ['tint-blue', 'tint-green', 'tint-purple', 'tint-warn', 'tint-red'];
const TIPO_TINT = {
  'Laptop': 'tint-blue', 'Desktop / CPU': 'tint-blue', 'Servidor': 'tint-blue', 'Monitor': 'tint-purple',
  'Teléfono móvil': 'tint-warn', 'Impresora': 'tint-gray', 'Switch': 'tint-green', 'Router': 'tint-green', 'UPS': 'tint-red'
};

export function iniciales(nombre) {
  return String(nombre || '?').split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
}

/** Color estable por nombre, para que cada persona tenga siempre el mismo avatar. */
export function avatarTint(nombre) {
  let h = 0;
  for (const ch of String(nombre || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TINTS[h % AVATAR_TINTS.length];
}

/** Ícono + marca/modelo + código de un activo. */
export function deviceCell(a, extra = '') {
  return `<div class="cell-device">
    <div class="cell-ico ${TIPO_TINT[a.tipo] || 'tint-gray'}">${tipoIcon(a.tipo)}</div>
    <div style="min-width:0">
      <div class="cell-main">${esc(a.marca)} ${esc(a.modelo)}</div>
      <div class="cell-meta"><span class="code-tag">${esc(a.codigo)}</span><span>· ${esc(a.tipo)}</span>${extra}</div>
    </div>
  </div>`;
}

/** Avatar con iniciales + nombre + subtítulo (área, rol...). */
export function personCell(nombre, sub = '', size = 'xs') {
  if (!nombre) return '<span class="text-muted">—</span>';
  return `<div class="cell-person">
    <div class="avatar-${size} ${avatarTint(nombre)}">${esc(iniciales(nombre))}</div>
    <div><span class="cell-main" style="display:block">${esc(nombre)}</span>${sub ? `<span class="cell-sub">${esc(sub)}</span>` : ''}</div>
  </div>`;
}

/** Fecha ISO + texto relativo ("Hace 3 días"). */
export function dateCell(iso) {
  if (!iso) return '<span class="text-muted">—</span>';
  const d = new Date(`${iso}T12:00:00`);
  if (isNaN(d)) return `<span class="date-cell">${esc(iso)}</span>`;
  const dias = Math.round((Date.now() - d.getTime()) / 86400000);
  const rel = dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : dias < 30 ? `Hace ${dias} días`
    : d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  return `<div class="date-cell">${esc(iso)}<small>${esc(rel)}</small></div>`;
}

/** Fila vacía uniforme para tablas. */
export function emptyRow(cols, texto) {
  return `<tr class="empty-row"><td colspan="${cols}">${esc(texto)}</td></tr>`;
}
