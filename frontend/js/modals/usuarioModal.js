/* ============================================================
   ASSET TI — MODAL CREAR USUARIO (USUARIO MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { AREAS_LISTA, areaIcon, validarForm, EMAIL_RE } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

const REGLAS = [
  { id: 'u-nombre', label: 'Nombre', required: true },
  { id: 'u-apellido', label: 'Apellido', required: true },
  { id: 'u-correo', label: 'Correo de sistema', pattern: EMAIL_RE },
  { id: 'u-dni', label: 'DNI', pattern: /^\d{8}$/, message: 'El DNI debe tener exactamente 8 dígitos.' },
  { id: 'u-area', label: 'Área', required: true },
  { id: 'u-pwd', label: 'Contraseña inicial', required: true, minLength: 4 }
];

const $ = (id) => document.getElementById(id);

export class UsuarioModal {
  static poblarAreaSelect(selectId = 'u-area') {
    const sel = $(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">— Seleccionar área —</option>' + AREAS_LISTA.map(a => `<option value="${a}">${areaIcon(a)} ${a}</option>`).join('');
  }

  static prepararNuevo() {
    this.poblarAreaSelect('u-area');
    ['u-nombre', 'u-apellido', 'u-correo', 'u-dni', 'u-pwd'].forEach(id => { if ($(id)) $(id).value = ''; });
    $('u-rol').value = 'Usuario';
    REGLAS.forEach(r => $(r.id)?.classList.remove('input-invalid'));
  }

  static async guardar(onSuccess) {
    const error = validarForm(REGLAS);
    if (error) { Notify.warning(error, { title: 'Revisa el formulario' }); return; }

    const data = {
      nombre: $('u-nombre').value.trim(),
      apellido: $('u-apellido').value.trim(),
      correo: $('u-correo').value.trim(), // vacío => el backend lo genera (inicial + apellido)
      dni: $('u-dni').value.trim(),
      rol: $('u-rol').value,
      area: $('u-area').value,
      pwd: $('u-pwd').value
    };

    try {
      const u = await ApiClient.crearUsuario(data);
      Notify.success(`${u.nombre} ${u.apellido} puede ingresar con ${u.correo}.`, { title: 'Usuario creado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo crear el usuario' });
    }
  }

  static async eliminar(id, onSuccess) {
    const u = state.usuarios.find(x => x.id === id);
    if (state.currentUser && state.currentUser.id === id) {
      Notify.warning('No puedes eliminar tu propio usuario mientras tienes la sesión iniciada.', { title: 'Acción no permitida' });
      return;
    }
    const ok = await Notify.confirm({ title: `¿Eliminar a ${u ? `${u.nombre} ${u.apellido}` : 'este usuario'}?`, message: 'Perderá el acceso al sistema. Esta acción no se puede deshacer.', confirmText: 'Eliminar usuario', danger: true });
    if (!ok) return;
    try {
      await ApiClient.eliminarUsuario(id);
      Notify.success(`${u ? `${u.nombre} ${u.apellido}` : 'El usuario'} fue eliminado.`, { title: 'Usuario eliminado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo eliminar' });
    }
  }
}
