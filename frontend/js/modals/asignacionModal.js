/* ============================================================
   ASSET TI — MODAL WIZARD DE ASIGNACIONES (ASIGNACION MODAL MODULE)
   ============================================================ */

import { state } from '../state.js';
import { ApiClient } from '../api.js';
import { areaIcon, tipoIcon, badgeEstado } from '../utils/helpers.js';

export class AsignacionModal {
  static initWizard() {
    state.asignWizard = { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null };
    this.step(1);
    const allAreas = [...new Set(state.usuarios.map(u => u.area).filter(Boolean))];
    const grid = document.getElementById('area-cards-grid');
    if (grid) {
      grid.innerHTML = allAreas.map(a => `
        <div class="sel-card card-area" data-area="${a}">
          <span class="sc-icon">${areaIcon(a)}</span><span class="sc-name">${a}</span>
          <span class="sc-sub">${state.usuarios.filter(u => u.area === a && u.estado === 'Activo').length} usuario(s)</span>
        </div>`).join('');
    }
    const btnNext1 = document.getElementById('btn-step1-next');
    if (btnNext1) btnNext1.disabled = true;
    const fecha = document.getElementById('as-fecha');
    if (fecha) fecha.value = new Date().toISOString().split('T')[0];
  }

  static selectArea(nombre, cardEl) {
    document.querySelectorAll('#area-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    if (cardEl) cardEl.classList.add('selected');
    state.asignWizard.areaNombre = nombre;
    const btnNext1 = document.getElementById('btn-step1-next');
    if (btnNext1) btnNext1.disabled = false;
  }

  static selectUsuario(nombre, cardEl) {
    document.querySelectorAll('#usuario-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    if (cardEl) cardEl.classList.add('selected');
    state.asignWizard.usuarioNombre = nombre;
    const btnNext2 = document.getElementById('btn-step2-next');
    if (btnNext2) btnNext2.disabled = false;
  }

  static selectActivo(id, cardEl) {
    document.querySelectorAll('#activo-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    if (cardEl) cardEl.classList.add('selected');
    state.asignWizard.activoId = id;
    const btnNext3 = document.getElementById('btn-step3-next');
    if (btnNext3) btnNext3.disabled = false;
  }

  static step(n) {
    [1, 2, 3, 4].forEach(i => {
      const panel = document.getElementById('asign-step-' + i);
      if (panel) panel.classList.toggle('hidden', i !== n);
      const ind = document.getElementById('step-ind-' + i);
      if (ind) {
        ind.classList.remove('active', 'done');
        if (i === n) ind.classList.add('active'); else if (i < n) ind.classList.add('done');
      }
    });

    if (n === 2) {
      const lbl = document.getElementById('area-seleccionada-label');
      if (lbl) lbl.textContent = state.asignWizard.areaNombre;
      const us = state.usuarios.filter(u => u.area === state.asignWizard.areaNombre && u.estado === 'Activo');
      const grid = document.getElementById('usuario-cards-grid');
      if (grid) {
        grid.innerHTML = us.length ? us.map(u => `
          <div class="sel-card card-user${state.asignWizard.usuarioNombre === `${u.nombre} ${u.apellido}` ? ' selected' : ''}" data-usuario="${u.nombre} ${u.apellido}">
            <span class="sc-icon" style="width:36px;height:36px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#fff;margin:0 auto 6px;">${u.nombre[0]}${u.apellido[0]}</span>
            <span class="sc-name">${u.nombre} ${u.apellido}</span><span class="sc-sub">${u.rol}</span>
          </div>`).join('') : '<p style="color:var(--text3);font-size:13px;padding:12px;grid-column:1/-1;">Sin usuarios en esta área</p>';
      }
      const btnNext2 = document.getElementById('btn-step2-next');
      if (btnNext2) btnNext2.disabled = !state.asignWizard.usuarioNombre;
    }

    if (n === 3) {
      const lbl = document.getElementById('usuario-seleccionado-label');
      if (lbl) lbl.textContent = state.asignWizard.usuarioNombre;
      const searchInput = document.getElementById('as-buscar-activo');
      if (searchInput) searchInput.value = '';
      this.renderActivosCards('');
      const btnNext3 = document.getElementById('btn-step3-next');
      if (btnNext3) btnNext3.disabled = !state.asignWizard.activoId;
    }

    if (n === 4) {
      const ac = state.activos.find(x => x.id === state.asignWizard.activoId);
      const resumen = document.getElementById('asign-resumen');
      if (resumen) {
        resumen.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px;">
            <div><span style="color:var(--text2);font-size:11px;display:block;">Área</span><strong>${state.asignWizard.areaNombre}</strong></div>
            <div><span style="color:var(--text2);font-size:11px;display:block;">Colaborador</span><strong>${state.asignWizard.usuarioNombre}</strong></div>
            <div><span style="color:var(--text2);font-size:11px;display:block;">Activo</span><strong>${ac ? ac.tipo + ' ' + ac.marca + ' ' + ac.modelo : '—'}</strong></div>
            <div><span style="color:var(--text2);font-size:11px;display:block;">Código</span><strong style="font-family:var(--mono)">${ac ? ac.codigo : '—'}</strong></div>
          </div>`;
      }
    }
  }

  static renderActivosCards(q) {
    const libres = state.activos.filter(a => a.estado !== 'Asignado' && a.estado !== 'Dado de baja' && (!q || `${a.tipo}${a.marca}${a.modelo}${a.codigo}`.toLowerCase().includes(q.toLowerCase())));
    const grid = document.getElementById('activo-cards-grid');
    if (grid) {
      grid.innerHTML = libres.length ? libres.map(a => `
        <div class="sel-card card-activo${state.asignWizard.activoId === a.id ? ' selected' : ''}" data-id="${a.id}">
          <span class="sc-icon">${tipoIcon(a.tipo)}</span><span class="sc-name">${a.marca} ${a.modelo}</span>
          <span class="sc-sub">${a.codigo}</span><span class="sc-sub" style="margin-top:4px;">${badgeEstado(a.estado)}</span>
        </div>`).join('') : '<div style="grid-column:1/-1;text-align:center;padding:24px;"><p style="color:var(--text2);">📭 Sin activos disponibles</p></div>';
    }
  }

  static async guardar(onSuccess) {
    const data = {
      activoId: state.asignWizard.activoId,
      usuario: state.asignWizard.usuarioNombre,
      area: state.asignWizard.areaNombre,
      fechaEntrega: document.getElementById('as-fecha').value,
      estado: document.getElementById('as-estado').value,
      obs: document.getElementById('as-obs').value
    };

    try {
      await ApiClient.crearAsignacion(data);
      if (onSuccess) await onSuccess();
    } catch (e) {
      alert('Error en asignación: ' + e.message);
    }
  }

  static async devolver(id, onSuccess) {
    const a = state.asignaciones.find(x => x.id === id);
    if (!a) return;
    if (confirm(`¿Registrar devolución del activo asignado a ${a.usuario}?`)) {
      try {
        await ApiClient.devolverAsignacion(id);
        if (onSuccess) await onSuccess();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
