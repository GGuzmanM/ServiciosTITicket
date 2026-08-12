/* ============================================================
   ASSET TI — VISTA DE HOME / DASHBOARD (HOME VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon } from '../utils/helpers.js';

export class HomeView {
  static render() {
    const hsTotal = document.getElementById('hs-total');
    const hsAsig = document.getElementById('hs-asig');
    const hsDisp = document.getElementById('hs-disp');
    const hsInc = document.getElementById('hs-inc');

    if (hsTotal) hsTotal.textContent = state.activos.length;
    if (hsAsig) hsAsig.textContent = state.activos.filter(a => a.estado === 'Asignado').length;
    if (hsDisp) hsDisp.textContent = state.activos.filter(a => a.estado === 'Disponible').length;
    if (hsInc) hsInc.textContent = state.reportes.filter(r => r.estado === 'Abierto').length;

    const ult = state.asignaciones.slice(-5).reverse();
    const tbody = document.getElementById('home-asig-tbody');
    if (tbody) {
      tbody.innerHTML = ult.map(a => {
        const ac = state.activos.find(x => x.id === a.activo_id);
        return `<tr>
          <td>${ac ? tipoIcon(ac.tipo) + ' ' + ac.marca + ' ' + ac.modelo : '—'}</td>
          <td>${a.usuario}</td>
          <td style="font-size:12px">${a.fecha_entrega}</td>
          <td>${a.estado === 'Activa' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Devuelta</span>'}</td>
        </tr>`;
      }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text3);padding:16px;">Sin asignaciones</td></tr>';
    }
  }
}
