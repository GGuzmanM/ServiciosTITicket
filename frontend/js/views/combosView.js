/* ============================================================
   ASSET TI — VISTA DE COMBOS DE EQUIPO (COMBOS VIEW MODULE)
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon, badgeEstado, esc, coincide, COMBO_ESTRUCTURA } from '../utils/helpers.js';

export class CombosView {
  static filtro = '';

  static render(q = CombosView.filtro) {
    CombosView.filtro = q || '';
    const container = document.getElementById('combos-container');
    if (!container) return;

    const lista = state.combos.filter(c => coincide(CombosView.filtro, c.id, c.usuario, c.area, c.tipo));

    if (!lista.length) {
      container.innerHTML = CombosView.filtro
        ? '<div style="text-align:center;padding:40px;color:var(--text3);">🔍 Sin resultados para la búsqueda.</div>'
        : '<div style="text-align:center;padding:40px;color:var(--text3);">📦 Sin combos registrados. Crea el primero.</div>';
      return;
    }

    const activosPorId = new Map(state.activos.map(a => [a.id, a]));

    container.innerHTML = lista.map(c => {
      const compRows = (COMBO_ESTRUCTURA[c.tipo] || []).map(({ tipo: tipoComp, requerido }) => {
        const comp = (c.componentes || []).find(x => x.tipo === tipoComp);
        const activo = comp && comp.activo_id ? activosPorId.get(comp.activo_id) : null;
        let estadoLabel = '<span class="badge badge-gray">Sin asignar</span>';
        let acciones = '';
        if (activo) {
          estadoLabel = badgeEstado(activo.estado);
          if (activo.estado === 'En mantenimiento' || activo.estado === 'Dado de baja') {
            acciones = `<button class="btn btn-warn btn-sm btn-reemplazar-combo" data-combo-id="${esc(c.id)}" data-tipo="${esc(tipoComp)}">🔄 Reemplazar</button>`;
          }
        } else {
          acciones = `<button class="btn btn-sm btn-reemplazar-combo" data-combo-id="${esc(c.id)}" data-tipo="${esc(tipoComp)}">➕ Asignar</button>`;
        }
        return `<div class="comp-row">
          <span class="comp-tipo">${tipoIcon(tipoComp)}</span>
          <div class="comp-info">
            <strong>${esc(tipoComp)}${requerido ? ' <span style="color:var(--danger);font-size:10px;">*</span>' : ''}</strong>
            <span>${activo ? `${esc(activo.marca)} ${esc(activo.modelo)} — ${esc(activo.codigo)}` : 'No asignado'}</span>
          </div>
          <span class="comp-badge">${estadoLabel}</span>
          ${acciones}
        </div>`;
      }).join('');

      return `<div class="combo-card">
        <div class="combo-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="combo-id">${esc(c.id)}</span>
            <span class="combo-tag">${c.tipo === 'PC' ? '🖥️ PC Completo' : '💻 Laptop'}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--text2);">${esc(c.usuario || 'Sin asignar')} — ${esc(c.area || '—')}</span>
            <button class="btn btn-sm btn-danger btn-eliminar-combo" data-id="${esc(c.id)}" title="Eliminar combo">🗑️</button>
          </div>
        </div>
        ${compRows}
      </div>`;
    }).join('');
  }
}
