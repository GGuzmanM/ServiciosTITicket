/* ============================================================
   ASSET TI — VISTA DE TICKETS DE SOPORTE (REPORTES VIEW MODULE)
   Admins: todos los tickets + atender/resolver/eliminar.
   Usuario: solo sus tickets (los filtra el backend), sin acciones.
   ============================================================ */

import { state } from '../state.js';
import { badgePrioridad, badgeEstadoR, esc, personCell, emptyRow, coincide } from '../utils/helpers.js';
import { puede, esAdmin } from '../utils/permisos.js';

// Flujo: Abierto -> En proceso -> Resuelto (el backend valida la transición y el rol)
function accionEstado(r) {
  if (r.estado === 'Abierto') return `<button class="btn btn-sm btn-blue btn-resolver-reporte" data-id="${r.id}" title="Tomar el ticket">▶ Atender</button>`;
  if (r.estado === 'En proceso') return `<button class="btn btn-sm btn-success btn-resolver-reporte" data-id="${r.id}">✅ Resolver</button>`;
  return '';
}

function fechas(r) {
  const res = r.fecha_resolucion ? `<small style="color:var(--success)">Resuelto ${esc(r.fecha_resolucion)}</small>` : '<small>—</small>';
  return `<div class="date-cell">${esc(r.fecha)}${res}</div>`;
}

export class ReportesView {
  static filtroEstado = 'todos';
  static filtro = '';

  static setFiltroEstado(estado) {
    ReportesView.filtroEstado = estado;
    document.querySelectorAll('[data-tk-filtro]').forEach(b => b.classList.toggle('active', b.dataset.tkFiltro === estado));
    ReportesView.render();
  }

  static render(q = ReportesView.filtro) {
    ReportesView.filtro = q || '';
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const reps = state.reportes;
    const n = (estado) => reps.filter(r => r.estado === estado).length;

    // Títulos según rol
    set('tk-titulo', esAdmin() ? 'Tickets de soporte' : 'Mis tickets');
    set('tk-subtitulo', esAdmin()
      ? 'Solicitudes al área de TI · flujo Abierto → En proceso → Resuelto'
      : 'Tus solicitudes al área de TI y su estado de atención');

    set('rep-stat-abiertos', n('Abierto'));
    set('rep-stat-proceso', n('En proceso'));
    set('rep-stat-resueltos', n('Resuelto'));
    set('rep-stat-criticos', reps.filter(r => r.estado !== 'Resuelto' && (r.prioridad === 'Alta' || r.prioridad === 'Crítica')).length);
    set('tk-n-todos', reps.length);
    set('tk-n-abierto', n('Abierto'));
    set('tk-n-proceso', n('En proceso'));
    set('tk-n-resuelto', n('Resuelto'));

    const tbody = document.getElementById('tbody-reportes');
    if (tbody) {
      const atender = puede('tickets.atender');
      const eliminar = puede('tickets.eliminar');
      const visibles = reps
        .filter(r => ReportesView.filtroEstado === 'todos' || r.estado === ReportesView.filtroEstado)
        .filter(r => coincide(ReportesView.filtro, `#${String(r.id).padStart(3, '0')}`, r.usuario, r.tipo, r.descripcion, r.activo, r.tecnico))
        .slice().reverse(); // más recientes primero

      tbody.innerHTML = visibles.map(r => `
        <tr>
          <td><span class="code-accent">#${String(r.id).padStart(3, '0')}</span></td>
          <td class="solo-admin">${personCell(r.usuario)}</td>
          <td><span class="role-pill role-user">${esc(r.tipo)}</span></td>
          <td class="desc-cell">${esc(r.descripcion)}${r.activo ? `<div class="cell-meta" style="margin-top:3px"><span class="code-tag">${esc(r.activo)}</span></div>` : ''}</td>
          <td>${badgePrioridad(r.prioridad)}</td>
          <td>${badgeEstadoR(r.estado)}</td>
          <td>${r.tecnico ? personCell(r.tecnico, 'Área de TI') : '<span class="text-muted">Sin asignar</span>'}</td>
          <td>${fechas(r)}</td>
          <td class="actions solo-admin"><div class="btn-group">
            ${atender ? accionEstado(r) : ''}
            ${eliminar ? `<button class="btn btn-sm btn-danger btn-eliminar-reporte" data-id="${r.id}" title="Eliminar">🗑️</button>` : ''}
          </div></td>
        </tr>`).join('') || emptyRow(9, ReportesView.filtro || ReportesView.filtroEstado !== 'todos'
          ? 'Ningún ticket coincide con el filtro'
          : (esAdmin() ? 'Sin tickets registrados' : 'Aún no has creado tickets'));
    }

    const badge = document.getElementById('badge-reportes');
    if (badge) {
      // Admins: tickets abiertos por atender. Usuario: sus tickets pendientes.
      const cuenta = esAdmin() ? n('Abierto') : reps.filter(r => r.estado !== 'Resuelto').length;
      badge.textContent = cuenta;
      badge.dataset.count = cuenta;
    }
  }
}
