/* ============================================================
   ASSET TI — MODAL REGISTRAR/EDITAR ACTIVO (ACTIVO MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { badgeEstado } from '../utils/helpers.js';

export class ActivoModal {
  static async prepararNuevo() {
    state.currentActivoId = null;
    const title = document.getElementById('modal-activo-title');
    if (title) title.textContent = '➕ Registrar activo';
    const tipoEl = document.getElementById('a-tipo');
    if (tipoEl) tipoEl.value = 'Laptop';
    
    document.getElementById('a-marca').value = '';
    document.getElementById('a-modelo').value = '';
    document.getElementById('a-serie').value = '';
    document.getElementById('a-estado').value = 'Disponible';
    document.getElementById('a-obs').value = '';
    document.getElementById('a-pwd').value = '';

    await this.generarCodigoAuto();
  }

  static async generarCodigoAuto() {
    const tipoEl = document.getElementById('a-tipo');
    if (!tipoEl) return;
    const tipo = tipoEl.value;
    try {
      const res = await ApiClient.getCodigoAuto(tipo);
      const codigoEl = document.getElementById('a-codigo');
      if (codigoEl) codigoEl.value = res.codigo;
    } catch (e) {
      console.error(e);
    }
    const tiposConPwd = ['Laptop', 'Desktop / CPU', 'Teléfono móvil'];
    const pwdGroup = document.getElementById('a-pwd-group');
    if (pwdGroup) pwdGroup.style.display = tiposConPwd.includes(tipo) ? '' : 'none';
  }

  static async guardar(onSuccess) {
    const tipo = document.getElementById('a-tipo').value;
    const data = {
      tipo,
      codigo: document.getElementById('a-codigo').value,
      marca: document.getElementById('a-marca').value || 'Sin marca',
      modelo: document.getElementById('a-modelo').value || 'Sin modelo',
      serie: document.getElementById('a-serie').value || 'N/A',
      estado: document.getElementById('a-estado').value,
      obs: document.getElementById('a-obs').value,
      pwd: document.getElementById('a-pwd').value || ''
    };

    try {
      if (state.currentActivoId) {
        await ApiClient.actualizarActivo(state.currentActivoId, data);
        state.currentActivoId = null;
      } else {
        await ApiClient.crearActivo(data);
      }
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error guardando activo: ' + e.message);
    }
  }

  static async editar(id, openModalFn) {
    const a = state.activos.find(x => x.id === id);
    if (!a) return;
    state.currentActivoId = id;
    
    const title = document.getElementById('modal-activo-title');
    if (title) title.textContent = '✏️ Editar activo';

    document.getElementById('a-tipo').value = a.tipo;
    document.getElementById('a-codigo').value = a.codigo;
    document.getElementById('a-marca').value = a.marca;
    document.getElementById('a-modelo').value = a.modelo;
    document.getElementById('a-serie').value = a.serie;
    document.getElementById('a-estado').value = a.estado;
    document.getElementById('a-obs').value = a.obs || '';

    const tiposConPwd = ['Laptop', 'Desktop / CPU', 'Teléfono móvil'];
    const pwdGroup = document.getElementById('a-pwd-group');
    if (pwdGroup) {
      if (tiposConPwd.includes(a.tipo)) {
        pwdGroup.style.display = '';
        document.getElementById('a-pwd').value = a.pwd || '';
      } else {
        pwdGroup.style.display = 'none';
        document.getElementById('a-pwd').value = '';
      }
    }
    if (openModalFn) openModalFn('modal-nuevo-activo');
  }

  static async eliminar(id, onSuccess) {
    if (confirm('¿Eliminar este activo?')) {
      try {
        await ApiClient.eliminarActivo(id);
        if (onSuccess) await onSuccess();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
