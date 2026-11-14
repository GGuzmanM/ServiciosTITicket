/* ============================================================
   ASSET TI — VISTA DE INICIO / DASHBOARD (HOME VIEW MODULE)
   Todas las cifras se calculan con los datos reales del estado.
   ============================================================ */

import { state } from '../state.js';
import { tipoIcon, esc, badgeEstado, badgeEstadoR, deviceCell, personCell, dateCell } from '../utils/helpers.js';
import { esAdmin } from '../utils/permisos.js';

// Agrupación de tipos de activo en categorías para el gráfico de distribución
const CATEGORIAS = [
  { nombre: '💻 Laptops y PCs', tipos: ['Laptop', 'Desktop / CPU', 'Servidor'], color: '' },
  { nombre: '🖥 Monitores', tipos: ['Monitor'], color: 'purple' },
  { nombre: '⌨️ Periféricos', tipos: ['Teclado', 'Mouse', 'Lector de códigos', 'Cargador'], color: 'green' },
  { nombre: '📱 Telefonía', tipos: ['Teléfono móvil'], color: 'warn' },
  { nombre: '🖨️ Impresión, red y energía', tipos: ['Impresora', 'Switch', 'Router', 'UPS'], color: 'red' }
];

const pct = (n, total) => (total ? Math.round((n / total) * 1000) / 10 : 0);

export class HomeView {
  static render() {
    // El rol Usuario tiene su propio inicio (sus equipos y sus tickets)
    if (state.currentUser && !esAdmin()) { this.renderUsuario(); return; }

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const activos = state.activos;
    const total = activos.length;
    const asignados = activos.filter(a => a.estado === 'Asignado');
    const disponibles = activos.filter(a => a.estado === 'Disponible');
    const fuera = activos.filter(a => a.estado === 'En mantenimiento' || a.estado === 'Dado de baja');
    const pendientes = state.reportes.filter(r => r.estado !== 'Resuelto');

    // KPIs
    set('hs-total', total);
    set('hs-total-sub', `${fuera.length} fuera de operación`);
    set('hs-asig', asignados.length);
    set('hs-asig-note', `${pct(asignados.length, total)}% tasa de uso`);
    const bar = document.getElementById('hs-asig-bar');
    if (bar) bar.style.width = `${pct(asignados.length, total)}%`;
    const personas = new Set(asignados.map(a => a.asignado).filter(Boolean)).size;
    set('hs-asig-sub', `${personas} colaborador${personas !== 1 ? 'es' : ''}`);
    set('hs-disp', disponibles.length);
    set('hs-disp-sub', `${pct(disponibles.length, total)}%`);
    set('hs-inc', pendientes.length);
    const abiertos = pendientes.filter(r => r.estado === 'Abierto').length;
    set('hs-inc-sub', `${abiertos} abiertas · ${pendientes.length - abiertos} en curso`);
    set('hs-inc-crit', `${pendientes.filter(r => r.prioridad === 'Crítica' || r.prioridad === 'Alta').length} urgentes`);

    this.renderUltimasAsignaciones();
    this.renderMantenimiento(fuera);
    this.renderAlertas(fuera, pendientes, disponibles);
    this.renderDistribucion(total);
  }

  /** Inicio del rol Usuario: el backend ya devuelve solo SUS activos y SUS tickets. */
  static renderUsuario() {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const user = state.currentUser;
    const hora = new Date().getHours();
    const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
    set('uh-saludo', `${saludo}, ${user.nombre.split(' ')[0]} 👋`);

    const tickets = state.reportes;
    const pendientes = tickets.filter(r => r.estado !== 'Resuelto');
    set('uh-equipos', state.activos.length);
    set('uh-pendientes', pendientes.length);
    set('uh-pendientes-sub', pendientes.length ? `${pendientes.filter(r => r.estado === 'En proceso').length} en atención` : 'todo al día');
    set('uh-resueltos', tickets.length - pendientes.length);

    const tbody = document.getElementById('uh-tickets');
    if (tbody) {
      tbody.innerHTML = tickets.slice(-5).reverse().map(r => `<tr>
        <td><span class="code-accent">#${String(r.id).padStart(3, '0')}</span></td>
        <td><span class="role-pill role-user">${esc(r.tipo)}</span></td>
        <td class="desc-cell">${esc(r.descripcion)}</td>
        <td>${badgeEstadoR(r.estado)}</td>
        <td>${r.tecnico ? personCell(r.tecnico, 'Área de TI') : '<span class="text-muted">Pendiente</span>'}</td>
      </tr>`).join('') || '<tr class="empty-row"><td colspan="5">Aún no has creado tickets. ¡Usa el botón de arriba!</td></tr>';
    }

    const lista = document.getElementById('uh-equipos-list');
    if (lista) {
      lista.innerHTML = state.activos.length
        ? state.activos.map(a => `<div class="assign-card" style="justify-content:space-between">${deviceCell(a)}${badgeEstado(a.estado)}</div>`).join('')
        : '<div class="empty-state"><div class="empty-ico">💼</div><strong>Sin equipos a tu cargo</strong>Cuando TI te asigne un equipo aparecerá aquí.</div>';
    }
  }

  static renderUltimasAsignaciones() {
    const activosPorId = new Map(state.activos.map(a => [a.id, a]));
    const usuariosPorNombre = new Map(state.usuarios.map(u => [`${u.nombre} ${u.apellido}`, u]));
    const activas = state.asignaciones.filter(a => a.estado === 'Activa').length;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('home-asig-total', `Total: ${activas} activa${activas !== 1 ? 's' : ''}`);

    const ult = state.asignaciones.slice(-6).reverse();
    const tbody = document.getElementById('home-asig-tbody');
    if (!tbody) return;
    tbody.innerHTML = ult.map(a => {
      const ac = activosPorId.get(a.activo_id);
      const u = usuariosPorNombre.get(a.usuario);
      return `<tr>
        <td>${ac ? deviceCell(ac) : '—'}</td>
        <td>${personCell(a.usuario, u ? u.area : a.area)}</td>
        <td>${dateCell(a.fecha_entrega)}</td>
        <td>${a.estado === 'Activa' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Devuelta</span>'}</td>
      </tr>`;
    }).join('') || '<tr class="empty-row"><td colspan="4">Sin asignaciones registradas</td></tr>';
  }

  static renderMantenimiento(fuera) {
    const cont = document.getElementById('home-mant-list');
    if (!cont) return;
    if (!fuera.length) {
      cont.innerHTML = '<div class="empty-state"><div class="empty-ico">✅</div><strong>Todo operativo</strong>No hay equipos en mantenimiento ni dados de baja.</div>';
      return;
    }
    cont.innerHTML = fuera.slice(0, 6).map(a => {
      const color = a.estado === 'Dado de baja' ? 'var(--danger)' : 'var(--warn)';
      const detalle = [a.combo_id ? `En combo ${a.combo_id} — requiere reemplazo` : 'Sin combo', a.obs].filter(Boolean).join(' · ');
      return `<div class="timeline-item">
        <span class="dot" style="color:${color}"></span>
        <div class="timeline-body">
          <div>
            <strong>${tipoIcon(a.tipo)} ${esc(a.marca)} ${esc(a.modelo)} <span class="code-tag">${esc(a.codigo)}</span></strong>
            <p>${esc(detalle)}</p>
          </div>
          ${badgeEstado(a.estado)}
        </div>
      </div>`;
    }).join('');
  }

  static renderAlertas(fuera, pendientes, disponibles) {
    const cont = document.getElementById('home-alerts');
    if (!cont) return;
    const alertas = [];
    const criticas = pendientes.filter(r => r.prioridad === 'Crítica');
    if (criticas.length) alertas.push({ ico: '🚨', tono: 'red', titulo: `${criticas.length} incidencia${criticas.length > 1 ? 's' : ''} crítica${criticas.length > 1 ? 's' : ''}`, texto: 'Requieren atención inmediata del área de TI.', link: 'reportes' });
    const enCombo = fuera.filter(a => a.combo_id);
    if (enCombo.length) alertas.push({ ico: '🔄', tono: 'warn', titulo: `${enCombo.length} componente${enCombo.length > 1 ? 's' : ''} por reemplazar`, texto: 'Hay combos con equipos en mantenimiento o de baja.', link: 'combos' });
    if (!disponibles.length && state.activos.length) alertas.push({ ico: '📭', tono: 'warn', titulo: 'Sin stock disponible', texto: 'No quedan activos libres para nuevas entregas.', link: 'activos' });

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('home-alert-count', `${alertas.length} activa${alertas.length !== 1 ? 's' : ''}`);

    cont.innerHTML = alertas.length ? `<div class="timeline">${alertas.map(al => `
      <div class="timeline-item" style="cursor:pointer" data-page-link="${al.link}">
        <span class="stat-ico tint-${al.tono}" style="font-size:15px">${al.ico}</span>
        <div class="timeline-body"><div><strong>${al.titulo}</strong><p>${al.texto}</p></div></div>
      </div>`).join('')}</div>`
      : '<div class="empty-state"><div class="empty-ico">🔔</div><strong>Sin alertas</strong>El inventario y los reportes están al día.</div>';
  }

  static renderDistribucion(total) {
    const cont = document.getElementById('home-dist');
    if (!cont) return;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('home-dist-total', `${total} items`);

    const conocidos = new Set(CATEGORIAS.flatMap(c => c.tipos));
    const filas = CATEGORIAS.map(c => ({ ...c, n: state.activos.filter(a => c.tipos.includes(a.tipo)).length }));
    const otros = state.activos.filter(a => !conocidos.has(a.tipo)).length;
    if (otros) filas.push({ nombre: '📦 Otros', n: otros, color: '' });

    cont.innerHTML = filas.filter(f => f.n > 0).map(f => `
      <div class="dist-row">
        <div class="dist-row-top"><span>${f.nombre}</span><span class="mono">${f.n} (${pct(f.n, total)}%)</span></div>
        <div class="progress ${f.color}"><span style="width:${pct(f.n, total)}%"></span></div>
      </div>`).join('') || '<p class="text-sm text-muted">Sin activos registrados.</p>';
  }
}
