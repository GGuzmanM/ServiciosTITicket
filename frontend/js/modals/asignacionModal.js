/* ============================================================
   ASSET TI — MODAL WIZARD DE ASIGNACIONES (ASIGNACION MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { areaIcon, tipoIcon, badgeEstado, esc, coincide } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

const $ = (id) => document.getElementById(id);

function hoyLocal() {
  // toISOString usa UTC y puede adelantar un día por la noche en Perú (UTC-5)
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

export class AsignacionModal {
  static initWizard() {
    state.asignWizard = { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null };
    this.step(1);
    const activos = state.usuarios.filter(u => u.estado === 'Activo');
    const allAreas = [...new Set(activos.map(u => u.area).filter(Boolean))];
    const grid = $('area-cards-grid');
    if (grid) {
      grid.innerHTML = allAreas.length ? allAreas.map(a => `
        <div class="sel-card card-area" data-area="${esc(a)}">
          <span class="sc-icon">${areaIcon(a)}</span><span class="sc-name">${esc(a)}</span>
          <span class="sc-sub">${activos.filter(u => u.area === a).length} usuario(s)</span>
        </div>`).join('') : '<p style="color:var(--text3);font-size:13px;padding:12px;grid-column:1/-1;">No hay colaboradores activos registrados.</p>';
    }
    const btnNext1 = $('btn-step1-next');
    if (btnNext1) btnNext1.disabled = true;
    const fecha = $('as-fecha');
    if (fecha) { fecha.value = hoyLocal(); fecha.max = hoyLocal(); }
    const obs = $('as-obs');
    if (obs) obs.value = '';
  }

  static selectArea(nombre, cardEl) {
    document.querySelectorAll('#area-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    if (cardEl) cardEl.classList.add('selected');
    // Cambiar de área invalida el colaborador elegido anteriormente
    if (state.asignWizard.areaNombre !== nombre) state.asignWizard.usuarioNombre = null;
    state.asignWizard.areaNombre = nombre;
    const btnNext1 = $('btn-step1-next');
    if (btnNext1) btnNext1.disabled = false;
  }

  static selectUsuario(nombre, cardEl) {
    document.querySelectorAll('#usuario-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    if (cardEl) cardEl.classList.add('selected');
    state.asignWizard.usuarioNombre = nombre;
    const btnNext2 = $('btn-step2-next');
    if (btnNext2) btnNext2.disabled = false;
  }

  static selectActivo(id, cardEl) {
    document.querySelectorAll('#activo-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    if (cardEl) cardEl.classList.add('selected');
    state.asignWizard.activoId = id;
    const btnNext3 = $('btn-step3-next');
    if (btnNext3) btnNext3.disabled = false;
  }

  static step(n) {
    // No permitir saltar pasos sin completar los anteriores
    const w = state.asignWizard;
    if ((n >= 2 && !w.areaNombre) || (n >= 3 && !w.usuarioNombre) || (n >= 4 && !w.activoId)) n = 1;

    [1, 2, 3, 4].forEach(i => {
      const panel = $('asign-step-' + i);
      if (panel) panel.classList.toggle('hidden', i !== n);
      const ind = $('step-ind-' + i);
      if (ind) {
        ind.classList.remove('active', 'done');
        if (i === n) ind.classList.add('active'); else if (i < n) ind.classList.add('done');
      }
    });

    if (n === 2) {
      const lbl = $('area-seleccionada-label');
      if (lbl) lbl.textContent = w.areaNombre;
      const us = state.usuarios.filter(u => u.area === w.areaNombre && u.estado === 'Activo');
      const grid = $('usuario-cards-grid');
      if (grid) {
        grid.innerHTML = us.length ? us.map(u => {
          const nombre = `${u.nombre} ${u.apellido}`;
          return `
          <div class="sel-card card-user${w.usuarioNombre === nombre ? ' selected' : ''}" data-usuario="${esc(nombre)}">
            <span class="sc-icon" style="width:36px;height:36px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#fff;margin:0 auto 6px;">${esc((u.nombre[0] || '') + (u.apellido[0] || ''))}</span>
            <span class="sc-name">${esc(nombre)}</span><span class="sc-sub">${esc(u.rol)}</span>
          </div>`;
        }).join('') : '<p style="color:var(--text3);font-size:13px;padding:12px;grid-column:1/-1;">Sin usuarios en esta área</p>';
      }
      const btnNext2 = $('btn-step2-next');
      if (btnNext2) btnNext2.disabled = !w.usuarioNombre;
    }

    if (n === 3) {
      const lbl = $('usuario-seleccionado-label');
      if (lbl) lbl.textContent = w.usuarioNombre;
      const searchInput = $('as-buscar-activo');
      if (searchInput) searchInput.value = '';
      this.renderActivosCards('');
      const btnNext3 = $('btn-step3-next');
      if (btnNext3) btnNext3.disabled = !w.activoId;
    }

    if (n === 4) {
      const ac = state.activos.find(x => x.id === w.activoId);
      const resumen = $('asign-resumen');
      if (resumen) {
        resumen.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px;">
            <div><span style="color:var(--text2);font-size:11px;display:block;">Área</span><strong>${esc(w.areaNombre)}</strong></div>
            <div><span style="color:var(--text2);font-size:11px;display:block;">Colaborador</span><strong>${esc(w.usuarioNombre)}</strong></div>
            <div><span style="color:var(--text2);font-size:11px;display:block;">Activo</span><strong>${ac ? esc(`${ac.tipo} ${ac.marca} ${ac.modelo}`) : '—'}</strong></div>
            <div><span style="color:var(--text2);font-size:11px;display:block;">Código</span><strong style="font-family:var(--mono)">${ac ? esc(ac.codigo) : '—'}</strong></div>
          </div>`;
      }
    }
  }

  static renderActivosCards(q) {
    // Solo activos realmente disponibles: ni mantenimiento, ni baja, ni dentro de un combo
    const libres = state.activos.filter(a => a.estado === 'Disponible' && !a.combo_id && coincide(q, a.tipo, a.marca, a.modelo, a.codigo, a.serie));
    const grid = $('activo-cards-grid');
    if (grid) {
      grid.innerHTML = libres.length ? libres.map(a => `
        <div class="sel-card card-activo${state.asignWizard.activoId === a.id ? ' selected' : ''}" data-id="${a.id}">
          <span class="sc-icon">${tipoIcon(a.tipo)}</span><span class="sc-name">${esc(a.marca)} ${esc(a.modelo)}</span>
          <span class="sc-sub">${esc(a.codigo)}</span><span class="sc-sub" style="margin-top:4px;">${badgeEstado(a.estado)}</span>
        </div>`).join('') : '<div style="grid-column:1/-1;text-align:center;padding:24px;"><p style="color:var(--text2);">📭 Sin activos disponibles</p></div>';
    }
  }

  static async guardar(onSuccess) {
    const { activoId, usuarioNombre, areaNombre } = state.asignWizard;
    if (!activoId || !usuarioNombre || !areaNombre) {
      Notify.warning('Completa los pasos de área, colaborador y activo.', { title: 'Revisa el formulario' });
      return;
    }
    const fechaEl = $('as-fecha');
    if (!fechaEl.value) { Notify.warning('Indica la fecha de entrega.', { title: 'Revisa el formulario' }); fechaEl.focus(); return; }
    if (fechaEl.value > hoyLocal()) { Notify.warning('La fecha de entrega no puede ser futura.', { title: 'Revisa el formulario' }); fechaEl.focus(); return; }

    const data = {
      activoId,
      usuario: usuarioNombre,
      area: areaNombre,
      fechaEntrega: fechaEl.value,
      obs: $('as-obs').value.trim()
    };

    try {
      const asig = await ApiClient.crearAsignacion(data);
      Notify.success(`Acta ${asig.num} para ${usuarioNombre}. Ya puedes imprimirla desde la tabla.`, { title: 'Asignación registrada' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo registrar la asignación' });
    }
  }

  static async devolver(id, onSuccess) {
    const a = state.asignaciones.find(x => x.id === id);
    if (!a || a.estado !== 'Activa') return;
    const ok = await Notify.confirm({ title: '¿Registrar devolución?', message: `El activo asignado a ${a.usuario} (acta ${a.num}) volverá al inventario.`, confirmText: 'Registrar devolución' });
    if (!ok) return;
    try {
      await ApiClient.devolverAsignacion(id);
      Notify.success(`Acta ${a.num} cerrada. El equipo quedó libre.`, { title: 'Devolución registrada' });
      if (onSuccess) await onSuccess();
    } catch (e) {
      Notify.error(e.message, { title: 'No se pudo registrar la devolución' });
    }
  }
}
