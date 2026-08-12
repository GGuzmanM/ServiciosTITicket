/* ============================================================
   ASSET TI — MODAL REGISTRAR INCIDENCIA (INCIDENCIA MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';

export class IncidenciaModal {
  static init() {
    const desc = document.getElementById('i-desc');
    if (desc) desc.value = '';
    const activo = document.getElementById('i-activo');
    if (activo) activo.value = '';
    const usuario = document.getElementById('i-usuario');
    if (usuario) usuario.value = state.currentUser ? state.currentUser.nombre : 'Super Admin';
  }

  static async guardar(onSuccess) {
    const data = {
      tipo: document.getElementById('i-tipo').value,
      desc: document.getElementById('i-desc').value,
      activo: document.getElementById('i-activo').value,
      usuario: document.getElementById('i-usuario').value
    };

    try {
      await ApiClient.crearReporte(data);
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error enviando incidencia: ' + e.message);
    }
  }

  static async cambiarEstado(id, onSuccess) {
    try {
      await ApiClient.cambiarEstadoReporte(id);
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert(e.message);
    }
  }

  static async eliminar(id, onSuccess) {
    if (confirm('¿Eliminar este reporte?')) {
      try {
        await ApiClient.eliminarReporte(id);
        if (onSuccess) await onSuccess();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
