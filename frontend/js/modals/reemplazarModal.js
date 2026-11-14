/* ============================================================
   ASSET TI — MODAL REEMPLAZAR COMPONENTE (REEMPLAZAR MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { tipoIcon, badgeEstado, esc } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

const $ = (id) => document.getElementById(id);

export class ReemplazarModal {
  static abrirPorActivo(activoId, openModalFn) {
    const a = state.activos.find(x => x.id === activoId);
    if (!a || !a.combo_id) return;
    this.abrirPorCombo(a.combo_id, a.tipo, openModalFn);
  }

  static abrirPorCombo(comboId, tipo, openModalFn) {
    const c = state.combos.find(x => x.id === comboId);
    if (!c) return;
    const comp = (c.componentes || []).find(x => x.tipo === tipo);
    const activoActual = comp && comp.activo_id ? state.activos.find(a => a.id === comp.activo_id) : null;
    state.reemplazoCtx = { comboId, tipo, activoIdActual: comp ? comp.activo_id : null };

    const info = $('reemplazar-info');
    if (info) {
      info.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;">
          <div><span style="color:var(--text2);font-size:11px">Combo</span><br><strong>${esc(comboId)}</strong></div>
          <div><span style="color:var(--text2);font-size:11px">Tipo de componente</span><br><strong>${tipoIcon(tipo)} ${esc(tipo)}</strong></div>
          <div style="grid-column:1/-1"><span style="color:var(--text2);font-size:11px">Activo actual</span><br>
            <strong>${activoActual ? `${esc(activoActual.codigo)} — ${esc(activoActual.marca)} ${esc(activoActual.modelo)}` : 'Sin asignar'}</strong>
            ${activoActual ? ' ' + badgeEstado(activoActual.estado) : ''}
          </div>
        </div>`;
    }

    const disponibles = state.activos.filter(a => a.tipo === tipo && a.estado === 'Disponible' && !a.combo_id);
    const sel = $('reemplazar-select');
    if (sel) {
      sel.classList.remove('input-invalid');
      sel.innerHTML = (disponibles.length ? '<option value="">— Seleccionar reemplazo —</option>' : '<option value="">— No hay activos disponibles de este tipo —</option>') +
        disponibles.map(a => `<option value="${a.id}">${esc(a.marca)} ${esc(a.modelo)} (${esc(a.codigo)})</option>`).join('');
    }

    const motivoInput = $('reemplazar-motivo');
    if (motivoInput) motivoInput.value = '';

    if (openModalFn) openModalFn('modal-reemplazar-comp');
  }

  static async confirmar(onSuccess) {
    const sel = $('reemplazar-select');
    const nuevoId = parseInt(sel.value);
    const motivo = $('reemplazar-motivo').value.trim() || 'Sin especificar';
    if (!nuevoId) {
      sel.classList.add('input-invalid');
      Notify.warning('Selecciona un activo de reemplazo.', { title: 'Revisa el formulario' });
      return;
    }

    const { comboId, tipo } = state.reemplazoCtx;
    try {
      await ApiClient.reemplazarComponente({ comboId, tipo, nuevoActivoId: nuevoId, motivo });
      Notify.success(`${tipo} actualizado en ${comboId}. Quedó registrado en el historial.`, { title: 'Componente reemplazado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo reemplazar' });
    }
  }
}
