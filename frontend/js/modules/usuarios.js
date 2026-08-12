/* ============================================================
   MÓDULO FRONTEND: USUARIOS Y ROLES (ES MODULE)
   ============================================================ */

import { ApiClient } from './api.js';

export const AREAS_LISTA = ['Sistemas','Contabilidad','Gerencia','Ventas','RRHH','Marketing','Logística','Soporte'];
export const areaIcons = {Sistemas:'🖥️',Contabilidad:'📊',Gerencia:'👔',Ventas:'📈',RRHH:'👥',Marketing:'📣','Logística':'📦',Soporte:'🔧'};

export function areaIcon(a) { return areaIcons[a] || '🏢'; }

export function rolBadge(r) {
  if (r === 'Super Admin') return '<span class="role-pill role-superadmin">Super Admin</span>';
  if (r === 'Administrador') return '<span class="role-pill role-admin">Administrador</span>';
  return '<span class="role-pill role-user">Usuario</span>';
}

export class UsuariosModule {

  static render(usuarios, activos) {
    const tbody = document.getElementById('tbody-usuarios');
    if (!tbody) return;

    const rows = usuarios.map(u => {
      const nombreComp = `${u.nombre} ${u.apellido}`;
      const asig = activos.filter(a => a.asignado === nombreComp).length;
      return `<tr>
        <td><div style="display:flex;align-items:center;gap:10px;">
          <div style="width:32px;height:32px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;">${u.nombre[0]}${u.apellido[0]}</div>
          <strong>${nombreComp}</strong></div></td>
        <td style="font-family:var(--mono);font-size:12px;color:var(--text2)">${u.correo}</td>
        <td>
          <div class="pwd-field" style="max-width:160px;">
            <input type="password" value="${u.pwd || ''}" id="upwd-${u.id}" class="input" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
            <button class="pwd-toggle" onclick="window.AppModules.togglePwd('upwd-${u.id}',this)">👁</button>
          </div>
        </td>
        <td>${rolBadge(u.rol)}</td>
        <td>${u.area}</td>
        <td style="font-family:var(--mono);font-size:12px">${asig} activo${asig !== 1 ? 's' : ''}</td>
        <td><span class="badge badge-green">${u.estado}</span></td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-danger" onclick="window.AppModules.usuarios.eliminar(${u.id})">🗑️</button>
        </div></td>
      </tr>`;
    }).join('');
    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin usuarios</td></tr>';
  }

  static poblarAreaSelect(selectId) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">— Seleccionar área —</option>' + AREAS_LISTA.map(a => `<option value="${a}">${areaIcon(a)} ${a}</option>`).join('');
  }

  static async guardar(onReload) {
    const data = {
      nombre: document.getElementById('u-nombre').value,
      apellido: document.getElementById('u-apellido').value,
      correo: document.getElementById('u-correo').value,
      rol: document.getElementById('u-rol').value,
      area: document.getElementById('u-area').value,
      pwd: document.getElementById('u-pwd').value
    };

    try {
      await ApiClient.crearUsuario(data);
      window.AppModules.closeModal('modal-nuevo-usuario');
      if (onReload) await onReload();
    } catch (e) {
      alert('Error guardando usuario: ' + e.message);
    }
  }

  static async eliminar(id, onReload) {
    if (confirm('¿Eliminar este usuario?')) {
      try {
        await ApiClient.eliminarUsuario(id);
        if (onReload) await onReload();
      } catch (e) {
        alert(e.message);
      }
    }
  }
}
