/* ============================================================
   ASSET TI — MODAL NUEVO TICKET DE SOPORTE (INCIDENCIA MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { validarForm, esc, badgePrioridad } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';
import { puede } from '../utils/permisos.js';

const REGLAS = [
  { id: 'i-desc', label: 'Descripción', required: true, minLength: 10, message: 'Describe el problema con al menos 10 caracteres.' }
];

// Espejo de PRIORIDAD_POR_TIPO del backend (solo para la vista previa; el servidor decide)
const PRIORIDAD_POR_TIPO = {
  'Hardware': 'Alta', 'Software': 'Media', 'Red / Conectividad': 'Alta', 'Periféricos': 'Baja',
  'Seguridad': 'Crítica', 'Acceso / Credenciales': 'Alta', 'Correo electrónico': 'Media', 'Otro': 'Baja'
};

const $ = (id) => document.getElementById(id);
const numTicket = (id) => `#${String(id).padStart(3, '0')}`;

export class IncidenciaModal {
  static init() {
    const yo = state.currentUser ? state.currentUser.nombre : '';
    $('i-tipo').value = 'Hardware';
    $('i-desc').value = '';
    $('i-desc').classList.remove('input-invalid');
    this.actualizarContador();
    this.actualizarPrioridad();

    // Equipo relacionado: el Usuario solo ve sus equipos; los administradores, todo el inventario
    $('i-activo').innerHTML = '<option value="">— Ninguno / no aplica —</option>' +
      state.activos.map(a => `<option value="${esc(a.codigo)}">${esc(a.codigo)} · ${esc(a.marca)} ${esc(a.modelo)}</option>`).join('');

    // Reportado por: un administrador puede registrar el ticket a nombre de otro colaborador
    const sel = $('i-usuario');
    if (puede('tickets.a_nombre_de')) {
      const nombres = state.usuarios.filter(u => u.estado === 'Activo').map(u => `${u.nombre} ${u.apellido}`);
      if (!nombres.includes(yo)) nombres.unshift(yo);
      sel.innerHTML = nombres.map(n => `<option value="${esc(n)}"${n === yo ? ' selected' : ''}>${esc(n)}${n === yo ? ' (yo)' : ''}</option>`).join('');
      sel.disabled = false;
    } else {
      sel.innerHTML = `<option value="${esc(yo)}">${esc(yo)}</option>`;
      sel.disabled = true;
    }
  }

  static actualizarPrioridad() {
    const p = PRIORIDAD_POR_TIPO[$('i-tipo').value] || 'Media';
    const box = $('i-prioridad');
    if (box) box.innerHTML = `${badgePrioridad(p)}<small>se asigna según el tipo</small>`;
  }

  static actualizarContador() {
    const c = $('i-desc-count');
    if (c) c.textContent = $('i-desc').value.length;
  }

  static async guardar(onSuccess) {
    const error = validarForm(REGLAS);
    if (error) { Notify.warning(error, { title: 'Revisa el formulario' }); return; }

    const data = {
      tipo: $('i-tipo').value,
      desc: $('i-desc').value.trim(),
      activo: $('i-activo').value,
      usuario: $('i-usuario').value // el backend lo ignora si el rol es Usuario
    };

    try {
      const r = await ApiClient.crearReporte(data);
      Notify.success(`Ticket ${numTicket(r.id)} creado con prioridad ${r.prioridad}. TI lo atenderá pronto.`, { title: 'Ticket enviado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo enviar el ticket' });
    }
  }

  static async cambiarEstado(id, onSuccess) {
    const r = state.reportes.find(x => x.id === id);
    const num = numTicket(id);
    if (r && r.estado === 'En proceso') {
      const ok = await Notify.confirm({ title: `¿Marcar el ticket ${num} como resuelto?`, message: 'El ticket se cerrará y el usuario verá la fecha de resolución.', confirmText: 'Marcar resuelto' });
      if (!ok) return;
    }
    try {
      const act = await ApiClient.cambiarEstadoReporte(id);
      if (act.estado === 'Resuelto') Notify.success(`El ticket ${num} quedó resuelto.`, { title: 'Ticket resuelto' });
      else Notify.info(`Tomaste el ticket ${num}. Quedó "En proceso" a tu nombre.`, { title: 'Ticket en atención' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo cambiar el estado' });
    }
  }

  static async eliminar(id, onSuccess) {
    const ok = await Notify.confirm({ title: `¿Eliminar el ticket ${numTicket(id)}?`, message: 'Esta acción no se puede deshacer.', confirmText: 'Eliminar', danger: true });
    if (!ok) return;
    try {
      await ApiClient.eliminarReporte(id);
      Notify.success('El ticket fue eliminado.', { title: 'Ticket eliminado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo eliminar' });
    }
  }
}
