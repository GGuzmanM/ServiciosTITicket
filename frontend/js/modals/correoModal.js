/* ============================================================
   ASSET TI — MODAL CREAR CORREO (CORREO MODAL MODULE)
   ============================================================ */

import { ApiClient } from '../api.js';
import { validarForm, EMAIL_RE } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

const REGLAS = [
  { id: 'c-correo', label: 'Dirección de correo', required: true, pattern: EMAIL_RE },
  { id: 'c-asignado', label: 'Asignado a', required: true },
  { id: 'c-area', label: 'Área', required: true },
  { id: 'c-pwd', label: 'Contraseña', required: true }
];

const $ = (id) => document.getElementById(id);

export class CorreoModal {
  static prepararNuevo() {
    ['c-correo', 'c-asignado', 'c-area', 'c-pwd'].forEach(id => { $(id).value = ''; $(id).classList.remove('input-invalid'); });
    $('c-tipo').value = 'Outlook';
  }

  static async guardar(onSuccess) {
    const error = validarForm(REGLAS);
    if (error) { Notify.warning(error, { title: 'Revisa el formulario' }); return; }

    const data = {
      correo: $('c-correo').value.trim(),
      tipo: $('c-tipo').value,
      asignado: $('c-asignado').value.trim(),
      area: $('c-area').value.trim(),
      pwd: $('c-pwd').value
    };

    try {
      const c = await ApiClient.crearCorreo(data);
      Notify.success(`${c.correo} asignado a ${c.asignado}.`, { title: 'Correo registrado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo guardar el correo' });
    }
  }

  static async eliminar(id, onSuccess) {
    const ok = await Notify.confirm({ title: '¿Eliminar este correo?', message: 'Se borrará la cuenta y su contraseña del sistema.', confirmText: 'Eliminar', danger: true });
    if (!ok) return;
    try {
      await ApiClient.eliminarCorreo(id);
      Notify.success('La cuenta fue eliminada.', { title: 'Correo eliminado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo eliminar' });
    }
  }
}
