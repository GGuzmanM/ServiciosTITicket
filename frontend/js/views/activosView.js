/* ============================================================
   ASSET TI — VISTA DE ACTIVOS TI (ACTIVOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { badgeEstado, esc, coincide, deviceCell, personCell, emptyRow } from '../utils/helpers.js';

export class ActivosView {
  static filtro = '';

  static render(q = ActivosView.filtro) {
    ActivosView.filtro = q || '';
    const tbody = document.getElementById('tbody-activos');
    if (!tbody) return;

    const list = state.activos.filter(a =>
      coincide(ActivosView.filtro, a.codigo, a.tipo, a.marca, a.modelo, a.serie, a.asignado, a.combo_id, a.estado));

    const rows = list.map(a => {
      const comboLabel = a.combo_id ? `<span class="badge badge-purple">${esc(a.combo_id)}</span>` : '<span class="text-muted">—</span>';
      const needsReplace = (a.estado === 'En mantenimiento' || a.estado === 'Dado de baja') && a.combo_id;
      return `<tr>
        <td>${deviceCell(a)}</td>
        <td><span class="mono" style="font-size:11px">${esc(a.serie)}</span></td>
        <td>${comboLabel}</td>
        <td><div style="display:flex;align-items:center;gap:6px">${badgeEstado(a.estado)}${needsReplace ? `<button class="btn btn-warn btn-sm btn-reemplazar-comp" data-id="${a.id}" title="Reemplazar en el combo">🔄</button>` : ''}</div></td>
        <td>${personCell(a.asignado, a.area)}</td>
        <td class="actions"><div class="btn-group">
          <button class="btn btn-sm btn-blue btn-ver-historial" data-id="${a.id}">🕐 Historial</button>
          <button class="btn btn-sm btn-editar-activo" data-id="${a.id}" title="Editar">✏️</button>
          <button class="btn btn-sm btn-danger btn-eliminar-activo" data-id="${a.id}" title="Eliminar">🗑️</button>
        </div></td>
      </tr>`;
    }).join('');

    tbody.innerHTML = rows || emptyRow(6, ActivosView.filtro ? 'Sin resultados para la búsqueda' : 'Sin activos registrados');

    const foot = document.getElementById('activos-foot');
    if (foot) foot.textContent = ActivosView.filtro
      ? `Mostrando ${list.length} de ${state.activos.length} activos`
      : `${state.activos.length} activos en inventario`;
  }
}
