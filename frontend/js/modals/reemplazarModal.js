/* ============================================================
   ASSET TI — MODAL REEMPLAZAR COMPONENTE (REEMPLAZAR MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { tipoIcon, badgeEstado } from '../utils/helpers.js';

export class ReemplazarModal {
  static abrirPorActivo(activoId, openModalFn) {
    const a = state.activos.find(x => x.id === activoId);
    if (!a || !a.combo_id) return;
    this.abrirPorCombo(a.combo_id, a.tipo, openModalFn);
  }

  static abrirPorCombo(comboId, tipo, openModalFn) {
    const c = state.combos.find(x => x.id === comboId);
    if (!c) return;
    const comp = c.componentes ? c.componentes.find(x => x.tipo === tipo) : null;
    const activoActual = comp && comp.activo_id ? state.activos.find(a => a.id === comp.activo_id) : null;
    state.reemplazoCtx = { comboId, tipo, activoIdActual: comp ? comp.activo_id : null };

    const info = document.getElementById('reemplazar-info');
    if (info) {
      info.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;">
          <div><span style="color:var(--text2);font-size:11px">Combo</span><br><strong>${comboId}</strong></div>
          <div><span style="color:var(--text2);font-size:11px">Tipo de componente</span><br><strong>${tipoIcon(tipo)} ${tipo}</strong></div>
          <div style="grid-column:1/-1"><span style="color:var(--text2);font-size:11px">Activo actual</span><br>
            <strong>${activoActual ? activoActual.codigo + ' — ' + activoActual.marca + ' ' + activoActual.modelo : 'Sin asignar'}</strong>
            ${activoActual ? ' ' + badgeEstado(activoActual.estado) : ''}
          </div>
        </div>`;
    }

    const disponibles = state.activos.filter(a => a.tipo === tipo && a.estado === 'Disponible' && !a.combo_id);
    const sel = document.getElementById('reemplazar-select');
    if (sel) {
      sel.innerHTML = '<option value="">— Seleccionar reemplazo —</option>' +
        disponibles.map(a => `<option value="${a.id}">${a.marca} ${a.modelo} (${a.codigo})</option>`).join('');
    }

    const motivoInput = document.getElementById('reemplazar-motivo');
    if (motivoInput) motivoInput.value = '';

    if (openModalFn) openModalFn('modal-reemplazar-comp');
  }

  static async confirmar(onSuccess) {
    const nuevoId = parseInt(document.getElementById('reemplazar-select').value);
    const motivo = document.getElementById('reemplazar-motivo').value || 'Sin especificar';
    if (!nuevoId) { alert('Selecciona un activo de reemplazo.'); return; }

    const { comboId, tipo } = state.reemplazoCtx;
    try {
      await ApiClient.reemplazarComponente({ comboId, tipo, nuevoActivoId: nuevoId, motivo });
      alert('✅ Reemplazo realizado y registrado en la base de datos.');
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error en reemplazo: ' + e.message);
    }
  }
}
