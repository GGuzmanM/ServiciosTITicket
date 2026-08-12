/* ============================================================
   ASSET TI — MODAL CREAR CORREO (CORREO MODAL MODULE)
   ============================================================ */

import { ApiClient } from '../api.js';

export class CorreoModal {
  static async guardar(onSuccess) {
    const data = {
      correo: document.getElementById('c-correo').value,
      tipo: document.getElementById('c-tipo').value,
      asignado: document.getElementById('c-asignado').value,
      area: document.getElementById('c-area').value,
      pwd: document.getElementById('c-pwd').value
    };

    try {
      await ApiClient.crearCorreo(data);
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error guardando correo: ' + e.message);
    }
  }

  static async eliminar(id, onSuccess) {
    if (confirm('¿Eliminar este correo?')) {
      try {
        await ApiClient.eliminarCorreo(id);
        if (onSuccess) await onSuccess();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
