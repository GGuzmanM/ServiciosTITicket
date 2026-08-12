/* ============================================================
   ASSET TI — VISTA DE ACTIVOS TI (ACTIVOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon, badgeEstado } from '../utils/helpers.js';

export class ActivosView {
  static render(data = null) {
    const list = data || state.activos;
    const tbody = document.getElementById('tbody-activos');
    if (!tbody) return;

    const rows = list.map(a => {
      const comboLabel = a.combo_id ? `<span class="badge badge-purple">${a.combo_id}</span>` : '<span style="color:var(--text3)">—</span>';
      const needsReplace = (a.estado === 'En mantenimiento' || a.estado === 'Dado de baja') && a.combo_id;
      return `<tr>
        <td><span style="font-family:var(--mono);font-size:12px;color:var(--accent)">${a.codigo}</span></td>
        <td>${tipoIcon(a.tipo)} ${a.tipo}</td>
        <td>${a.marca} ${a.modelo}</td>
        <td style="font-family:var(--mono);font-size:11px">${a.serie}</td>
        <td>${comboLabel}</td>
        <td>${badgeEstado(a.estado)}${needsReplace ? ` <button class="btn btn-warn btn-sm btn-reemplazar-comp" data-id="${a.id}" style="margin-left:4px;">🔄</button>` : ''}</td>
        <td>${a.asignado || '<span class="text-muted">—</span>'}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-blue btn-ver-historial" data-id="${a.id}">🕐 Historial</button>
          <button class="btn btn-sm btn-editar-activo" data-id="${a.id}">✏️</button>
          <button class="btn btn-sm btn-danger btn-eliminar-activo" data-id="${a.id}">🗑️</button>
        </div></td>
      </tr>`;
    }).join('');

    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin activos</td></tr>';
  }
}
