/* ============================================================
   MÓDULO FRONTEND: ACTIVOS TI E HISTORIAL (ES MODULE)
   ============================================================ */

import { ApiClient } from './api.js';

const tipoIcons = {'Laptop':'💻','Desktop / CPU':'🖥️','Monitor':'🖥','Teclado':'⌨️','Mouse':'🖱️','Impresora':'🖨️','Teléfono móvil':'📱','Switch':'🔌','Router':'📡','UPS':'🔋','Servidor':'🗄️','Cargador':'🔌','Lector de códigos':'📷','Otro':'📦'};

export function tipoIcon(t) { return tipoIcons[t] || '📦'; }

export function badgeEstado(e) {
  if (e === 'Asignado') return '<span class="badge badge-green">Asignado</span>';
  if (e === 'Disponible') return '<span class="badge badge-blue">Disponible</span>';
  if (e === 'En mantenimiento') return '<span class="badge badge-warn">Mantenimiento</span>';
  if (e === 'Dado de baja') return '<span class="badge badge-red">Baja</span>';
  return `<span class="badge badge-gray">${e}</span>`;
}

export class ActivosModule {

  static render(activos) {
    const tbody = document.getElementById('tbody-activos');
    if (!tbody) return;

    tbody.innerHTML = activos.map(a => {
      const comboLabel = a.combo_id ? `<span class="badge badge-purple">${a.combo_id}</span>` : '<span style="color:var(--text3)">—</span>';
      const needsReplace = (a.estado === 'En mantenimiento' || a.estado === 'Dado de baja') && a.combo_id;
      return `<tr>
        <td><span style="font-family:var(--mono);font-size:12px;color:var(--accent)">${a.codigo}</span></td>
        <td>${tipoIcon(a.tipo)} ${a.tipo}</td>
        <td>${a.marca} ${a.modelo}</td>
        <td style="font-family:var(--mono);font-size:11px">${a.serie}</td>
        <td>${comboLabel}</td>
        <td>${badgeEstado(a.estado)}${needsReplace ? ` <button class="btn btn-warn btn-sm" style="margin-left:4px;" onclick="window.AppModules.combos.abrirReemplazo(${a.id})">🔄</button>` : ''}</td>
        <td>${a.asignado || '<span class="text-muted">—</span>'}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-blue" onclick="window.AppModules.activos.verHistorial(${a.id})">🕐 Historial</button>
          <button class="btn btn-sm" onclick="window.AppModules.activos.editarActivo(${a.id})">✏️</button>
          <button class="btn btn-sm btn-danger" onclick="window.AppModules.activos.eliminarActivo(${a.id})">🗑️</button>
        </div></td>
      </tr>`;
    }).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin activos</td></tr>';
  }

  static async prepararNuevo(state) {
    state.currentActivoId = null;
    document.getElementById('a-tipo').value = 'Laptop';
    await this.generarCodigo();
  }

  static async generarCodigo() {
    const tipo = document.getElementById('a-tipo').value;
    try {
      const res = await ApiClient.getCodigoAuto(tipo);
      document.getElementById('a-codigo').value = res.codigo;
    } catch (e) {
      console.error(e);
    }
    const tiposConPwd = ['Laptop', 'Desktop / CPU', 'Teléfono móvil'];
    document.getElementById('a-pwd-group').style.display = tiposConPwd.includes(tipo) ? '' : 'none';
  }

  static async guardar(state, onReload) {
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
      window.AppModules.closeModal('modal-nuevo-activo');
      if (onReload) await onReload();
    } catch (e) {
      alert('Error guardando activo: ' + e.message);
    }
  }

  static async eliminar(id, onReload) {
    if (confirm('¿Eliminar este activo?')) {
      try {
        await ApiClient.eliminarActivo(id);
        if (onReload) await onReload();
      } catch (e) {
        alert(e.message);
      }
    }
  }

  static editar(id, state) {
    const a = state.activos.find(x => x.id === id);
    if (!a) return;
    state.currentActivoId = id;
    document.getElementById('a-tipo').value = a.tipo;
    document.getElementById('a-codigo').value = a.codigo;
    document.getElementById('a-marca').value = a.marca;
    document.getElementById('a-modelo').value = a.modelo;
    document.getElementById('a-serie').value = a.serie;
    document.getElementById('a-estado').value = a.estado;
    document.getElementById('a-obs').value = a.obs || '';

    const tiposConPwd = ['Laptop', 'Desktop / CPU', 'Teléfono móvil'];
    if (tiposConPwd.includes(a.tipo)) {
      document.getElementById('a-pwd-group').style.display = '';
      document.getElementById('a-pwd').value = a.pwd || '';
    } else {
      document.getElementById('a-pwd-group').style.display = 'none';
      document.getElementById('a-pwd').value = '';
    }
    window.AppModules.openModal('modal-nuevo-activo');
  }

  static async verHistorial(activoId, state) {
    const a = state.activos.find(x => x.id === activoId);
    if (!a) return;
    document.getElementById('historial-titulo').textContent = `🕐 Historial — ${a.tipo} ${a.marca} ${a.modelo}`;
    document.getElementById('historial-activo-info').innerHTML = `
      <div style="display:flex;gap:20px;flex-wrap:wrap;">
        <div><span style="color:var(--text2);font-size:11px">Código/Sticker</span><br><strong style="font-family:var(--mono)">${a.codigo}</strong></div>
        <div><span style="color:var(--text2);font-size:11px">Serie</span><br><strong style="font-family:var(--mono)">${a.serie}</strong></div>
        <div><span style="color:var(--text2);font-size:11px">Estado actual</span><br>${badgeEstado(a.estado)}</div>
        <div><span style="color:var(--text2);font-size:11px">Combo actual</span><br><strong>${a.combo_id || '—'}</strong></div>
        <div><span style="color:var(--text2);font-size:11px">Asignado a</span><br><strong>${a.asignado || 'Disponible'}</strong></div>
      </div>`;

    try {
      const hist = await ApiClient.getHistorialActivo(activoId);
      document.getElementById('historial-tbody').innerHTML = hist.length ? hist.map(h => `
        <tr>
          <td><span class="badge ${h.evento === 'Asignación' ? 'badge-green' : h.evento === 'Mantenimiento' ? 'badge-warn' : 'badge-red'}">${h.evento}</span></td>
          <td><span style="font-family:var(--mono);font-size:11px">${h.combo_id || '—'}</span></td>
          <td>${h.detalle}</td>
          <td style="font-size:12px">${h.fecha_inicio}</td>
          <td style="font-size:12px">${h.fecha_fin || '<span style="color:var(--text3)">En curso</span>'}</td>
          <td>${badgeEstado(h.estado)}</td>
        </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:16px;">Sin historial registrado</td></tr>';
      window.AppModules.openModal('modal-historial');
    } catch (e) {
      alert('Error obteniendo historial: ' + e.message);
    }
  }
}
