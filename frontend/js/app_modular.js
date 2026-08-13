/* ============================================================
   ASSET TI — CONTROLADOR MODULAR PRINCIPAL (APP MODULE)
   Enrutador, cargador dinámico de componentes HTML y eventos
   ============================================================ */

import { state } from './state.js';
import { ApiClient } from './api.js';
import { togglePwd } from './utils/helpers.js';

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

      this.renderAllViews();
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
    const validPages = ['home', 'activos', 'asignaciones', 'combos', 'correos', 'reportes', 'perfil', 'usuarios'];
    if (!validPages.includes(page)) page = 'home';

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

    const names = {
      home: 'Inicio', activos: 'Activos TI', asignaciones: 'Asignaciones',
      combos: 'Combos de Equipo', correos: 'Gestión de Correos',
      reportes: 'Reportes de Incidencias', perfil: 'Mi Perfil', usuarios: 'Usuarios del Sistema'
    };
    const titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = names[page] || page;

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
    if (id === 'modal-nuevo-activo') ActivoModal.prepararNuevo();
    if (id === 'modal-nueva-incidencia') IncidenciaModal.init();
    if (id === 'modal-nuevo-usuario') UsuarioModal.poblarAreaSelect('u-area');
    if (id === 'modal-nuevo-combo') ComboModal.poblarUsuarios();
  }

  static closeModal(id) {
    const modalEl = document.getElementById(id);
    if (modalEl) modalEl.classList.remove('open');
  }

  static bindEvents() {
    // Delegación global de eventos de clic
    document.addEventListener('click', async (e) => {
      const target = e.target;

      // Navegación Sidebar
      const navItem = target.closest('.nav-item[data-page]');
      if (navItem) {
        this.navigate(navItem.dataset.page, navItem);
        return;
      }

      // Sidebar toggle
      if (target.id === 'sidebar-toggle' || target.closest('#sidebar-toggle')) {
        this.toggleSidebar();
        return;
      }

      // Theme toggle
      if (target.id === 'theme-toggle-btn' || target.closest('#theme-toggle-btn')) {
        this.toggleTheme();
        return;
      }

      // Login y Logout
      if (target.id === 'btn-do-login') {
        await this.doLogin();
        return;
      }
      if (target.closest('#btn-do-logout')) {
        this.doLogout();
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
      if (target.id === 'btn-nuevo-activo' || target.id === 'btn-quick-activo') {
        if (target.id === 'btn-quick-activo') this.navigate('activos', document.querySelector('.nav-item[data-page="activos"]'));
        this.openModal('modal-nuevo-activo');
        return;
      }
      if (target.id === 'btn-save-activo') {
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
      if (target.id === 'btn-nuevo-usuario') {
        this.openModal('modal-nuevo-usuario');
        return;
      }
      if (target.id === 'btn-save-usuario') {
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
      if (target.id === 'btn-nueva-asignacion') {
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
      if (target.id === 'btn-step1-next') AsignacionModal.step(2);
      if (target.id === 'btn-step2-back') AsignacionModal.step(1);
      if (target.id === 'btn-step2-next') AsignacionModal.step(3);
      if (target.id === 'btn-step3-back') AsignacionModal.step(2);
      if (target.id === 'btn-step3-next') AsignacionModal.step(4);
      if (target.id === 'btn-step4-back') AsignacionModal.step(3);
      if (target.id === 'btn-save-asignacion') {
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
      if (target.id === 'btn-print-pdf' || target.closest('#btn-print-pdf')) {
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
      if (target.id === 'btn-nuevo-combo' || target.id === 'btn-quick-combo') {
        if (target.id === 'btn-quick-combo') this.navigate('combos', document.querySelector('.nav-item[data-page="combos"]'));
        this.openModal('modal-nuevo-combo');
        return;
      }
      if (target.id === 'btn-save-combo') {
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
      if (target.id === 'btn-confirm-reemplazo') {
        await ReemplazarModal.confirmar(async () => {
          this.closeModal('modal-reemplazar-comp');
          await this.loadAllData();
        });
        return;
      }

      // --- ACCIONES DE CORREOS ---
      if (target.id === 'btn-nuevo-correo') {
        this.openModal('modal-nuevo-correo');
        return;
      }
      if (target.id === 'btn-save-correo') {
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

      // --- ACCIONES DE REPORTES / INCIDENCIAS ---
      if (target.id === 'btn-nueva-incidencia' || target.id === 'btn-quick-reporte') {
        if (target.id === 'btn-quick-reporte') this.navigate('reportes', document.querySelector('.nav-item[data-page="reportes"]'));
        this.openModal('modal-nueva-incidencia');
        return;
      }
      if (target.id === 'btn-save-incidencia') {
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
    });

    // Eventos onchange e oninput específicos
    document.addEventListener('change', (e) => {
      if (e.target.id === 'a-tipo') ActivoModal.generarCodigoAuto();
      if (e.target.id === 'combo-tipo') ComboModal.renderComponentesForm();
    });

    document.addEventListener('input', (e) => {
      if (e.target.id === 'as-buscar-activo') AsignacionModal.renderActivosCards(e.target.value);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => AppModular.init());
