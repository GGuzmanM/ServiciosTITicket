/* ============================================================
   ASSET TI — MODAL HISTORIAL DE ACTIVO (HISTORIAL MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { badgeEstado } from '../utils/helpers.js';

export class HistorialModal {
  static async verHistorial(activoId, openModalFn) {
    const a = state.activos.find(x => x.id === activoId);
    if (!a) return;
    
    const titulo = document.getElementById('historial-titulo');
    if (titulo) titulo.textContent = `🕐 Historial — ${a.tipo} ${a.marca} ${a.modelo}`;

    const info = document.getElementById('historial-activo-info');
    if (info) {
      info.innerHTML = `
        <div style="display:flex;gap:20px;flex-wrap:wrap;">
          <div><span style="color:var(--text2);font-size:11px">Código/Sticker</span><br><strong style="font-family:var(--mono)">${a.codigo}</strong></div>
          <div><span style="color:var(--text2);font-size:11px">Serie</span><br><strong style="font-family:var(--mono)">${a.serie}</strong></div>
          <div><span style="color:var(--text2);font-size:11px">Estado actual</span><br>${badgeEstado(a.estado)}</div>
          <div><span style="color:var(--text2);font-size:11px">Combo actual</span><br><strong>${a.combo_id || '—'}</strong></div>
          <div><span style="color:var(--text2);font-size:11px">Asignado a</span><br><strong>${a.asignado || 'Disponible'}</strong></div>
        </div>`;
    }

    try {
      const hist = await ApiClient.getHistorialActivo(activoId);
      const tbody = document.getElementById('historial-tbody');
      if (tbody) {
        tbody.innerHTML = hist.length ? hist.map(h => `
          <tr>
            <td><span class="badge ${h.evento === 'Asignación' ? 'badge-green' : h.evento === 'Mantenimiento' ? 'badge-warn' : 'badge-red'}">${h.evento}</span></td>
            <td><span style="font-family:var(--mono);font-size:11px">${h.combo_id || '—'}</span></td>
            <td>${h.detalle}</td>
            <td style="font-size:12px">${h.fecha_inicio}</td>
            <td style="font-size:12px">${h.fecha_fin || '<span style="color:var(--text3)">En curso</span>'}</td>
            <td>${badgeEstado(h.estado)}</td>
          </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:16px;">Sin historial registrado</td></tr>';
      }
      if (openModalFn) openModalFn('modal-historial');
    } catch (e) {
      alert('Error obteniendo historial: ' + e.message);
    }
  }
}
