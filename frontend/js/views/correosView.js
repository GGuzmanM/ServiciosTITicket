/* ============================================================
   ASSET TI — VISTA DE CORREOS CORPORATIVOS (CORREOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';

export class CorreosView {
  static render(data = null) {
    const list = data || state.correos;
    const tbody = document.getElementById('tbody-correos');
    if (!tbody) return;

    const rows = list.map(c => `
      <tr>
        <td><strong>${c.correo}</strong></td>
        <td>${c.tipo === 'Outlook' ? '🔵' : '🔴'} ${c.tipo}</td>
        <td>${c.asignado}</td>
        <td>${c.area}</td>
        <td><div class="pwd-field" style="max-width:160px;">
          <input type="password" value="${c.pwd}" id="pwd-${c.id}" class="input" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
          <button class="pwd-toggle" data-toggle-pwd="pwd-${c.id}">👁</button>
        </div></td>
        <td><span class="badge badge-green">${c.estado}</span></td>
        <td><button class="btn btn-sm btn-danger btn-eliminar-correo" data-id="${c.id}">🗑️</button></td>
      </tr>`).join('');

    tbody.innerHTML = rows || '<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:24px;">Sin correos</td></tr>';
  }
}
