/* ============================================================
   ASSET TI — VISTA DE CORREOS CORPORATIVOS (CORREOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { esc, personCell, emptyRow } from '../utils/helpers.js';

const TIPO_TINT = { Outlook: 'tint-blue', Gmail: 'tint-red' };

export class CorreosView {
  static render() {
    const tbody = document.getElementById('tbody-correos');
    if (!tbody) return;

    const rows = state.correos.map(c => `
      <tr>
        <td><div class="cell-device">
          <div class="cell-ico ${TIPO_TINT[c.tipo] || 'tint-gray'}">✉️</div>
          <span class="cell-main mono" style="font-size:12px">${esc(c.correo)}</span>
        </div></td>
        <td><span class="role-pill ${c.tipo === 'Outlook' ? 'role-admin' : 'role-user'}">${esc(c.tipo)}</span></td>
        <td>${personCell(c.asignado, c.area)}</td>
        <td><div class="pwd-field" style="max-width:170px;">
          <input type="password" value="${esc(c.pwd)}" id="pwd-${c.id}" class="input mono" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
          <button class="pwd-toggle" data-toggle-pwd="pwd-${c.id}" type="button">👁</button>
        </div></td>
        <td><span class="badge ${c.estado === 'Activo' ? 'badge-green' : 'badge-gray'}">${esc(c.estado)}</span></td>
        <td class="actions"><button class="btn btn-sm btn-danger btn-eliminar-correo" data-id="${c.id}" title="Eliminar">🗑️</button></td>
      </tr>`).join('');

    tbody.innerHTML = rows || emptyRow(6, 'Sin correos registrados');
  }
}
