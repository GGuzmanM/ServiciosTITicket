/* ============================================================
   ASSET TI — MODAL CREAR COMBO (COMBO MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { tipoIcon } from '../utils/helpers.js';

export class ComboModal {
  static poblarUsuarios() {
    const sel = document.getElementById('combo-usuario');
    if (sel) {
      sel.innerHTML = '<option value="">— Sin asignar —</option>' + state.usuarios.map(u => `<option value="${u.nombre} ${u.apellido}">${u.nombre} ${u.apellido} — ${u.area}</option>`).join('');
    }
    this.renderComponentesForm();
  }

  static renderComponentesForm() {
    const comboComponentesTipo = {
      'PC': ['Desktop / CPU', 'Monitor', 'Teclado', 'Mouse', 'Lector de códigos'],
      'Laptop': ['Laptop', 'Cargador', 'Mouse']
    };
    const compRequerido = { 'PC': { 0: true, 1: true, 2: true, 3: true, 4: false }, 'Laptop': { 0: true, 1: true, 2: false } };
    
    const comboTipo = document.getElementById('combo-tipo');
    if (!comboTipo) return;
    const tipo = comboTipo.value;
    const tipos = comboComponentesTipo[tipo] || [];
    const req = compRequerido[tipo] || {};

    const container = document.getElementById('combo-componentes-form');
    if (container) {
      container.innerHTML = tipos.map((t, i) => {
        const disponibles = state.activos.filter(a => a.tipo === t && a.estado === 'Disponible' && !a.combo_id);
        const esReq = req[i] !== false;
        return `<div class="form-group" style="margin-bottom:10px;">
          <label>${tipoIcon(t)} ${t}${esReq ? ' <span style="color:var(--danger);">*</span>' : ' <span style="color:var(--text3);font-size:10px;">(opcional)</span>'}</label>
          <select class="select combo-comp-select" data-tipo="${t}" data-req="${esReq ? 1 : 0}">
            <option value="">— Sin asignar —</option>
            ${disponibles.map(a => `<option value="${a.id}">${a.marca} ${a.modelo} (${a.codigo})</option>`).join('')}
          </select>
        </div>`;
      }).join('');
    }
  }

  static async guardar(onSuccess) {
    const tipo = document.getElementById('combo-tipo').value;
    const usuario = document.getElementById('combo-usuario').value;
    const obs = document.getElementById('combo-obs').value;
    const u = state.usuarios.find(x => `${x.nombre} ${x.apellido}` === usuario);
    const area = u ? u.area : '';

    const selects = document.querySelectorAll('.combo-comp-select');
    const componentes = [];
    let valid = true;

    selects.forEach(sel => {
      const t = sel.dataset.tipo;
      const isReq = sel.dataset.req === "1";
      const activoId = parseInt(sel.value) || null;
      if (isReq && !activoId) {
        alert(`El componente "${t}" es requerido.`);
        valid = false;
      }
      componentes.push({ tipo: t, activoId, requerido: isReq });
    });

    if (!valid) return;

    try {
      await ApiClient.crearCombo({ tipo, usuario, area, obs, componentes });
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error creando combo: ' + e.message);
    }
  }

  static async eliminar(id, onSuccess) {
    if (confirm(`¿Eliminar combo ${id}? Los activos quedarán disponibles.`)) {
      try {
        await ApiClient.eliminarCombo(id);
        if (onSuccess) await onSuccess();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
