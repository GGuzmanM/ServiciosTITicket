/* ============================================================
   ASSET TI — MODAL CREAR COMBO (COMBO MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { tipoIcon, esc, COMBO_ESTRUCTURA } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

const $ = (id) => document.getElementById(id);

export class ComboModal {
  static poblarUsuarios() {
    const sel = $('combo-usuario');
    if (sel) {
      const activos = state.usuarios.filter(u => u.estado === 'Activo');
      sel.innerHTML = '<option value="">— Sin asignar —</option>' + activos.map(u => {
        const nombre = `${u.nombre} ${u.apellido}`;
        return `<option value="${esc(nombre)}">${esc(nombre)} — ${esc(u.area)}</option>`;
      }).join('');
    }
    const obs = $('combo-obs');
    if (obs) obs.value = '';
    this.renderComponentesForm();
  }

  static renderComponentesForm() {
    const comboTipo = $('combo-tipo');
    if (!comboTipo) return;
    const estructura = COMBO_ESTRUCTURA[comboTipo.value] || [];

    const container = $('combo-componentes-form');
    if (container) {
      container.innerHTML = estructura.map(({ tipo: t, requerido }) => {
        const disponibles = state.activos.filter(a => a.tipo === t && a.estado === 'Disponible' && !a.combo_id);
        const aviso = requerido && !disponibles.length
          ? '<span style="color:var(--danger);font-size:11px;display:block;margin-top:4px;">No hay activos disponibles de este tipo. Registra uno primero.</span>'
          : '';
        return `<div class="form-group" style="margin-bottom:10px;">
          <label>${tipoIcon(t)} ${esc(t)}${requerido ? ' <span style="color:var(--danger);">*</span>' : ' <span style="color:var(--text3);font-size:10px;">(opcional)</span>'}</label>
          <select class="select combo-comp-select" data-tipo="${esc(t)}" data-req="${requerido ? 1 : 0}">
            <option value="">— Sin asignar —</option>
            ${disponibles.map(a => `<option value="${a.id}">${esc(a.marca)} ${esc(a.modelo)} (${esc(a.codigo)})</option>`).join('')}
          </select>
          ${aviso}
        </div>`;
      }).join('');
    }
  }

  static async guardar(onSuccess) {
    const tipo = $('combo-tipo').value;
    const usuario = $('combo-usuario').value;
    const obs = $('combo-obs').value.trim();

    const componentes = [];
    const faltantes = [];
    document.querySelectorAll('.combo-comp-select').forEach(sel => {
      const activoId = parseInt(sel.value) || null;
      const requerido = sel.dataset.req === '1';
      sel.classList.toggle('input-invalid', requerido && !activoId);
      if (requerido && !activoId) faltantes.push(sel.dataset.tipo);
      componentes.push({ tipo: sel.dataset.tipo, activoId, requerido });
    });

    // Un único mensaje con todos los faltantes (antes se mostraba un alert por cada uno)
    if (faltantes.length) {
      Notify.warning(`Faltan componentes requeridos: ${faltantes.join(', ')}.`, { title: 'Revisa el formulario' });
      return;
    }

    try {
      // El área la determina el backend a partir del colaborador
      const combo = await ApiClient.crearCombo({ tipo, usuario, obs, componentes });
      Notify.success(`${combo.id}${usuario ? ` asignado a ${usuario}` : ''}.`, { title: 'Combo creado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo crear el combo' });
    }
  }

  static async eliminar(id, onSuccess) {
    const ok = await Notify.confirm({ title: `¿Eliminar el combo ${id}?`, message: 'Sus componentes quedarán libres en el inventario.', confirmText: 'Eliminar combo', danger: true });
    if (!ok) return;
    try {
      await ApiClient.eliminarCombo(id);
      Notify.success(`${id} eliminado. Sus componentes quedaron libres.`, { title: 'Combo eliminado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo eliminar el combo' });
    }
  }
}
