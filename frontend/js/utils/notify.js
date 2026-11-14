/* ============================================================
   ASSET TI — NOTIFICACIONES TOAST Y DIÁLOGO DE CONFIRMACIÓN
   Reemplaza alert() y confirm() del navegador.
     Notify.success('Activo guardado')
     Notify.error('No se pudo guardar', { title: 'Error' })
     if (await Notify.confirm({ title: '¿Eliminar?', message: '...', danger: true })) { ... }
   ============================================================ */

const ICONOS = {
  success: '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>',
  error: '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>',
  warning: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>',
  info: '<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>'
};
const TITULOS = { success: 'Listo', error: 'Error', warning: 'Atención', info: 'Información' };
// Duración por defecto (ms): los errores se leen con más calma
const DURACION = { success: 3500, info: 4000, warning: 5500, error: 7000 };
const MAX_TOASTS = 4;

function svg(tipo) {
  return `<svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">${ICONOS[tipo]}</svg>`;
}

function contenedor() {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    c.setAttribute('aria-live', 'polite');
    c.setAttribute('aria-relevant', 'additions');
    document.body.appendChild(c);
  }
  return c;
}

function cerrar(toast) {
  if (!toast || toast.dataset.closing) return;
  toast.dataset.closing = '1';
  clearTimeout(toast._timer);
  toast.classList.add('toast-out');
  toast.addEventListener('animationend', () => toast.remove(), { once: true });
  setTimeout(() => toast.remove(), 400); // por si no hay animación
}

function mostrar(tipo, mensaje, opts = {}) {
  const c = contenedor();
  // Evita duplicar exactamente el mismo mensaje si ya está visible
  const repetido = [...c.children].find(t => !t.dataset.closing && t.dataset.msg === `${tipo}|${mensaje}`);
  if (repetido) { cerrar(repetido); }
  // Máximo de toasts visibles: se retira el más antiguo
  const vivos = [...c.children].filter(t => !t.dataset.closing);
  if (vivos.length >= MAX_TOASTS) cerrar(vivos[0]);

  const toast = document.createElement('div');
  toast.className = `toast toast-${tipo}`;
  toast.dataset.msg = `${tipo}|${mensaje}`;
  toast.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
  toast.innerHTML = `
    <div class="toast-ico">${svg(tipo)}</div>
    <div class="toast-body"><strong></strong><p></p></div>
    <button class="toast-close" type="button" aria-label="Cerrar notificación">✕</button>
    <div class="toast-bar"></div>`;
  // textContent: nunca se interpreta HTML del mensaje (vienen del servidor)
  toast.querySelector('strong').textContent = opts.title || TITULOS[tipo];
  toast.querySelector('p').textContent = mensaje;

  const duracion = opts.duration ?? DURACION[tipo];
  const bar = toast.querySelector('.toast-bar');
  bar.style.animationDuration = `${duracion}ms`;

  toast.querySelector('.toast-close').addEventListener('click', (e) => { e.stopPropagation(); cerrar(toast); });
  // Pausa al pasar el mouse para poder leer
  let restante = duracion, inicio;
  const arrancar = () => { inicio = Date.now(); toast._timer = setTimeout(() => cerrar(toast), restante); bar.style.animationPlayState = 'running'; };
  toast.addEventListener('mouseenter', () => { clearTimeout(toast._timer); restante -= Date.now() - inicio; bar.style.animationPlayState = 'paused'; });
  toast.addEventListener('mouseleave', arrancar);

  c.appendChild(toast);
  arrancar();
  return toast;
}

/** Diálogo de confirmación propio. Devuelve Promise<boolean>. Esc = cancelar, Enter = confirmar. */
function confirmar({ title = '¿Confirmar acción?', message = '', confirmText = 'Confirmar', cancelText = 'Cancelar', danger = false } = {}) {
  return new Promise((resolve) => {
    const previo = document.activeElement;
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
      <div class="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-msg">
        <div class="confirm-ico ${danger ? 'tint-red' : 'tint-blue'}">${svg(danger ? 'warning' : 'info')}</div>
        <h3 id="confirm-title"></h3>
        <p id="confirm-msg"></p>
        <div class="confirm-actions">
          <button type="button" class="btn" data-confirm="no"></button>
          <button type="button" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}" data-confirm="si"></button>
        </div>
      </div>`;
    overlay.querySelector('h3').textContent = title;
    overlay.querySelector('p').textContent = message;
    overlay.querySelector('[data-confirm="no"]').textContent = cancelText;
    overlay.querySelector('[data-confirm="si"]').textContent = confirmText;

    const terminar = (valor) => {
      document.removeEventListener('keydown', onKey, true);
      overlay.classList.add('confirm-out');
      setTimeout(() => overlay.remove(), 150);
      if (previo && previo.focus) previo.focus();
      resolve(valor);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); terminar(false); }
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); terminar(true); }
    };

    overlay.addEventListener('click', (e) => {
      e.stopPropagation(); // no dispara la delegación global de la app
      const btn = e.target.closest('[data-confirm]');
      if (btn) terminar(btn.dataset.confirm === 'si');
      else if (e.target === overlay) terminar(false);
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    overlay.querySelector('[data-confirm="si"]').focus();
  });
}

export const Notify = {
  success: (msg, opts) => mostrar('success', msg, opts),
  error: (msg, opts) => mostrar('error', msg, opts),
  warning: (msg, opts) => mostrar('warning', msg, opts),
  info: (msg, opts) => mostrar('info', msg, opts),
  confirm: confirmar,
  clear: () => [...contenedor().children].forEach(cerrar)
};
