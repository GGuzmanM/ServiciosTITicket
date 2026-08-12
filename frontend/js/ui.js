/* ============================================================
   ASSET TI — CAPA DE PRESENTACIÓN UI & MANIPULACIÓN DEL DOM
   Renderizado de vistas, componentes visuales y Actas PDF
   ============================================================ */

const AREAS_LISTA = ['Sistemas','Contabilidad','Gerencia','Ventas','RRHH','Marketing','Logística','Soporte'];
const areaIcons = {Sistemas:'🖥️',Contabilidad:'📊',Gerencia:'👔',Ventas:'📈',RRHH:'👥',Marketing:'📣','Logística':'📦',Soporte:'🔧'};
const tipoIcons = {'Laptop':'💻','Desktop / CPU':'🖥️','Monitor':'🖥','Teclado':'⌨️','Mouse':'🖱️','Impresora':'🖨️','Teléfono móvil':'📱','Switch':'🔌','Router':'📡','UPS':'🔋','Servidor':'🗄️','Cargador':'🔌','Lector de códigos':'📷','Otro':'📦'};

function areaIcon(a){ return areaIcons[a] || '🏢'; }
function tipoIcon(t){ return tipoIcons[t] || '📦'; }

function badgeEstado(e){
  if(e==='Asignado') return '<span class="badge badge-green">Asignado</span>';
  if(e==='Disponible') return '<span class="badge badge-blue">Disponible</span>';
  if(e==='En mantenimiento') return '<span class="badge badge-warn">Mantenimiento</span>';
  if(e==='Dado de baja') return '<span class="badge badge-red">Baja</span>';
  return `<span class="badge badge-gray">${e}</span>`;
}

function rolBadge(r){
  if(r==='Super Admin') return '<span class="role-pill role-superadmin">Super Admin</span>';
  if(r==='Administrador') return '<span class="role-pill role-admin">Administrador</span>';
  return '<span class="role-pill role-user">Usuario</span>';
}

function badgePrioridad(p){
  if(p==='Alta'||p==='Crítica') return `<span class="badge badge-red">${p}</span>`;
  if(p==='Media') return `<span class="badge badge-warn">${p}</span>`;
  return `<span class="badge badge-gray">${p}</span>`;
}

function badgeEstadoR(e){
  if(e==='Resuelto') return '<span class="badge badge-green">Resuelto</span>';
  if(e==='En proceso') return '<span class="badge badge-blue">En proceso</span>';
  return '<span class="badge badge-warn">Abierto</span>';
}

// Variables de estado local en memoria sincronizadas con la API
let state = {
  activos: [],
  usuarios: [],
  combos: [],
  asignaciones: [],
  correos: [],
  reportes: [],
  currentActivoId: null,
  currentUserId: null,
  reemplazoCtx: { comboId: null, tipo: null, activoIdActual: null },
  asignWizard: { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null }
};

class UIRenderer {

  // --- HOME ---
  static renderHome() {
    document.getElementById('hs-total').textContent = state.activos.length;
    document.getElementById('hs-asig').textContent = state.activos.filter(a => a.estado === 'Asignado').length;
    document.getElementById('hs-disp').textContent = state.activos.filter(a => a.estado === 'Disponible').length;
    document.getElementById('hs-inc').textContent = state.reportes.filter(r => r.estado === 'Abierto').length;

    const ult = state.asignaciones.slice(-5).reverse();
    const tbody = document.getElementById('home-asig-tbody');
    tbody.innerHTML = ult.map(a => {
      const ac = state.activos.find(x => x.id === a.activo_id);
      return `<tr>
        <td>${ac ? tipoIcon(ac.tipo) + ' ' + ac.marca + ' ' + ac.modelo : '—'}</td>
        <td>${a.usuario}</td>
        <td style="font-size:12px">${a.fecha_entrega}</td>
        <td>${a.estado === 'Activa' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Devuelta</span>'}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text3);padding:16px;">Sin asignaciones</td></tr>';
  }

  // --- ACTIVOS ---
  static renderActivos(data = null) {
    const list = data || state.activos;
    const tbody = document.getElementById('tbody-activos');
    const rows = list.map(a => {
      const comboLabel = a.combo_id ? `<span class="badge badge-purple">${a.combo_id}</span>` : '<span style="color:var(--text3)">—</span>';
      const needsReplace = (a.estado === 'En mantenimiento' || a.estado === 'Dado de baja') && a.combo_id;
      return `<tr>
        <td><span style="font-family:var(--mono);font-size:12px;color:var(--accent)">${a.codigo}</span></td>
        <td>${tipoIcon(a.tipo)} ${a.tipo}</td>
        <td>${a.marca} ${a.modelo}</td>
        <td style="font-family:var(--mono);font-size:11px">${a.serie}</td>
        <td>${comboLabel}</td>
        <td>${badgeEstado(a.estado)}${needsReplace ? ` <button class="btn btn-warn btn-sm" style="margin-left:4px;" onclick="UI.abrirReemplazo(${a.id})">🔄</button>` : ''}</td>
        <td>${a.asignado || '<span class="text-muted">—</span>'}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-blue" onclick="UI.verHistorial(${a.id})">🕐 Historial</button>
          <button class="btn btn-sm" onclick="UI.editarActivo(${a.id})">✏️</button>
          <button class="btn btn-sm btn-danger" onclick="UI.eliminarActivo(${a.id})">🗑️</button>
        </div></td>
      </tr>`;
    }).join('');
    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin activos</td></tr>';
  }

  // --- USUARIOS ---
  static renderUsuarios() {
    const tbody = document.getElementById('tbody-usuarios');
    const rows = state.usuarios.map(u => {
      const nombreComp = `${u.nombre} ${u.apellido}`;
      const asig = state.activos.filter(a => a.asignado === nombreComp).length;
      return `<tr>
        <td><div style="display:flex;align-items:center;gap:10px;">
          <div style="width:32px;height:32px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;">${u.nombre[0]}${u.apellido[0]}</div>
          <strong>${nombreComp}</strong></div></td>
        <td style="font-family:var(--mono);font-size:12px;color:var(--text2)">${u.correo}</td>
        <td>
          <div class="pwd-field" style="max-width:160px;">
            <input type="password" value="${u.pwd || ''}" id="upwd-${u.id}" class="input" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
            <button class="pwd-toggle" onclick="UI.togglePwd('upwd-${u.id}',this)">👁</button>
          </div>
        </td>
        <td>${rolBadge(u.rol)}</td>
        <td>${u.area}</td>
        <td style="font-family:var(--mono);font-size:12px">${asig} activo${asig !== 1 ? 's' : ''}</td>
        <td><span class="badge badge-green">${u.estado}</span></td>
        <td><div class="btn-group">
          <button class="btn btn-sm" onclick="UI.abrirEditarUsuario(${u.id})">Ver</button>
          <button class="btn btn-sm btn-danger" onclick="UI.eliminarUsuario(${u.id})">🗑️</button>
        </div></td>
      </tr>`;
    }).join('');
    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin usuarios</td></tr>';
  }

  // --- COMBOS ---
  static renderCombos(filtro = null) {
    const lista = filtro || state.combos;
    const container = document.getElementById('combos-container');
    if (!lista.length) {
      container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text3);">📦 Sin combos registrados. Crea el primero.</div>';
      return;
    }

    const comboComponentesTipo = {
      'PC': ['Desktop / CPU', 'Monitor', 'Teclado', 'Mouse', 'Lector de códigos'],
      'Laptop': ['Laptop', 'Cargador', 'Mouse']
    };
    const compRequerido = { 'PC': { 0: true, 1: true, 2: true, 3: true, 4: false }, 'Laptop': { 0: true, 1: true, 2: false } };

    container.innerHTML = lista.map(c => {
      const tiposEsperados = comboComponentesTipo[c.tipo] || [];
      const compRows = tiposEsperados.map((tipoComp, idx) => {
        const comp = c.componentes ? c.componentes.find(x => x.tipo === tipoComp) : null;
        const activo = comp && comp.activo_id ? state.activos.find(a => a.id === comp.activo_id) : null;
        const esReq = (compRequerido[c.tipo] || {})[idx] !== false;
        let estadoLabel = '<span class="badge badge-gray">Sin asignar</span>';
        let acciones = '';
        if (activo) {
          estadoLabel = badgeEstado(activo.estado);
          if (activo.estado === 'En mantenimiento' || activo.estado === 'Dado de baja') {
            acciones = `<button class="btn btn-warn btn-sm comp-actions" onclick="UI.abrirReemplazoCombo('${c.id}','${tipoComp}')">🔄 Reemplazar</button>`;
          }
        }
        return `<div class="comp-row">
          <span class="comp-tipo">${tipoIcon(tipoComp)}</span>
          <div class="comp-info">
            <strong>${tipoComp}${esReq ? ' <span style="color:var(--danger);font-size:10px;">*</span>' : ''}</strong>
            <span>${activo ? activo.marca + ' ' + activo.modelo + ' — ' + activo.codigo : 'No asignado'}</span>
          </div>
          <span class="comp-badge">${estadoLabel}</span>
          ${acciones}
        </div>`;
      }).join('');

      return `<div class="combo-card">
        <div class="combo-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="combo-id">${c.id}</span>
            <span class="combo-tag">${c.tipo === 'PC' ? '🖥️ PC Completo' : '💻 Laptop'}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--text2);">${c.usuario || 'Sin asignar'} — ${c.area}</span>
            <button class="btn btn-sm btn-danger" onclick="UI.eliminarCombo('${c.id}')">🗑️</button>
          </div>
        </div>
        ${compRows}
      </div>`;
    }).join('');
  }

  // --- ASIGNACIONES ---
  static renderAsignaciones(data = null) {
    const list = data || state.asignaciones;
    document.getElementById('asign-stat-total').textContent = state.asignaciones.length;
    document.getElementById('asign-stat-activas').textContent = state.asignaciones.filter(a => a.estado === 'Activa').length;
    document.getElementById('asign-stat-devueltas').textContent = state.asignaciones.filter(a => a.estado === 'Devuelta').length;

    const tbody = document.getElementById('tbody-asignaciones');
    const rows = list.map(a => {
      const ac = state.activos.find(x => x.id === a.activo_id);
      const nombre = ac ? tipoIcon(ac.tipo) + ' ' + ac.marca + ' ' + ac.modelo : '—';
      const codigo = ac ? ac.codigo : '—';
      return `<tr>
        <td><span style="font-family:var(--mono);font-size:11px;color:var(--accent)">${a.num}</span></td>
        <td>${nombre}</td>
        <td><span style="font-family:var(--mono);font-size:11px">${codigo}</span></td>
        <td><strong>${a.usuario}</strong></td>
        <td style="color:var(--text2)">${a.area}</td>
        <td style="font-size:12px">${a.fecha_entrega}</td>
        <td style="font-size:12px">${a.fecha_devolucion || '<span style="color:var(--text3)">—</span>'}</td>
        <td>${a.estado === 'Activa' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Devuelta</span>'}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-success" onclick="UI.abrirActaEntrega(${a.id})">📄 Entrega</button>
          <button class="btn btn-sm btn-blue" onclick="UI.abrirActaDevolucion(${a.id})">↩️ Devolución</button>
          ${a.estado === 'Activa' ? `<button class="btn btn-sm btn-danger" onclick="UI.registrarDevolucion(${a.id})">✔ Devolver</button>` : ''}
        </div></td>
      </tr>`;
    }).join('');
    tbody.innerHTML = rows || '<tr><td colspan="9" style="text-align:center;color:var(--text3);padding:24px;">Sin asignaciones</td></tr>';
  }

  // --- CORREOS ---
  static renderCorreos(data = null) {
    const list = data || state.correos;
    const tbody = document.getElementById('tbody-correos');
    const rows = list.map(c => `
      <tr>
        <td><strong>${c.correo}</strong></td>
        <td>${c.tipo === 'Outlook' ? '🔵' : '🔴'} ${c.tipo}</td>
        <td>${c.asignado}</td>
        <td>${c.area}</td>
        <td><div class="pwd-field" style="max-width:160px;">
          <input type="password" value="${c.pwd}" id="pwd-${c.id}" class="input" style="padding:4px 32px 4px 8px;font-size:12px;" readonly>
          <button class="pwd-toggle" onclick="UI.togglePwd('pwd-${c.id}',this)">👁</button>
        </div></td>
        <td><span class="badge badge-green">${c.estado}</span></td>
        <td><button class="btn btn-sm btn-danger" onclick="UI.eliminarCorreo(${c.id})">🗑️</button></td>
      </tr>`).join('');
    tbody.innerHTML = rows || '<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:24px;">Sin correos</td></tr>';
  }

  // --- REPORTES ---
  static renderReportes() {
    const tbody = document.getElementById('tbody-reportes');
    const rows = state.reportes.map(r => `
      <tr>
        <td style="font-family:var(--mono);font-size:12px">#${String(r.id).padStart(3, '0')}</td>
        <td>${r.usuario}</td>
        <td><span class="badge badge-gray">${r.tipo}</span></td>
        <td style="max-width:200px;white-space:normal">${r.descripcion}</td>
        <td>${badgePrioridad(r.prioridad)}</td>
        <td>${badgeEstadoR(r.estado)}</td>
        <td style="font-size:12px;color:var(--text2)">${r.fecha}</td>
        <td><div class="btn-group">
          <button class="btn btn-sm btn-success" onclick="UI.cambiarEstadoR(${r.id})">✅ Resolver</button>
          <button class="btn btn-sm btn-danger" onclick="UI.eliminarReporte(${r.id})">🗑️</button>
        </div></td>
      </tr>`).join('');
    tbody.innerHTML = rows || '<tr><td colspan="8" style="text-align:center;color:var(--text3);padding:24px;">Sin reportes</td></tr>';
    document.getElementById('badge-reportes').textContent = state.reportes.filter(r => r.estado === 'Abierto').length;
  }

  // --- PERFIL ---
  static renderPerfil() {
    const mis = state.activos.filter(a => a.asignado === 'Super Admin');
    const container = document.getElementById('perfil-activos');
    container.innerHTML = mis.length ? mis.map(a => `
      <div class="assign-card">
        <span class="assign-icon">${tipoIcon(a.tipo)}</span>
        <div class="assign-info">
          <strong>${a.tipo} — ${a.marca} ${a.modelo}</strong>
          <span>Código: ${a.codigo} | S/N: ${a.serie}</span>
        </div>
      </div>`).join('') : '<p class="text-muted text-sm">Sin activos asignados actualmente.</p>';
  }
}
