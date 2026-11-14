/* ============================================================
   ASSET TI — VISTA DE ASIGNACIONES (ASIGNACIONES VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { esc, coincide, deviceCell, personCell, dateCell, emptyRow } from '../utils/helpers.js';

export class AsignacionesView {
  static filtro = '';

  static render(q = AsignacionesView.filtro) {
    AsignacionesView.filtro = q || '';
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('asign-stat-total', state.asignaciones.length);
    set('asign-stat-activas', state.asignaciones.filter(a => a.estado === 'Activa').length);
    set('asign-stat-devueltas', state.asignaciones.filter(a => a.estado === 'Devuelta').length);

    const tbody = document.getElementById('tbody-asignaciones');
    if (!tbody) return;

    const activosPorId = new Map(state.activos.map(a => [a.id, a]));
    // Más recientes primero
    const list = state.asignaciones.filter(a => {
      const ac = activosPorId.get(a.activo_id);
      return coincide(AsignacionesView.filtro, a.num, a.usuario, a.area, a.estado, ac?.codigo, ac?.marca, ac?.modelo);
    }).slice().reverse();

    const rows = list.map(a => {
      const ac = activosPorId.get(a.activo_id);
      return `<tr>
        <td><span class="code-accent" style="font-size:11px">${esc(a.num)}</span></td>
        <td>${ac ? deviceCell(ac) : '<span class="text-muted">Activo eliminado</span>'}</td>
        <td>${personCell(a.usuario, a.area)}</td>
        <td>${dateCell(a.fecha_entrega)}</td>
        <td>${a.fecha_devolucion ? dateCell(a.fecha_devolucion) : '<span class="text-muted">—</span>'}</td>
        <td>${a.estado === 'Activa' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Devuelta</span>'}</td>
        <td class="actions"><div class="btn-group">
          <button class="btn btn-sm btn-success btn-acta-entrega" data-id="${a.id}" title="Acta de entrega">📄 Entrega</button>
          ${a.estado === 'Devuelta' ? `<button class="btn btn-sm btn-blue btn-acta-devolucion" data-id="${a.id}" title="Acta de devolución">↩️ Devolución</button>` : ''}
          ${a.estado === 'Activa' ? `<button class="btn btn-sm btn-danger btn-devolver-asig" data-id="${a.id}">✔ Devolver</button>` : ''}
        </div></td>
      </tr>`;
    }).join('');

    tbody.innerHTML = rows || emptyRow(7, AsignacionesView.filtro ? 'Sin resultados para la búsqueda' : 'Sin asignaciones registradas');
  }
}
