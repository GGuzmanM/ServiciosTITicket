/* ============================================================
   ASSET TI — VISTA DE USUARIOS DEL SISTEMA (USUARIOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { rolBadge } from '../utils/helpers.js';

export class UsuariosView {
  static render() {
    const tbody = document.getElementById('tbody-usuarios');
    if (!tbody) return;

    const rows = state.usuarios.map(u => {
      const nombreComp = `${u.nombre} ${u.apellido}`;
      const asig = state.activos.filter(a => a.asignado === nombreComp).length;
      return `<tr>
        <td><div style="display:flex;align-items:center;gap:10px;">
          <div style="width:32px;height:32px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;">${u.nombre[0]}${u.apellido[0]}</div>
          <strong>${nombreComp}</strong></div></td>
        <td style="font-family:var(--mono);font-size:12px;color:var(--accent)">${u.dni || '—'}</td>
        <td style="font-family:var(--mono);font-size:12px;color:var(--text2)">${u.correo}</td>
        <td>
          <div class="pwd-field" style="max-width:160px;">
            <input type="password" value="${u.pwd || ''}" id="upwd-${u.id}" class="input" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
            <button class="pwd-toggle" data-toggle-pwd="upwd-${u.id}">👁</button>
          </div>
        </td>
        <td>${rolBadge(u.rol)}</td>
        <td>${u.area}</td>
        <td style="font-family:var(--mono);font-size:12px">${asig} activo${asig !== 1 ? 's' : ''}</td>
        <td><span class="badge badge-green">${u.estado}</span></td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-danger btn-eliminar-usuario" data-id="${u.id}">🗑️</button>
        </div></td>
      </tr>`;
    }).join('');

    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin usuarios</td></tr>';
  }
}
