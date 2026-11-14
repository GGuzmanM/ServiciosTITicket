/* ============================================================
   ASSET TI — MODAL PREVIEW & IMPRESIÓN ACTAS PDF (PDF MODAL MODULE)
   Estructura oficial Limablue
   ============================================================ */

import { state } from '../state.js';
import { esc } from '../utils/helpers.js';
import { Notify } from '../utils/notify.js';

export class PdfModal {
  static abrirEntrega(asigId, openModalFn) {
    const asig = state.asignaciones.find(x => x.id === asigId);
    if (!asig) return;
    const ac = state.activos.find(x => x.id === asig.activo_id);
    
    const sub = document.getElementById('pdf-entrega-subtitle');
    if (sub) sub.textContent = `${asig.num} — ${asig.usuario} — ${ac ? ac.codigo : ''}`;
    
    const content = document.getElementById('pdf-entrega-content');
    if (content) content.innerHTML = this.buildActaHTML('ENTREGA', asig, ac);
    
    if (openModalFn) openModalFn('pdf-entrega-modal');
  }

  static abrirDevolucion(asigId, openModalFn) {
    const asig = state.asignaciones.find(x => x.id === asigId);
    if (!asig) return;
    const ac = state.activos.find(x => x.id === asig.activo_id);
    
    const sub = document.getElementById('pdf-entrega-subtitle');
    if (sub) sub.textContent = `${asig.num.replace('ASIGN', 'DEVOL')} — ${asig.usuario}`;
    
    const content = document.getElementById('pdf-entrega-content');
    if (content) content.innerHTML = this.buildActaHTML('DEVOLUCIÓN', asig, ac);
    
    if (openModalFn) openModalFn('pdf-entrega-modal');
  }

  static imprimir() {
    const container = document.getElementById('acta-pdf-container');
    if (!container) return;

    const printWin = window.open('', '_blank', 'width=800,height=900');
    if (!printWin) {
      Notify.warning('Permite las ventanas emergentes de este sitio en tu navegador para imprimir el acta.', { title: 'Ventana bloqueada' });
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Acta_de_Entrega_Limablue</title>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #fff; color: #000; }
        </style>
      </head>
      <body>
        ${container.outerHTML}
        <script>
          window.onload = function() {
            window.print();
            window.close();
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  static buildActaHTML(tipo, asig, ac) {
    const fechaRaw = (tipo === 'DEVOLUCIÓN' && asig.fecha_devolucion) ? asig.fecha_devolucion : (asig.fecha_entrega || new Date().toISOString().split('T')[0]);
    const dt = new Date(fechaRaw + 'T12:00:00');
    
    const diaNum = String(dt.getDate()).padStart(2, '0');
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const mesNombre = meses[dt.getMonth()];
    const anio = dt.getFullYear();
    const fechaHeaderStr = `${diaNum}/${String(dt.getMonth() + 1).padStart(2, '0')}/${anio}`;

    // Información del receptor
    const uReceptor = state.usuarios.find(u => `${u.nombre} ${u.apellido}`.trim().toLowerCase() === (asig.usuario || '').trim().toLowerCase()) || {};
    const dniReceptor = esc(uReceptor.dni || '—');
    const areaReceptor = esc(uReceptor.area || asig.area || '—');
    const nombreReceptor = esc((asig.usuario || '').toUpperCase());

    // Información del entregador
    const entregadorNombre = esc((state.currentUser ? state.currentUser.nombre : 'JOSE MALDONADO').toUpperCase());
    const entregadorDni = esc((state.currentUser && state.currentUser.dni) ? state.currentUser.dni : '75921504');
    const entregadorCargo = 'Área de TI';

    return `
    <div id="acta-pdf-container" style="background:#fff;color:#000;font-family:Arial,sans-serif;padding:30px 40px;max-width:750px;margin:0 auto;line-height:1.5;font-size:12px;">
      
      <!-- ENCABEZADO CON LOGO DE LIMABLUE A LA DERECHA Y TÍTULO AL MEDIO (CENTRADO) -->
      <div style="position:relative;margin-bottom:15px;padding-top:10px;min-height:70px;">
        <img src="img/logo.png" alt="Limablue" style="height:65px;width:auto;position:absolute;right:0;top:0;object-fit:contain;">
        <div style="text-align:center;padding-top:20px;">
          <h1 style="font-size:18px;font-weight:bold;color:#000;margin:0;padding:0;font-family:Arial,sans-serif;">
            Acta de ${tipo === 'DEVOLUCIÓN' ? 'Devolución' : 'Entrega'} de Equipos Informáticos
          </h1>
        </div>
      </div>

      <!-- FECHA ALINEADA A LA DERECHA -->
      <div style="text-align:right;font-size:12px;color:#333;margin-bottom:20px;">
        San Isidro, ${fechaHeaderStr}
      </div>

      <!-- PÁRRAFO INTRODUCTORIO -->
      <p style="margin-bottom:12px;text-align:justify;">
        Hoy ${diaNum} del mes de ${mesNombre} del ${anio} mediante el presente documento se realizará ${tipo === 'DEVOLUCIÓN' ? 'devolución' : 'entrega'} formal de un equipo de cómputo.
      </p>
      
      <p style="margin-bottom:20px;text-align:justify;font-weight:bold;">
        EQUIPO DE COMPUTO ASIGNADO para el cumplimiento de las actividades laborales de la PERSONA RESPONSABLE, quién declara recepción de estos en estado y se compromete a cuidar de los recursos y hacer uso de ellos para los fines establecidos; de acuerdo con lo establecido por el Departamento de IT.
      </p>

      <!-- TABLA DE ESPECIFICACIONES -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:11px;text-align:center;">
        <thead>
          <tr style="background:#f0f0f0;">
            <th style="border:1px solid #000;padding:6px;width:5%;">No.</th>
            <th style="border:1px solid #000;padding:6px;width:25%;">Descripción</th>
            <th style="border:1px solid #000;padding:6px;width:15%;">Marca</th>
            <th style="border:1px solid #000;padding:6px;width:18%;">Modelo</th>
            <th style="border:1px solid #000;padding:6px;width:18%;">Serie</th>
            <th style="border:1px solid #000;padding:6px;width:10%;">Estado</th>
            <th style="border:1px solid #000;padding:6px;width:12%;">Observaciones</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border:1px solid #000;padding:8px;">1</td>
            <td style="border:1px solid #000;padding:8px;">${ac ? esc(ac.tipo + ' ' + ac.modelo) : 'Equipo de Cómputo'}</td>
            <td style="border:1px solid #000;padding:8px;">${ac ? esc(ac.marca) : '—'}</td>
            <td style="border:1px solid #000;padding:8px;">${ac ? esc(ac.modelo) : '—'}</td>
            <td style="border:1px solid #000;padding:8px;font-size:10px;word-break:break-all;">${ac ? esc(ac.serie) : '—'}</td>
            <td style="border:1px solid #000;padding:8px;font-weight:bold;">${ac ? esc(ac.estado === 'Asignado' ? 'OPERATIVO' : ac.estado.toUpperCase()) : 'OPERATIVO'}</td>
            <td style="border:1px solid #000;padding:8px;">${esc(asig.obs || (ac ? ac.obs : '') || 'OPERATIVO')}</td>
          </tr>
        </tbody>
      </table>

      <!-- COMPROMISOS Y REGLAS -->
      <p style="margin-bottom:8px;">
        El Usuario declara haber recibido los equipos en buen estado de funcionamiento y se compromete a:
      </p>
      <ul style="margin:0 0 16px 20px;padding:0;line-height:1.6;">
        <li>Utilizar los equipos para los fines previstos y de acuerdo con las instrucciones del fabricante.</li>
        <li>Mantener los equipos en buen estado de conservación y limpieza.</li>
        <li>Informar al entregador de cualquier daño o mal funcionamiento.</li>
        <li>Devolver los equipos al Dpto. de IT en el plazo establecido (Fin del término Laboral) o cuando así lo solicite.</li>
      </ul>

      <p style="margin-bottom:35px;font-style:italic;font-size:11px;">
        Leída y firmada por ambas partes, se expiden dos ejemplares del mismo tenor y para un solo efecto.
      </p>

      <!-- CUADRO DE FIRMAS -->
      <table style="width:100%;border-collapse:collapse;font-size:11px;">
        <thead>
          <tr style="background:#f0f0f0;">
            <th style="border:1px solid #000;padding:6px;width:50%;">Entregado por:</th>
            <th style="border:1px solid #000;padding:6px;width:50%;">Recibido por:</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border:1px solid #000;padding:10px;vertical-align:top;">
              <div style="margin-bottom:6px;"><strong>NOMBRE:</strong></div>
              <div style="margin-bottom:12px;font-weight:bold;">${entregadorNombre}</div>
              <div style="margin-bottom:30px;"><strong>DNI:</strong> ${entregadorDni}</div>
              <div style="border-top:1px dashed #666;width:80%;margin:30px 0 6px 0;padding-top:4px;"><strong>FIRMA</strong></div>
              <div style="margin-top:10px;font-size:11px;color:#333;">${entregadorCargo}</div>
            </td>
            <td style="border:1px solid #000;padding:10px;vertical-align:top;">
              <div style="margin-bottom:6px;"><strong>NOMBRE:</strong></div>
              <div style="margin-bottom:12px;font-weight:bold;">${nombreReceptor}</div>
              <div style="margin-bottom:30px;"><strong>DNI:</strong> ${dniReceptor}</div>
              <div style="border-top:1px dashed #666;width:80%;margin:30px 0 6px 0;padding-top:4px;"><strong>FIRMA</strong></div>
              <div style="margin-top:10px;font-size:11px;color:#333;">${areaReceptor}</div>
            </td>
          </tr>
        </tbody>
      </table>

    </div>`;
  }
}
