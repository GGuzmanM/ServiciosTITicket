/* ============================================================
   ASSET TI — VISTA DE COMBOS DE EQUIPO (COMBOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon, badgeEstado } from '../utils/helpers.js';

export class CombosView {
  static render(filtro = null) {
    const lista = filtro || state.combos;
    const container = document.getElementById('combos-container');
    if (!container) return;

    if (!lista.length) {
      container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text3);">📦 Sin combos registrados. Crea el primero.</div>';
      return;
    }

    const comboComponentesTipo = {
      'PC': ['Desktop / CPU', 'Monitor', 'Teclado', 'Mouse', 'Lector de códigos'],
      'Laptop': ['Laptop', 'Cargador', 'Mouse']
    };
    const compRequerido = { 'PC': { 0: true, 1: true, 2: true, 3: true, 4: false }, 'Laptop': { 0: true, 1: true, 2: false } };

    container.innerHTML = lista.map(c => {
      const tiposEsperados = comboComponentesTipo[c.tipo] || [];
      const compRows = tiposEsperados.map((tipoComp, idx) => {
        const comp = c.componentes ? c.componentes.find(x => x.tipo === tipoComp) : null;
        const activo = comp && comp.activo_id ? state.activos.find(a => a.id === comp.activo_id) : null;
        const esReq = (compRequerido[c.tipo] || {})[idx] !== false;
        let estadoLabel = '<span class="badge badge-gray">Sin asignar</span>';
        let acciones = '';
        if (activo) {
          estadoLabel = badgeEstado(activo.estado);
          if (activo.estado === 'En mantenimiento' || activo.estado === 'Dado de baja') {
            acciones = `<button class="btn btn-warn btn-sm btn-reemplazar-combo" data-combo-id="${c.id}" data-tipo="${tipoComp}">🔄 Reemplazar</button>`;
          }
        }
        return `<div class="comp-row">
          <span class="comp-tipo">${tipoIcon(tipoComp)}</span>
          <div class="comp-info">
            <strong>${tipoComp}${esReq ? ' <span style="color:var(--danger);font-size:10px;">*</span>' : ''}</strong>
            <span>${activo ? activo.marca + ' ' + activo.modelo + ' — ' + activo.codigo : 'No asignado'}</span>
          </div>
          <span class="comp-badge">${estadoLabel}</span>
          ${acciones}
        </div>`;
      }).join('');

      return `<div class="combo-card">
        <div class="combo-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="combo-id">${c.id}</span>
            <span class="combo-tag">${c.tipo === 'PC' ? '🖥️ PC Completo' : '💻 Laptop'}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--text2);">${c.usuario || 'Sin asignar'} — ${c.area}</span>
            <button class="btn btn-sm btn-danger btn-eliminar-combo" data-id="${c.id}">🗑️</button>
          </div>
        </div>
        ${compRows}
      </div>`;
    }).join('');
  }
}
