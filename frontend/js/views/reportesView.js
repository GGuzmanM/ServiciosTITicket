/* ============================================================
   ASSET TI — VISTA DE REPORTES / INCIDENCIAS (REPORTES VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { badgePrioridad, badgeEstadoR } from '../utils/helpers.js';

export class ReportesView {
  static render() {
    const tbody = document.getElementById('tbody-reportes');
    if (!tbody) return;

    const rows = state.reportes.map(r => `
      <tr>
        <td style="font-family:var(--mono);font-size:12px">#${String(r.id).padStart(3, '0')}</td>
        <td>${r.usuario}</td>
        <td><span class="badge badge-gray">${r.tipo}</span></td>
        <td style="max-width:200px;white-space:normal">${r.descripcion}</td>
        <td>${badgePrioridad(r.prioridad)}</td>
        <td>${badgeEstadoR(r.estado)}</td>
        <td style="font-size:12px;color:var(--text2)">${r.fecha}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-success btn-resolver-reporte" data-id="${r.id}">✅ Resolver</button>
          <button class="btn btn-sm btn-danger btn-eliminar-reporte" data-id="${r.id}">🗑️</button>
        </div></td>
      </tr>`).join('');

    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin reportes</td></tr>';
    
    const badgeReportes = document.getElementById('badge-reportes');
    if (badgeReportes) {
      badgeReportes.textContent = state.reportes.filter(r => r.estado === 'Abierto').length;
    }
  }
}
