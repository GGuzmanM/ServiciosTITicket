/* ============================================================
   ASSET TI — VISTA DE ASIGNACIONES (ASIGNACIONES VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon } from '../utils/helpers.js';

export class AsignacionesView {
  static render(data = null) {
    const list = data || state.asignaciones;
    const statTotal = document.getElementById('asign-stat-total');
    const statActivas = document.getElementById('asign-stat-activas');
    const statDevueltas = document.getElementById('asign-stat-devueltas');

    if (statTotal) statTotal.textContent = state.asignaciones.length;
    if (statActivas) statActivas.textContent = state.asignaciones.filter(a => a.estado === 'Activa').length;
    if (statDevueltas) statDevueltas.textContent = state.asignaciones.filter(a => a.estado === 'Devuelta').length;

    const tbody = document.getElementById('tbody-asignaciones');
    if (!tbody) return;

    const rows = list.map(a => {
      const ac = state.activos.find(x => x.id === a.activo_id);
      const nombre = ac ? tipoIcon(ac.tipo) + ' ' + ac.marca + ' ' + ac.modelo : '—';
      const codigo = ac ? ac.codigo : '—';
      return `<tr>
        <td><span style="font-family:var(--mono);font-size:11px;color:var(--accent)">${a.num}</span></td>
        <td>${nombre}</td>
        <td><span style="font-family:var(--mono);font-size:11px">${codigo}</span></td>
        <td><strong>${a.usuario}</strong></td>
        <td style="color:var(--text2)">${a.area}</td>
        <td style="font-size:12px">${a.fecha_entrega}</td>
        <td style="font-size:12px">${a.fecha_devolucion || '<span style="color:var(--text3)">—</span>'}</td>
        <td>${a.estado === 'Activa' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Devuelta</span>'}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-success btn-acta-entrega" data-id="${a.id}">📄 Entrega</button>
          <button class="btn btn-sm btn-blue btn-acta-devolucion" data-id="${a.id}">↩️ Devolución</button>
          ${a.estado === 'Activa' ? `<button class="btn btn-sm btn-danger btn-devolver-asig" data-id="${a.id}">✔ Devolver</button>` : ''}
        </div></td>
      </tr>`;
    }).join('');

    tbody.innerHTML = rows || '<tr><td colspan="9" style="text-align:center;color:var(--text3);padding:24px;">Sin asignaciones</td></tr>';
  }
}
