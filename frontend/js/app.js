/* ============================================================
   ASSET TI — COORDINADOR DE EVENTOS Y CONTROLADOR PRINCIPAL
   Manejo de interacciones, wizards, PDF actas y eventos DOM
   ============================================================ */

class App {

  static async init() {
    this.initTheme();
    this.startClock();
    this.bindEvents();
  }

  static initTheme() {
    const savedTheme = localStorage.getItem('assetti-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeBtn(savedTheme);
  }

  static toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('assetti-theme', next);
    this.updateThemeBtn(next);
  }

  static updateThemeBtn(theme) {
    const btn = document.getElementById('theme-toggle-btn');
    if (!btn) return;
    if (theme === 'light') {
      btn.innerHTML = '<span class="theme-icon">☀️</span><span class="theme-text">Modo Claro</span>';
    } else {
      btn.innerHTML = '<span class="theme-icon">🌙</span><span class="theme-text">Modo Oscuro</span>';
    }
  }

  static startClock() {
    const tick = () => {
      const n = new Date();
      const clockTime = document.getElementById('clock-time');
      const clockDate = document.getElementById('clock-date');
      if (clockTime) clockTime.textContent = n.toLocaleTimeString('es-PE', { hour12: false });
      if (clockDate) clockDate.textContent = n.toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    };
    tick();
    setInterval(tick, 1000);
  }

  static async loadAllData() {
    try {
      const [activos, usuarios, combos, asignaciones, correos, reportes] = await Promise.all([
        ApiClient.getActivos(),
        ApiClient.getUsuarios(),
        ApiClient.getCombos(),
        ApiClient.getAsignaciones(),
        ApiClient.getCorreos(),
        ApiClient.getReportes()
      ]);

      state.activos = activos;
      state.usuarios = usuarios;
      state.combos = combos;
      state.asignaciones = asignaciones;
      state.correos = correos;
      state.reportes = reportes;

      UIRenderer.renderHome();
      UIRenderer.renderActivos();
    } catch (e) {
      alert('Error cargando los datos del servidor: ' + e.message);
    }
  }

  static async doLogin() {
    const u = document.getElementById('login-user').value;
    const p = document.getElementById('login-pass').value;

    try {
      const res = await ApiClient.login(u, p);
      if (res.success) {
        document.getElementById('login-page').style.display = 'none';
        document.getElementById('app').classList.remove('hidden');
        await this.loadAllData();
      }
    } catch (e) {
      alert('Credenciales incorrectas o error en el servidor.');
    }
  }

  static doLogout() {
    if (confirm('¿Deseas cerrar sesión?')) {
      document.getElementById('login-page').style.display = 'flex';
      document.getElementById('app').classList.add('hidden');
    }
  }

  static navigate(page, el) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.classList.add('active');
    if (el) el.classList.add('active');

    const names = {
      home: 'Inicio', activos: 'Activos TI', asignaciones: 'Asignaciones',
      combos: 'Combos de Equipo', correos: 'Gestión de Correos',
      reportes: 'Reportes de Incidencias', perfil: 'Mi Perfil', usuarios: 'Usuarios del Sistema'
    };
    document.getElementById('topbar-title').textContent = names[page] || page;

    if (page === 'activos') UIRenderer.renderActivos();
    if (page === 'asignaciones') UIRenderer.renderAsignaciones();
    if (page === 'combos') UIRenderer.renderCombos();
    if (page === 'correos') UIRenderer.renderCorreos();
    if (page === 'reportes') UIRenderer.renderReportes();
    if (page === 'usuarios') UIRenderer.renderUsuarios();
    if (page === 'perfil') UIRenderer.renderPerfil();
    if (page === 'home') UIRenderer.renderHome();
  }

  static toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('collapsed');
    const isCollapsed = sidebar.classList.contains('collapsed');
    document.getElementById('sidebar-toggle').textContent = isCollapsed ? '▶' : '◀';
  }

  static openModal(id) {
    document.getElementById(id).classList.add('open');
    if (id === 'modal-nueva-asignacion') UI.initWizard();
    if (id === 'modal-nuevo-activo') UI.prepararNuevoActivo();
    if (id === 'modal-nueva-incidencia') UI.initIncidenciaModal();
    if (id === 'modal-nuevo-usuario') UI.poblarAreaSelect('u-area');
    if (id === 'modal-nuevo-combo') UI.poblarComboUsuarios();
    if (id === 'modal-scan-sticker') {
      document.getElementById('scan-input').value = '';
      document.getElementById('scan-resultado').innerHTML = '';
    }
  }

  static closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  static bindEvents() {
    document.querySelectorAll('.modal-overlay').forEach(m => {
      m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    });
    document.querySelectorAll('.pdf-modal-overlay').forEach(m => {
      m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    });
  }
}

// --- Métodos globales UI de interacción invocados desde el HTML ---
window.UI = {
  togglePwd(inputId, btn) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.type = el.type === 'password' ? 'text' : 'password';
    btn.textContent = el.type === 'password' ? '👁' : '🙈';
  },

  async prepararNuevoActivo() {
    state.currentActivoId = null;
    document.getElementById('a-tipo').value = 'Laptop';
    await this.generarCodigoActivo();
  },

  async generarCodigoActivo() {
    const tipo = document.getElementById('a-tipo').value;
    try {
      const res = await ApiClient.getCodigoAuto(tipo);
      document.getElementById('a-codigo').value = res.codigo;
    } catch (e) {
      console.error(e);
    }
    const tiposConPwd = ['Laptop', 'Desktop / CPU', 'Teléfono móvil'];
    document.getElementById('a-pwd-group').style.display = tiposConPwd.includes(tipo) ? '' : 'none';
  },

  async guardarActivo() {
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
      App.closeModal('modal-nuevo-activo');
      await App.loadAllData();
    } catch (e) {
      alert('Error guardando activo: ' + e.message);
    }
  },

  async eliminarActivo(id) {
    if (confirm('¿Eliminar este activo?')) {
      try {
        await ApiClient.eliminarActivo(id);
        await App.loadAllData();
      } catch (e) {
        alert(e.message);
      }
    }
  },

  async editarActivo(id) {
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
    App.openModal('modal-nuevo-activo');
  },

  async verHistorial(activoId) {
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
      App.openModal('modal-historial');
    } catch (e) {
      alert('Error obteniendo historial: ' + e.message);
    }
  },

  // --- Usuarios ---
  poblarAreaSelect(selectId) {
    const sel = document.getElementById(selectId);
    sel.innerHTML = '<option value="">— Seleccionar área —</option>' + AREAS_LISTA.map(a => `<option value="${a}">${areaIcon(a)} ${a}</option>`).join('');
  },

  async guardarUsuario() {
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
      App.closeModal('modal-nuevo-usuario');
      await App.loadAllData();
    } catch (e) {
      alert('Error guardando usuario: ' + e.message);
    }
  },

  async eliminarUsuario(id) {
    if (confirm('¿Eliminar este usuario?')) {
      try {
        await ApiClient.eliminarUsuario(id);
        await App.loadAllData();
      } catch (e) {
        alert(e.message);
      }
    }
  },

  // --- Combos ---
  poblarComboUsuarios() {
    const sel = document.getElementById('combo-usuario');
    sel.innerHTML = '<option value="">— Sin asignar —</option>' + state.usuarios.map(u => `<option value="${u.nombre} ${u.apellido}">${u.nombre} ${u.apellido} — ${u.area}</option>`).join('');
    this.renderComboComponentesForm();
  },

  renderComboComponentesForm() {
    const comboComponentesTipo = {
      'PC': ['Desktop / CPU', 'Monitor', 'Teclado', 'Mouse', 'Lector de códigos'],
      'Laptop': ['Laptop', 'Cargador', 'Mouse']
    };
    const compRequerido = { 'PC': { 0: true, 1: true, 2: true, 3: true, 4: false }, 'Laptop': { 0: true, 1: true, 2: false } };
    const tipo = document.getElementById('combo-tipo').value;
    const tipos = comboComponentesTipo[tipo] || [];
    const req = compRequerido[tipo] || {};

    document.getElementById('combo-componentes-form').innerHTML = tipos.map((t, i) => {
      const disponibles = state.activos.filter(a => a.tipo === t && a.estado === 'Disponible' && !a.combo_id);
      const esReq = req[i] !== false;
      return `<div class="form-group" style="margin-bottom:10px;">
        <label>${tipoIcon(t)} ${t}${esReq ? ' <span style="color:var(--danger);">*</span>' : ' <span style="color:var(--text3);font-size:10px;">(opcional)</span>'}</label>
        <select class="select combo-comp-select" data-tipo="${t}" data-req="${esReq ? 1 : 0}">
          <option value="">— Sin asignar —</option>
          ${disponibles.map(a => `<option value="${a.id}">${a.marca} ${a.modelo} (${a.codigo})</option>`).join('')}
        </select>
      </div>`;
    }).join('');
  },

  async guardarCombo() {
    const tipo = document.getElementById('combo-tipo').value;
    const usuario = document.getElementById('combo-usuario').value;
    const obs = document.getElementById('combo-obs').value;
    const u = state.usuarios.find(x => `${x.nombre} ${x.apellido}` === usuario);
    const area = u ? u.area : '';

    const selects = document.querySelectorAll('.combo-comp-select');
    const componentes = [];
    let valid = true;

    selects.forEach(sel => {
      const t = sel.dataset.tipo;
      const isReq = sel.dataset.req === "1";
      const activoId = parseInt(sel.value) || null;
      if (isReq && !activoId) {
        alert(`El componente "${t}" es requerido.`);
        valid = false;
      }
      componentes.push({ tipo: t, activoId, requerido: isReq });
    });

    if (!valid) return;

    try {
      await ApiClient.crearCombo({ tipo, usuario, area, obs, componentes });
      App.closeModal('modal-nuevo-combo');
      await App.loadAllData();
    } catch (e) {
      alert('Error creando combo: ' + e.message);
    }
  },

  async eliminarCombo(id) {
    if (confirm(`¿Eliminar combo ${id}? Los activos quedarán disponibles.`)) {
      try {
        await ApiClient.eliminarCombo(id);
        await App.loadAllData();
      } catch (e) {
        alert(e.message);
      }
    }
  },

  abrirReemplazo(activoId) {
    const a = state.activos.find(x => x.id === activoId);
    if (!a || !a.combo_id) return;
    this.abrirReemplazoCombo(a.combo_id, a.tipo);
  },

  abrirReemplazoCombo(comboId, tipo) {
    const c = state.combos.find(x => x.id === comboId);
    if (!c) return;
    const comp = c.componentes ? c.componentes.find(x => x.tipo === tipo) : null;
    const activoActual = comp && comp.activo_id ? state.activos.find(a => a.id === comp.activo_id) : null;
    state.reemplazoCtx = { comboId, tipo, activoIdActual: comp ? comp.activo_id : null };

    document.getElementById('reemplazar-info').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;">
        <div><span style="color:var(--text2);font-size:11px">Combo</span><br><strong>${comboId}</strong></div>
        <div><span style="color:var(--text2);font-size:11px">Tipo de componente</span><br><strong>${tipoIcon(tipo)} ${tipo}</strong></div>
        <div style="grid-column:1/-1"><span style="color:var(--text2);font-size:11px">Activo actual</span><br>
          <strong>${activoActual ? activoActual.codigo + ' — ' + activoActual.marca + ' ' + activoActual.modelo : 'Sin asignar'}</strong>
          ${activoActual ? ' ' + badgeEstado(activoActual.estado) : ''}
        </div>
      </div>`;

    const disponibles = state.activos.filter(a => a.tipo === tipo && a.estado === 'Disponible' && !a.combo_id);
    const sel = document.getElementById('reemplazar-select');
    sel.innerHTML = '<option value="">— Seleccionar reemplazo —</option>' +
      disponibles.map(a => `<option value="${a.id}">${a.marca} ${a.modelo} (${a.codigo})</option>`).join('');

    App.openModal('modal-reemplazar-comp');
  },

  async confirmarReemplazo() {
    const nuevoId = parseInt(document.getElementById('reemplazar-select').value);
    const motivo = document.getElementById('reemplazar-motivo').value || 'Sin especificar';
    if (!nuevoId) { alert('Selecciona un activo de reemplazo.'); return; }

    const { comboId, tipo } = state.reemplazoCtx;
    try {
      await ApiClient.reemplazarComponente({ comboId, tipo, nuevoActivoId: nuevoId, motivo });
      App.closeModal('modal-reemplazar-comp');
      await App.loadAllData();
      alert('✅ Reemplazo realizado y registrado en la base de datos.');
    } catch (e) {
      alert('Error en reemplazo: ' + e.message);
    }
  },

  // --- Asignaciones Wizard ---
  initWizard() {
    state.asignWizard = { areaId: null, areaNombre: null, usuarioNombre: null, activoId: null };
    this.asignStep(1);
    const allAreas = [...new Set(state.usuarios.map(u => u.area).filter(Boolean))];
    document.getElementById('area-cards-grid').innerHTML = allAreas.map(a => `
      <div class="sel-card" onclick="UI.selectArea('${a}',this)">
        <span class="sc-icon">${areaIcon(a)}</span><span class="sc-name">${a}</span>
        <span class="sc-sub">${state.usuarios.filter(u => u.area === a && u.estado === 'Activo').length} usuario(s)</span>
      </div>`).join('');
    document.getElementById('btn-step1-next').disabled = true;
    document.getElementById('as-fecha').value = new Date().toISOString().split('T')[0];
  },

  selectArea(nombre, el) {
    document.querySelectorAll('#area-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    state.asignWizard.areaNombre = nombre;
    document.getElementById('btn-step1-next').disabled = false;
  },

  selectUsuario(nombre, el) {
    document.querySelectorAll('#usuario-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    state.asignWizard.usuarioNombre = nombre;
    document.getElementById('btn-step2-next').disabled = false;
  },

  selectActivoModal(id, el) {
    document.querySelectorAll('#activo-cards-grid .sel-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    state.asignWizard.activoId = id;
    document.getElementById('btn-step3-next').disabled = false;
  },

  asignStep(n) {
    [1, 2, 3, 4].forEach(i => {
      document.getElementById('asign-step-' + i).classList.toggle('hidden', i !== n);
      const ind = document.getElementById('step-ind-' + i);
      ind.classList.remove('active', 'done');
      if (i === n) ind.classList.add('active'); else if (i < n) ind.classList.add('done');
    });

    if (n === 2) {
      document.getElementById('area-seleccionada-label').textContent = state.asignWizard.areaNombre;
      const us = state.usuarios.filter(u => u.area === state.asignWizard.areaNombre && u.estado === 'Activo');
      document.getElementById('usuario-cards-grid').innerHTML = us.length ? us.map(u => `
        <div class="sel-card${state.asignWizard.usuarioNombre === `${u.nombre} ${u.apellido}` ? ' selected' : ''}" onclick="UI.selectUsuario('${u.nombre} ${u.apellido}',this)">
          <span class="sc-icon" style="width:36px;height:36px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#fff;margin:0 auto 6px;">${u.nombre[0]}${u.apellido[0]}</span>
          <span class="sc-name">${u.nombre} ${u.apellido}</span><span class="sc-sub">${u.rol}</span>
        </div>`).join('') : '<p style="color:var(--text3);font-size:13px;padding:12px;grid-column:1/-1;">Sin usuarios en esta área</p>';
      document.getElementById('btn-step2-next').disabled = !state.asignWizard.usuarioNombre;
    }

    if (n === 3) {
      document.getElementById('usuario-seleccionado-label').textContent = state.asignWizard.usuarioNombre;
      document.getElementById('as-buscar-activo').value = '';
      this.renderActivosModalCards('');
      document.getElementById('btn-step3-next').disabled = !state.asignWizard.activoId;
    }

    if (n === 4) {
      const ac = state.activos.find(x => x.id === state.asignWizard.activoId);
      document.getElementById('asign-resumen').innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px;">
          <div><span style="color:var(--text2);font-size:11px;display:block;">Área</span><strong>${state.asignWizard.areaNombre}</strong></div>
          <div><span style="color:var(--text2);font-size:11px;display:block;">Colaborador</span><strong>${state.asignWizard.usuarioNombre}</strong></div>
          <div><span style="color:var(--text2);font-size:11px;display:block;">Activo</span><strong>${ac ? ac.tipo + ' ' + ac.marca + ' ' + ac.modelo : '—'}</strong></div>
          <div><span style="color:var(--text2);font-size:11px;display:block;">Código</span><strong style="font-family:var(--mono)">${ac ? ac.codigo : '—'}</strong></div>
        </div>`;
    }
  },

  renderActivosModalCards(q) {
    const libres = state.activos.filter(a => a.estado !== 'Asignado' && a.estado !== 'Dado de baja' && (!q || `${a.tipo}${a.marca}${a.modelo}${a.codigo}`.toLowerCase().includes(q)));
    document.getElementById('activo-cards-grid').innerHTML = libres.length ? libres.map(a => `
      <div class="sel-card${state.asignWizard.activoId === a.id ? ' selected' : ''}" onclick="UI.selectActivoModal(${a.id},this)">
        <span class="sc-icon">${tipoIcon(a.tipo)}</span><span class="sc-name">${a.marca} ${a.modelo}</span>
        <span class="sc-sub">${a.codigo}</span><span class="sc-sub" style="margin-top:4px;">${badgeEstado(a.estado)}</span>
      </div>`).join('') : '<div style="grid-column:1/-1;text-align:center;padding:24px;"><p style="color:var(--text2);">📭 Sin activos disponibles</p></div>';
  },

  async guardarAsignacion() {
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
      App.closeModal('modal-nueva-asignacion');
      await App.loadAllData();
    } catch (e) {
      alert('Error en asignación: ' + e.message);
    }
  },

  async registrarDevolucion(id) {
    const a = state.asignaciones.find(x => x.id === id);
    if (!a) return;
    if (confirm(`¿Registrar devolución del activo asignado a ${a.usuario}?`)) {
      try {
        await ApiClient.devolverAsignacion(id);
        await App.loadAllData();
      } catch (e) {
        alert(e.message);
      }
    }
  },

  // --- Actas PDF ---
  abrirActaEntrega(asigId) {
    const asig = state.asignaciones.find(x => x.id === asigId);
    if (!asig) return;
    const ac = state.activos.find(x => x.id === asig.activo_id);
    document.getElementById('pdf-entrega-subtitle').textContent = `${asig.num} — ${asig.usuario} — ${ac ? ac.codigo : ''}`;
    document.getElementById('pdf-entrega-content').innerHTML = this.buildActaEntregaHTML(asig, ac);
    document.getElementById('pdf-entrega-modal').classList.add('open');
    window._pdfEntrega = { asig, ac };
  },

  buildActaEntregaHTML(asig, ac) {
    const hoy = new Date(asig.fecha_entrega + 'T12:00:00').toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' });
    return `<div style="max-width:620px;margin:0 auto;font-family:'Times New Roman',serif;color:#111;font-size:13px;line-height:1.7;">
      <div style="text-align:center;margin-bottom:20px;border-bottom:2px solid #000;padding-bottom:14px;">
        <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;">PYMCOURIER S.A.C.</div>
        <div style="font-size:19px;font-weight:bold;">ACTA DE ENTREGA DE ACTIVO TECNOLÓGICO</div>
        <div style="font-size:11px;color:#555;">N° ${asig.num}</div>
      </div>
      <p style="margin-bottom:16px;text-align:justify;">En <strong>Lima</strong>, siendo el <strong>${hoy}</strong>, el Área de TI procede a la entrega formal del activo al colaborador indicado.</p>
      <div style="border:1px solid #999;margin-bottom:16px;">
        <div style="background:#ddd;padding:7px 12px;font-weight:bold;font-size:11px;text-transform:uppercase;">I. Datos del Activo</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <tr><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Código</td><td style="padding:6px;border:1px solid #ccc;">${ac ? ac.codigo : '—'}</td><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Tipo</td><td style="padding:6px;border:1px solid #ccc;">${ac ? ac.tipo : '—'}</td></tr>
          <tr><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Marca</td><td style="padding:6px;border:1px solid #ccc;">${ac ? ac.marca : '—'}</td><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Modelo</td><td style="padding:6px;border:1px solid #ccc;">${ac ? ac.modelo : '—'}</td></tr>
          <tr><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">N° de serie</td><td style="padding:6px;border:1px solid #ccc;">${ac ? ac.serie : '—'}</td><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Estado</td><td style="padding:6px;border:1px solid #ccc;">${ac ? ac.estado : '—'}</td></tr>
        </table>
      </div>
      <div style="border:1px solid #999;margin-bottom:16px;">
        <div style="background:#ddd;padding:7px 12px;font-weight:bold;font-size:11px;text-transform:uppercase;">II. Datos del Receptor</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <tr><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Nombre</td><td style="padding:6px;border:1px solid #ccc;">${asig.usuario}</td><td style="padding:6px;background:#f5f5f5;font-weight:bold;width:20%;border:1px solid #ccc;">Área</td><td style="padding:6px;border:1px solid #ccc;">${asig.area}</td></tr>
        </table>
      </div>
    </div>`;
  },

  abrirActaDevolucion(asigId) {
    const asig = state.asignaciones.find(x => x.id === asigId);
    if (!asig) return;
    const ac = state.activos.find(x => x.id === asig.activo_id);
    document.getElementById('pdf-devolucion-subtitle').textContent = `${asig.num.replace('ASIGN', 'DEVOL')} — ${asig.usuario}`;
    document.getElementById('pdf-devolucion-content').innerHTML = this.buildActaEntregaHTML(asig, ac);
    document.getElementById('pdf-devolucion-modal').classList.add('open');
  },

  // --- Correos ---
  async guardarCorreo() {
    const data = {
      correo: document.getElementById('c-correo').value,
      tipo: document.getElementById('c-tipo').value,
      asignado: document.getElementById('c-asignado').value,
      area: document.getElementById('c-area').value,
      pwd: document.getElementById('c-pwd').value
    };

    try {
      await ApiClient.crearCorreo(data);
      App.closeModal('modal-nuevo-correo');
      await App.loadAllData();
    } catch (e) {
      alert('Error guardando correo: ' + e.message);
    }
  },

  async eliminarCorreo(id) {
    if (confirm('¿Eliminar este correo?')) {
      try {
        await ApiClient.eliminarCorreo(id);
        await App.loadAllData();
      } catch (e) {
        alert(e.message);
      }
    }
  },

  // --- Incidencias / Reportes ---
  initIncidenciaModal() {
    document.getElementById('i-desc').value = '';
    document.getElementById('i-activo').value = '';
    document.getElementById('i-usuario').value = 'Super Admin';
  },

  async guardarIncidencia() {
    const data = {
      tipo: document.getElementById('i-tipo').value,
      desc: document.getElementById('i-desc').value,
      activo: document.getElementById('i-activo').value,
      usuario: document.getElementById('i-usuario').value
    };

    try {
      await ApiClient.crearReporte(data);
      App.closeModal('modal-nueva-incidencia');
      await App.loadAllData();
    } catch (e) {
      alert('Error enviando incidencia: ' + e.message);
    }
  },

  async cambiarEstadoR(id) {
    try {
      await ApiClient.cambiarEstadoReporte(id);
      await App.loadAllData();
    } catch (e) {
      alert(e.message);
    }
  },

  async eliminarReporte(id) {
    if (confirm('¿Eliminar este reporte?')) {
      try {
        await ApiClient.eliminarReporte(id);
        await App.loadAllData();
      } catch (e) {
        alert(e.message);
      }
    }
  },

  filtrarCombos(query) {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      UIRenderer.renderCombos();
      return;
    }
    const filtered = state.combos.filter(c => {
      const matchId = (c.id || '').toLowerCase().includes(q);
      const matchUsuario = (c.usuario || '').toLowerCase().includes(q);
      const matchArea = (c.area || '').toLowerCase().includes(q);
      const matchTipo = (c.tipo || '').toLowerCase().includes(q);
      const matchComp = c.componentes && c.componentes.some(comp => {
        const activo = state.activos.find(a => a.id === comp.activo_id);
        return activo && (
          (activo.codigo || '').toLowerCase().includes(q) ||
          (activo.marca || '').toLowerCase().includes(q) ||
          (activo.modelo || '').toLowerCase().includes(q)
        );
      });
      return matchId || matchUsuario || matchArea || matchTipo || matchComp;
    });
    UIRenderer.renderCombos(filtered);
  },

  filtrarActivos(query) {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      UIRenderer.renderActivos();
      return;
    }
    const filtered = state.activos.filter(a => 
      (a.codigo || '').toLowerCase().includes(q) ||
      (a.tipo || '').toLowerCase().includes(q) ||
      (a.marca || '').toLowerCase().includes(q) ||
      (a.modelo || '').toLowerCase().includes(q) ||
      (a.serie || '').toLowerCase().includes(q) ||
      (a.estado || '').toLowerCase().includes(q) ||
      (a.asignado || '').toLowerCase().includes(q)
    );
    UIRenderer.renderActivos(filtered);
  },

  filtrarAsignaciones(query) {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      UIRenderer.renderAsignaciones();
      return;
    }
    const filtered = state.asignaciones.filter(a => {
      const ac = state.activos.find(x => x.id === a.activo_id);
      const codigo = ac ? ac.codigo : '';
      const marcaModelo = ac ? (ac.marca + ' ' + ac.modelo) : '';
      return (a.num || '').toLowerCase().includes(q) ||
        (a.usuario || '').toLowerCase().includes(q) ||
        (a.area || '').toLowerCase().includes(q) ||
        (a.estado || '').toLowerCase().includes(q) ||
        codigo.toLowerCase().includes(q) ||
        marcaModelo.toLowerCase().includes(q);
    });
    UIRenderer.renderAsignaciones(filtered);
  }
};

// Iniciar aplicación al cargar el DOM
document.addEventListener('DOMContentLoaded', () => App.init());
