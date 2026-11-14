/* ============================================================
   ASSET TI — VISTA DE PERFIL DE USUARIO (PERFIL VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { rolBadge, esc, iniciales, deviceCell, badgeEstado } from '../utils/helpers.js';

export class PerfilView {
  static render() {
    const user = state.currentUser;
    if (!user) return;
    const mis = state.activos.filter(a => a.asignado === user.nombre);

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('perfil-nombre', user.nombre);
    set('perfil-correo', user.correo);
    set('perfil-avatar', iniciales(user.nombre));
    set('perfil-area', user.area || '—');
    set('perfil-dni', user.dni || '—');
    set('perfil-count', mis.length);
    const pRol = document.getElementById('perfil-rol');
    if (pRol) pRol.innerHTML = rolBadge(user.rol);

    const container = document.getElementById('perfil-activos');
    if (container) {
      container.innerHTML = mis.length
        ? mis.map(a => `<div class="assign-card" style="justify-content:space-between">${deviceCell(a, ` <span>· S/N ${esc(a.serie)}</span>`)}${badgeEstado(a.estado)}</div>`).join('')
        : '<div class="empty-state"><div class="empty-ico">💼</div><strong>Sin equipos a tu cargo</strong>Cuando se te asigne un activo aparecerá aquí.</div>';
    }
  }
}
