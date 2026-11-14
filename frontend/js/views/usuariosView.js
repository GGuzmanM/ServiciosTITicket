/* ============================================================
   ASSET TI — VISTA DE USUARIOS DEL SISTEMA (USUARIOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { rolBadge, esc, personCell, emptyRow } from '../utils/helpers.js';
import { puede } from '../utils/permisos.js';

export class UsuariosView {
  static render() {
    const modo = document.getElementById('usr-modo');
    if (modo) modo.textContent = puede('usuarios.gestionar') ? 'Gestión completa' : 'Solo consulta (la gestión es del Super Admin)';

    const tbody = document.getElementById('tbody-usuarios');
    if (!tbody) return;

    // Conteo de activos por colaborador en una sola pasada
    const asignadosPorNombre = state.activos.reduce((m, a) => {
      if (a.asignado) m[a.asignado] = (m[a.asignado] || 0) + 1;
      return m;
    }, {});

    const rows = state.usuarios.map(u => {
      const nombreComp = `${u.nombre} ${u.apellido}`;
      const asig = asignadosPorNombre[nombreComp] || 0;
      return `<tr>
        <td>${personCell(nombreComp, u.area, 'sm')}</td>
        <td><span class="mono" style="font-size:12px">${esc(u.dni || '—')}</span></td>
        <td><span class="mono" style="font-size:12px;color:var(--text2)">${esc(u.correo)}</span></td>
        <td class="solo-super">
          <div class="pwd-field" style="max-width:150px;">
            <input type="password" value="${esc(u.pwd || '')}" id="upwd-${u.id}" class="input mono" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
            <button class="pwd-toggle" data-toggle-pwd="upwd-${u.id}" type="button">👁</button>
          </div>
        </td>
        <td>${rolBadge(u.rol)}</td>
        <td><span class="nav-count" style="font-size:11px;padding:1px 7px">${asig}</span></td>
        <td><span class="badge ${u.estado === 'Activo' ? 'badge-green' : 'badge-gray'}">${esc(u.estado)}</span></td>
        <td class="actions solo-super"><button class="btn btn-sm btn-danger btn-eliminar-usuario" data-id="${u.id}" title="Eliminar">🗑️</button></td>
      </tr>`;
    }).join('');

    tbody.innerHTML = rows || emptyRow(8, 'Sin usuarios registrados');
  }
}
