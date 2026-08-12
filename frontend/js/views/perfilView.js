/* ============================================================
   ASSET TI — VISTA DE PERFIL DE USUARIO (PERFIL VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon, rolBadge } from '../utils/helpers.js';

export class PerfilView {
  static render() {
    const usuarioNombre = state.currentUser ? state.currentUser.nombre : 'Super Admin';
    const mis = state.activos.filter(a => a.asignado === usuarioNombre);
    const container = document.getElementById('perfil-activos');
    
    if (container) {
      container.innerHTML = mis.length ? mis.map(a => `
        <div class="assign-card">
          <span class="assign-icon">${tipoIcon(a.tipo)}</span>
          <div class="assign-info">
            <strong>${a.tipo} — ${a.marca} ${a.modelo}</strong>
            <span>Código: ${a.codigo} | S/N: ${a.serie}</span>
          </div>
        </div>`).join('') : '<p class="text-muted text-sm">Sin activos asignados actualmente.</p>';
    }

    const pNombre = document.getElementById('perfil-nombre');
    const pCorreo = document.getElementById('perfil-correo');
    const pRol = document.getElementById('perfil-rol');
    
    if (pNombre && state.currentUser) pNombre.textContent = state.currentUser.nombre;
    if (pCorreo && state.currentUser) pCorreo.textContent = state.currentUser.correo;
    if (pRol && state.currentUser) pRol.innerHTML = rolBadge(state.currentUser.rol);
  }
}
