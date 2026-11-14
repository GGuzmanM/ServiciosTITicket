/* ============================================================
   ASSET TI — CONTROLADOR MODULAR PRINCIPAL (APP MODULE)
   Enrutador, cargador dinámico de componentes HTML y eventos
   ============================================================ */

import { state, resetState } from './state.js';
import { ApiClient, Session } from './api.js';
import { togglePwd } from './utils/helpers.js';
import { Notify } from './utils/notify.js';
import { puedeVer, esAdmin, datosPermitidos, ROLES } from './utils/permisos.js';

// Importación de Vistas Modularizadas
import { HomeView } from './views/homeView.js';
import { ActivosView } from './views/activosView.js';
import { AsignacionesView } from './views/asignacionesView.js';
import { CombosView } from './views/combosView.js';
import { CorreosView } from './views/correosView.js';
import { ReportesView } from './views/reportesView.js';
import { PerfilView } from './views/perfilView.js';
import { UsuariosView } from './views/usuariosView.js';

// Importación de Modales Modularizados
import { ActivoModal } from './modals/activoModal.js';
import { UsuarioModal } from './modals/usuarioModal.js';
import { AsignacionModal } from './modals/asignacionModal.js';
import { ComboModal } from './modals/comboModal.js';
import { ReemplazarModal } from './modals/reemplazarModal.js';
import { HistorialModal } from './modals/historialModal.js';
import { CorreoModal } from './modals/correoModal.js';
import { IncidenciaModal } from './modals/incidenciaModal.js';
import { PdfModal } from './modals/pdfModal.js';

export class AppModular {

  static async init() {
    this.initTheme();
    this.startClock();
    await this.loadHTMLComponents();
    this.initRouter();
    this.bindEvents();
    // Si el token expira durante el uso, cualquier petición 401 dispara este evento
    window.addEventListener('auth:expired', (e) => this.handleSessionExpired(e.detail));
    await this.restoreSession();
  }

  /** F5 / nueva pestaña: si hay un JWT guardado, se valida con /api/auth/me y se entra directo. */
  static async restoreSession() {
    if (!Session.getToken()) { this.showLogin(); return; }
    try {
      const res = await ApiClient.me();
      state.currentUser = res.usuario;
      this.showApp();
      await this.loadAllData();
    } catch (e) {
      // Token vencido/inválido al recargar: se vuelve al login en silencio
      Session.clear();
      this.showLogin();
    }
  }

  static showApp() {
    this.renderSessionInfo();
    document.documentElement.removeAttribute('data-restoring');
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('app').classList.remove('hidden');
    // Re-evalúa la página actual con el rol ya conocido
    this.navigate(window.location.hash.replace('#', '') || 'home');
  }

  static showLogin() {
    delete document.body.dataset.rol;
    document.documentElement.removeAttribute('data-restoring');
    document.querySelectorAll('.modal-overlay.open, .pdf-modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('app').classList.add('hidden');
  }

  static handleSessionExpired(mensaje) {
    if (!state.currentUser) return; // ya está en el login
    resetState();
    this.showLogin();
    Notify.warning(mensaje || 'Inicia sesión nuevamente.', { title: 'Sesión finalizada' });
  }

  static initTheme() {
    let savedTheme = 'light';
    try { savedTheme = localStorage.getItem('assetti-theme') || 'light'; } catch (e) { /* almacenamiento bloqueado */ }
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeBtn(savedTheme);
  }

  static toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('assetti-theme', next); } catch (e) { /* almacenamiento bloqueado */ }
    this.updateThemeBtn(next);
  }

  static updateThemeBtn(theme) {
    const btn = document.getElementById('theme-toggle-btn');
    if (!btn) return;
    btn.innerHTML = theme === 'light'
      ? '<span class="theme-icon">☀️</span><span class="theme-text">Modo claro</span>'
      : '<span class="theme-icon">🌙</span><span class="theme-text">Modo oscuro</span>';
  }

  static setSyncStatus(ok, texto) {
    const pill = document.getElementById('live-pill');
    const txt = document.getElementById('live-pill-text');
    if (pill) pill.classList.toggle('offline', !ok);
    if (txt) txt.textContent = texto;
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

  static async loadHTMLComponents() {
    const views = ['home', 'activos', 'asignaciones', 'combos', 'correos', 'reportes', 'perfil', 'usuarios'];
    const modals = ['activoModal', 'usuarioModal', 'asignacionModal', 'comboModal', 'reemplazarModal', 'historialModal', 'correoModal', 'incidenciaModal', 'pdfModal'];

    const contentArea = document.getElementById('content');
    const modalsArea = document.getElementById('modals-container');

    if (contentArea) {
      let viewsHTML = '';
      for (const view of views) {
        try {
          const res = await fetch(`components/views/${view}.html`);
          if (res.ok) viewsHTML += await res.text();
        } catch (e) {
          console.error(`Error cargando vista ${view}:`, e);
        }
      }
      contentArea.innerHTML = viewsHTML;
    }

    if (modalsArea) {
      let modalsHTML = '';
      for (const modal of modals) {
        try {
          const res = await fetch(`components/modals/${modal}.html`);
          if (res.ok) modalsHTML += await res.text();
        } catch (e) {
          console.error(`Error cargando modal ${modal}:`, e);
        }
      }
      modalsArea.innerHTML = modalsHTML;
    }
  }

  static renderAllViews() {
    HomeView.render();
    ActivosView.render();
    AsignacionesView.render();
    CombosView.render();
    CorreosView.render();
    ReportesView.render();
    UsuariosView.render();
    PerfilView.render();
  }

  static async loadAllData() {
    try {
      // Solo se piden las colecciones que el rol puede ver (el backend respondería 403 al resto)
      const permitidos = datosPermitidos();
      const cargar = (nombre, fn) => permitidos.includes(nombre) ? fn() : Promise.resolve([]);
      const [activos, usuarios, combos, asignaciones, correos, reportes] = await Promise.all([
        cargar('activos', () => ApiClient.getActivos()),
        cargar('usuarios', () => ApiClient.getUsuarios()),
        cargar('combos', () => ApiClient.getCombos()),
        cargar('asignaciones', () => ApiClient.getAsignaciones()),
        cargar('correos', () => ApiClient.getCorreos()),
        cargar('reportes', () => ApiClient.getReportes())
      ]);

      state.activos = activos;
      state.usuarios = usuarios;
      state.combos = combos;
      state.asignaciones = asignaciones;
      state.correos = correos;
      state.reportes = reportes;

      this.renderAllViews();
      const navCount = document.getElementById('nav-count-activos');
      if (navCount) navCount.textContent = activos.length;
      const hora = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
      this.setSyncStatus(true, `Sincronizado · ${hora}`);
    } catch (e) {
      if (e.status === 401) return; // lo maneja handleSessionExpired
      this.setSyncStatus(false, 'Sin conexión');
      Notify.error(e.message, { title: 'No se pudieron cargar los datos' });
    }
  }

  static async doLogin() {
    const u = document.getElementById('login-user').value.trim();
    const p = document.getElementById('login-pass').value;
    if (!u || !p) {
      Notify.warning('Ingresa usuario y contraseña.', { title: 'Faltan datos' });
      return;
    }

    try {
      const res = await ApiClient.login(u, p);
      if (res.success) {
        // El usuario autenticado alimenta perfil, actas PDF e incidencias
        state.currentUser = res.usuario;
        this.showApp();
        Notify.success(`Hola, ${res.usuario.nombre.split(' ')[0]}. Sesión válida por ${Math.round((res.expiresIn || 0) / 3600)} horas.`, { title: 'Bienvenido' });
        await this.loadAllData();
      }
    } catch (e) {
      Notify.error(e.message || 'Credenciales incorrectas o error en el servidor.', { title: 'No se pudo iniciar sesión' });
    }
  }

  static renderSessionInfo() {
    const user = state.currentUser;
    if (!user) return;
    const iniciales = user.nombre.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('topbar-avatar', iniciales);
    set('sb-user-avatar', iniciales);
    set('sb-user-name', user.nombre);
    set('sb-user-mail', user.correo);
    set('sb-user-rol', user.rol);
    const avatar = document.getElementById('topbar-avatar');
    if (avatar) avatar.title = `${user.nombre} — ${user.rol}`;
    this.aplicarRol();
  }

  /** Ajusta menú y textos al rol. Los botones usan las clases solo-admin / solo-super / solo-usuario (ver CSS). */
  static aplicarRol() {
    const rol = state.currentUser ? state.currentUser.rol : '';
    document.body.dataset.rol = rol;
    document.querySelectorAll('.nav-item[data-page]').forEach(n => { n.hidden = !puedeVer(n.dataset.page); });
    const ticketsLabel = document.querySelector('.nav-item[data-page="reportes"] .nav-label');
    if (ticketsLabel) ticketsLabel.textContent = rol === ROLES.USUARIO ? 'Mis tickets' : 'Tickets de soporte';
  }

  static setMobileSidebar(open) {
    document.getElementById('sidebar')?.classList.toggle('open', open);
    document.getElementById('sidebar-backdrop')?.classList.toggle('open', open);
  }

  static async doLogout() {
    if (await Notify.confirm({ title: '¿Cerrar sesión?', message: 'Tendrás que ingresar tus credenciales nuevamente.', confirmText: 'Cerrar sesión' })) {
      ApiClient.logout();
      resetState();
      document.getElementById('login-pass').value = '';
      Notify.clear();
      this.showLogin();
      Notify.info('Cerraste sesión correctamente.', { title: 'Hasta pronto' });
    }
  }

  static navigate(page, el) {
    const validPages = ['home', 'activos', 'asignaciones', 'combos', 'correos', 'reportes', 'perfil', 'usuarios'];
    if (!validPages.includes(page)) page = 'home';
    // Una página fuera del rol (p. ej. escribiendo #usuarios en la URL) redirige al inicio
    if (state.currentUser && !puedeVer(page)) page = 'home';

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.classList.add('active');

    const navItem = el || document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.classList.add('active');

    // Actualizar la URL de la barra de navegación del navegador (e.g. /#activos)
    if (window.location.hash !== '#' + page) {
      history.pushState(null, '', '#' + page);
    }

    // Título + miga de pan del topbar
    const names = {
      home: ['Inicio', 'Panel general'], activos: ['Activos', 'Inventario TI'],
      asignaciones: ['Asignaciones', 'Actas de entrega y devolución'], combos: ['Combos', 'Estaciones de trabajo'],
      correos: ['Correos', 'Cuentas corporativas'], reportes: [esAdmin() ? 'Tickets' : 'Mis tickets', 'Soporte TI'],
      perfil: ['Mi perfil', 'Cuenta'], usuarios: ['Usuarios', 'Colaboradores y permisos']
    };
    const [titulo, crumb] = names[page] || [page, ''];
    const titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = titulo;
    const crumbEl = document.getElementById('topbar-crumb');
    if (crumbEl) crumbEl.textContent = crumb;
    document.title = `${titulo} · AssetTI`;
    this.setMobileSidebar(false);
    document.getElementById('content')?.scrollTo(0, 0);

    if (page === 'activos') ActivosView.render();
    if (page === 'asignaciones') AsignacionesView.render();
    if (page === 'combos') CombosView.render();
    if (page === 'correos') CorreosView.render();
    if (page === 'reportes') ReportesView.render();
    if (page === 'usuarios') UsuariosView.render();
    if (page === 'perfil') PerfilView.render();
    if (page === 'home') HomeView.render();
  }

  static initRouter() {
    const handleRoute = () => {
      const hash = window.location.hash.replace('#', '') || 'home';
      this.navigate(hash);
    };

    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('popstate', handleRoute);

    // Cargar ruta según hash inicial
    handleRoute();
  }

  static toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    sidebar.classList.toggle('collapsed');
    const isCollapsed = sidebar.classList.contains('collapsed');
    const toggleBtn = document.getElementById('sidebar-toggle');
    if (toggleBtn) toggleBtn.textContent = isCollapsed ? '▶' : '◀';
  }

  static openModal(id) {
    const modalEl = document.getElementById(id);
    if (modalEl) modalEl.classList.add('open');

    if (id === 'modal-nueva-asignacion') AsignacionModal.initWizard();
    // Solo se limpia el formulario al crear; al editar ya viene cargado por ActivoModal.editar()
    if (id === 'modal-nuevo-activo' && !state.currentActivoId) ActivoModal.prepararNuevo();
    if (id === 'modal-nueva-incidencia') IncidenciaModal.init();
    if (id === 'modal-nuevo-usuario') UsuarioModal.prepararNuevo();
    if (id === 'modal-nuevo-correo') CorreoModal.prepararNuevo();
    if (id === 'modal-nuevo-combo') ComboModal.poblarUsuarios();
  }

  static closeModal(id) {
    const modalEl = document.getElementById(id);
    if (modalEl) modalEl.classList.remove('open');
  }

  static bindEvents() {
    // Delegación global de eventos de clic.
    // Mientras una acción asíncrona está en curso, su botón queda bloqueado (evita dobles envíos).
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('button');
      if (btn && btn.getAttribute('aria-busy') === 'true') return;
      if (btn) btn.setAttribute('aria-busy', 'true');
      try {
        await this.handleClick(e);
      } finally {
        if (btn) btn.removeAttribute('aria-busy');
      }
    });

    // Enter en el formulario de login
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.target.id === 'login-user' || e.target.id === 'login-pass')) this.doLogin();
    });

    this.bindFormEvents();
  }

  static async handleClick(e) {
      const target = e.target;
      // ID del botón/elemento clicado aunque el clic caiga sobre un ícono interno (svg, span)
      const tid = (target.closest('button[id], [id^="btn-"]') || target).id;

      // Navegación Sidebar
      const navItem = target.closest('.nav-item[data-page]');
      if (navItem) {
        this.navigate(navItem.dataset.page, navItem);
        return;
      }

      // Enlaces internos a otras páginas (tarjetas del inicio, "Ver todas", alertas)
      const pageLink = target.closest('[data-page-link]');
      if (pageLink) { this.navigate(pageLink.dataset.pageLink); return; }

      // Acción rápida: nueva asignación
      if (tid === 'btn-quick-asignacion') { this.navigate('asignaciones'); this.openModal('modal-nueva-asignacion'); return; }

      // Menú móvil, fondo oscuro y avatar del topbar
      if (target.closest('#mobile-menu-btn')) { this.setMobileSidebar(true); return; }
      if (tid === 'sidebar-backdrop') { this.setMobileSidebar(false); return; }

      // Sidebar toggle
      if (tid === 'sidebar-toggle' || target.closest('#sidebar-toggle')) {
        this.toggleSidebar();
        return;
      }

      // Theme toggle
      if (tid === 'theme-toggle-btn' || target.closest('#theme-toggle-btn')) {
        this.toggleTheme();
        return;
      }

      // Login y Logout
      if (tid === 'btn-do-login') {
        await this.doLogin();
        return;
      }
      if (target.closest('#btn-do-logout')) {
        await this.doLogout();
        return;
      }

      // Botón Mostrar/Ocultar Contraseña
      const pwdBtn = target.closest('.pwd-toggle[data-toggle-pwd]');
      if (pwdBtn) {
        togglePwd(pwdBtn.dataset.togglePwd, pwdBtn);
        return;
      }

      // Cerrar Modales
      const closeBtn = target.closest('[data-close]');
      if (closeBtn) {
        this.closeModal(closeBtn.dataset.close);
        return;
      }

      // Clic fuera del modal overlay para cerrar
      if (target.classList.contains('modal-overlay') || target.classList.contains('pdf-modal-overlay')) {
        target.classList.remove('open');
        return;
      }

      // --- ACCIONES DE ACTIVOS ---
      if (tid === 'btn-nuevo-activo' || tid === 'btn-quick-activo') {
        state.currentActivoId = null;
        if (tid === 'btn-quick-activo') this.navigate('activos', document.querySelector('.nav-item[data-page="activos"]'));
        this.openModal('modal-nuevo-activo');
        return;
      }
      if (tid === 'btn-save-activo') {
        await ActivoModal.guardar(async () => {
          this.closeModal('modal-nuevo-activo');
          await this.loadAllData();
        });
        return;
      }
      const btnEditActivo = target.closest('.btn-editar-activo');
      if (btnEditActivo) {
        ActivoModal.editar(parseInt(btnEditActivo.dataset.id), (id) => this.openModal(id));
        return;
      }
      const btnDelActivo = target.closest('.btn-eliminar-activo');
      if (btnDelActivo) {
        await ActivoModal.eliminar(parseInt(btnDelActivo.dataset.id), () => this.loadAllData());
        return;
      }
      const btnHist = target.closest('.btn-ver-historial');
      if (btnHist) {
        await HistorialModal.verHistorial(parseInt(btnHist.dataset.id), (id) => this.openModal(id));
        return;
      }

      // --- ACCIONES DE USUARIOS ---
      if (tid === 'btn-nuevo-usuario') {
        this.openModal('modal-nuevo-usuario');
        return;
      }
      if (tid === 'btn-save-usuario') {
        await UsuarioModal.guardar(async () => {
          this.closeModal('modal-nuevo-usuario');
          await this.loadAllData();
        });
        return;
      }
      const btnDelUsuario = target.closest('.btn-eliminar-usuario');
      if (btnDelUsuario) {
        await UsuarioModal.eliminar(parseInt(btnDelUsuario.dataset.id), () => this.loadAllData());
        return;
      }

      // --- WIZARD DE ASIGNACIÓN ---
      if (tid === 'btn-nueva-asignacion') {
        this.openModal('modal-nueva-asignacion');
        return;
      }
      const cardArea = target.closest('.card-area');
      if (cardArea) {
        AsignacionModal.selectArea(cardArea.dataset.area, cardArea);
        return;
      }
      const cardUser = target.closest('.card-user');
      if (cardUser) {
        AsignacionModal.selectUsuario(cardUser.dataset.usuario, cardUser);
        return;
      }
      const cardActivo = target.closest('.card-activo');
      if (cardActivo) {
        AsignacionModal.selectActivo(parseInt(cardActivo.dataset.id), cardActivo);
        return;
      }
      if (tid === 'btn-step1-next') AsignacionModal.step(2);
      if (tid === 'btn-step2-back') AsignacionModal.step(1);
      if (tid === 'btn-step2-next') AsignacionModal.step(3);
      if (tid === 'btn-step3-back') AsignacionModal.step(2);
      if (tid === 'btn-step3-next') AsignacionModal.step(4);
      if (tid === 'btn-step4-back') AsignacionModal.step(3);
      if (tid === 'btn-save-asignacion') {
        await AsignacionModal.guardar(async () => {
          this.closeModal('modal-nueva-asignacion');
          await this.loadAllData();
        });
        return;
      }
      const btnDevolver = target.closest('.btn-devolver-asig');
      if (btnDevolver) {
        await AsignacionModal.devolver(parseInt(btnDevolver.dataset.id), () => this.loadAllData());
        return;
      }

      // --- ACTAS PDF ---
      if (tid === 'btn-print-pdf' || target.closest('#btn-print-pdf')) {
        PdfModal.imprimir();
        return;
      }
      const btnEntrega = target.closest('.btn-acta-entrega');
      if (btnEntrega) {
        PdfModal.abrirEntrega(parseInt(btnEntrega.dataset.id), (id) => this.openModal(id));
        return;
      }
      const btnDevolucion = target.closest('.btn-acta-devolucion');
      if (btnDevolucion) {
        PdfModal.abrirDevolucion(parseInt(btnDevolucion.dataset.id), (id) => this.openModal(id));
        return;
      }

      // --- ACCIONES DE COMBOS ---
      if (tid === 'btn-nuevo-combo' || tid === 'btn-quick-combo') {
        if (tid === 'btn-quick-combo') this.navigate('combos', document.querySelector('.nav-item[data-page="combos"]'));
        this.openModal('modal-nuevo-combo');
        return;
      }
      if (tid === 'btn-save-combo') {
        await ComboModal.guardar(async () => {
          this.closeModal('modal-nuevo-combo');
          await this.loadAllData();
        });
        return;
      }
      const btnDelCombo = target.closest('.btn-eliminar-combo');
      if (btnDelCombo) {
        await ComboModal.eliminar(btnDelCombo.dataset.id, () => this.loadAllData());
        return;
      }
      const btnReemplazarComp = target.closest('.btn-reemplazar-comp');
      if (btnReemplazarComp) {
        ReemplazarModal.abrirPorActivo(parseInt(btnReemplazarComp.dataset.id), (id) => this.openModal(id));
        return;
      }
      const btnReemplazarCombo = target.closest('.btn-reemplazar-combo');
      if (btnReemplazarCombo) {
        ReemplazarModal.abrirPorCombo(btnReemplazarCombo.dataset.comboId, btnReemplazarCombo.dataset.tipo, (id) => this.openModal(id));
        return;
      }
      if (tid === 'btn-confirm-reemplazo') {
        await ReemplazarModal.confirmar(async () => {
          this.closeModal('modal-reemplazar-comp');
          await this.loadAllData();
        });
        return;
      }

      // --- ACCIONES DE CORREOS ---
      if (tid === 'btn-nuevo-correo') {
        this.openModal('modal-nuevo-correo');
        return;
      }
      if (tid === 'btn-save-correo') {
        await CorreoModal.guardar(async () => {
          this.closeModal('modal-nuevo-correo');
          await this.loadAllData();
        });
        return;
      }
      const btnDelCorreo = target.closest('.btn-eliminar-correo');
      if (btnDelCorreo) {
        await CorreoModal.eliminar(parseInt(btnDelCorreo.dataset.id), () => this.loadAllData());
        return;
      }

      // --- ACCIONES DE TICKETS ---
      const tabTicket = target.closest('[data-tk-filtro]');
      if (tabTicket) { ReportesView.setFiltroEstado(tabTicket.dataset.tkFiltro); return; }
      if (tid === 'btn-nueva-incidencia' || tid === 'btn-quick-reporte' || tid === 'btn-quick-reporte-user') {
        if (tid !== 'btn-nueva-incidencia') this.navigate('reportes', document.querySelector('.nav-item[data-page="reportes"]'));
        this.openModal('modal-nueva-incidencia');
        return;
      }
      if (tid === 'btn-save-incidencia') {
        await IncidenciaModal.guardar(async () => {
          this.closeModal('modal-nueva-incidencia');
          await this.loadAllData();
        });
        return;
      }
      const btnResolverReporte = target.closest('.btn-resolver-reporte');
      if (btnResolverReporte) {
        await IncidenciaModal.cambiarEstado(parseInt(btnResolverReporte.dataset.id), () => this.loadAllData());
        return;
      }
      const btnDelReporte = target.closest('.btn-eliminar-reporte');
      if (btnDelReporte) {
        await IncidenciaModal.eliminar(parseInt(btnDelReporte.dataset.id), () => this.loadAllData());
        return;
      }
  }

  static bindFormEvents() {
    // Eventos onchange e oninput específicos
    document.addEventListener('change', (e) => {
      if (e.target.id === 'a-tipo') ActivoModal.generarCodigoAuto();
      if (e.target.id === 'combo-tipo') ComboModal.renderComponentesForm();
      if (e.target.id === 'i-tipo') IncidenciaModal.actualizarPrioridad();
    });

    document.addEventListener('input', (e) => {
      if (e.target.id === 'as-buscar-activo') AsignacionModal.renderActivosCards(e.target.value);
      if (e.target.id === 'i-desc') IncidenciaModal.actualizarContador();
      // Buscadores de las vistas (data-filter="activos|asignaciones|combos")
      const filtro = e.target.dataset ? e.target.dataset.filter : null;
      if (filtro === 'activos') ActivosView.render(e.target.value);
      if (filtro === 'asignaciones') AsignacionesView.render(e.target.value);
      if (filtro === 'combos') CombosView.render(e.target.value);
      if (filtro === 'reportes') ReportesView.render(e.target.value);
      // Al corregir un campo marcado como inválido se quita la marca
      if (e.target.classList && e.target.classList.contains('input-invalid')) e.target.classList.remove('input-invalid');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => AppModular.init());
