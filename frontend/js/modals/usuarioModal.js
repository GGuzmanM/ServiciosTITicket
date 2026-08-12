/* ============================================================
   ASSET TI — MODAL CREAR USUARIO (USUARIO MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { AREAS_LISTA, areaIcon } from '../utils/helpers.js';

export class UsuarioModal {
  static poblarAreaSelect(selectId = 'u-area') {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">— Seleccionar área —</option>' + AREAS_LISTA.map(a => `<option value="${a}">${areaIcon(a)} ${a}</option>`).join('');
  }

  static async guardar(onSuccess) {
    const data = {
      nombre: document.getElementById('u-nombre').value,
      apellido: document.getElementById('u-apellido').value,
      correo: document.getElementById('u-correo').value,
      dni: document.getElementById('u-dni') ? document.getElementById('u-dni').value : '',
      rol: document.getElementById('u-rol').value,
      area: document.getElementById('u-area').value,
      pwd: document.getElementById('u-pwd').value
    };

    try {
      await ApiClient.crearUsuario(data);
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error guardando usuario: ' + e.message);
    }
  }

  static async eliminar(id, onSuccess) {
    if (confirm('¿Eliminar este usuario?')) {
      try {
        await ApiClient.eliminarUsuario(id);
        if (onSuccess) await onSuccess();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
