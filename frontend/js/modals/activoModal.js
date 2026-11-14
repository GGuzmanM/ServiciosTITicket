/* ============================================================
   ASSET TI — MODAL REGISTRAR/EDITAR ACTIVO (ACTIVO MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { TIPOS_CON_PWD, validarForm } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

const REGLAS = [
  { id: 'a-marca', label: 'Marca', required: true },
  { id: 'a-modelo', label: 'Modelo', required: true },
  { id: 'a-serie', label: 'N° de serie', required: true }
];

const $ = (id) => document.getElementById(id);

export class ActivoModal {
  static limpiarErrores() {
    REGLAS.forEach(r => $(r.id)?.classList.remove('input-invalid'));
  }

  static togglePwdGroup(tipo) {
    const pwdGroup = $('a-pwd-group');
    if (pwdGroup) pwdGroup.style.display = TIPOS_CON_PWD.includes(tipo) ? '' : 'none';
  }

  static async prepararNuevo() {
    state.currentActivoId = null;
    this.limpiarErrores();
    $('modal-activo-title').textContent = '➕ Registrar activo';
    $('a-tipo').value = 'Laptop';
    $('a-tipo').disabled = false;
    ['a-marca', 'a-modelo', 'a-serie', 'a-obs', 'a-pwd'].forEach(id => { $(id).value = ''; });
    $('a-estado').value = 'Disponible';
    await this.generarCodigoAuto();
  }

  static async generarCodigoAuto() {
    const tipo = $('a-tipo')?.value;
    if (!tipo) return;
    this.togglePwdGroup(tipo);
    if (state.currentActivoId) return; // al editar el código no cambia
    try {
      const res = await ApiClient.getCodigoAuto(tipo);
      $('a-codigo').value = res.codigo;
    } catch (e) {
      console.error(e);
    }
  }

  static async guardar(onSuccess) {
    const error = validarForm(REGLAS);
    if (error) { Notify.warning(error, { title: 'Revisa el formulario' }); return; }

    const tipo = $('a-tipo').value;
    const data = {
      tipo,
      marca: $('a-marca').value.trim(),
      modelo: $('a-modelo').value.trim(),
      serie: $('a-serie').value.trim(),
      estado: $('a-estado').value,
      obs: $('a-obs').value.trim(),
      pwd: TIPOS_CON_PWD.includes(tipo) ? $('a-pwd').value : ''
    };

    try {
      if (state.currentActivoId) {
        const act = await ApiClient.actualizarActivo(state.currentActivoId, data);
        state.currentActivoId = null;
        Notify.success(`${act.codigo} — ${act.marca} ${act.modelo}`, { title: 'Activo actualizado' });
      } else {
        const nuevo = await ApiClient.crearActivo(data);
        Notify.success(`Se registró con el código ${nuevo.codigo}.`, { title: 'Activo registrado' });
      }
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo guardar el activo' });
    }
  }

  static editar(id, openModalFn) {
    const a = state.activos.find(x => x.id === id);
    if (!a) return;
    state.currentActivoId = id;
    this.limpiarErrores();

    $('modal-activo-title').textContent = '✏️ Editar activo';
    $('a-tipo').value = a.tipo;
    // Un activo dentro de un combo no puede cambiar de tipo
    $('a-tipo').disabled = !!a.combo_id;
    $('a-codigo').value = a.codigo;
    $('a-marca').value = a.marca;
    $('a-modelo').value = a.modelo;
    $('a-serie').value = a.serie;
    $('a-estado').value = a.estado;
    $('a-obs').value = a.obs || '';
    $('a-pwd').value = TIPOS_CON_PWD.includes(a.tipo) ? (a.pwd || '') : '';
    this.togglePwdGroup(a.tipo);

    if (openModalFn) openModalFn('modal-nuevo-activo');
  }

  static async eliminar(id, onSuccess) {
    const a = state.activos.find(x => x.id === id);
    const ok = await Notify.confirm({ title: `¿Eliminar el activo ${a ? a.codigo : ''}?`, message: 'Esta acción no se puede deshacer.', confirmText: 'Eliminar', danger: true });
    if (!ok) return;
    try {
      await ApiClient.eliminarActivo(id);
      Notify.success(`${a ? a.codigo : 'El activo'} fue eliminado del inventario.`, { title: 'Activo eliminado' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo eliminar' });
    }
  }
}
