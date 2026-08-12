/* ============================================================
   ASSET TI — CLIENTE HTTP API REST (FRONTEND)
   Encapsulamiento de llamadas fetch() al Backend
   ============================================================ */

const API_BASE_URL = 'http://127.0.0.1:5000/api';

export class ApiClient {
  
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    try {
      const response = await fetch(url, { ...options, headers });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`[API Error] ${endpoint}:`, error.message);
      throw error;
    }
  }

  // --- Auth ---
  static async login(usuario, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ usuario, password })
    });
  }

  // --- Activos ---
  static async getActivos() {
    return this.request('/activos');
  }

  static async getCodigoAuto(tipo) {
    return this.request(`/activos/codigo-auto?tipo=${encodeURIComponent(tipo)}`);
  }

  static async crearActivo(data) {
    return this.request('/activos', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async actualizarActivo(id, data) {
    return this.request(`/activos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  static async eliminarActivo(id) {
    return this.request(`/activos/${id}`, { method: 'DELETE' });
  }

  static async getHistorialActivo(id) {
    return this.request(`/activos/${id}/historial`);
  }

  // --- Usuarios ---
  static async getUsuarios() {
    return this.request('/usuarios');
  }

  static async crearUsuario(data) {
    return this.request('/usuarios', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async actualizarUsuario(id, data) {
    return this.request(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  static async eliminarUsuario(id) {
    return this.request(`/usuarios/${id}`, { method: 'DELETE' });
  }

  // --- Combos ---
  static async getCombos() {
    return this.request('/combos');
  }

  static async crearCombo(data) {
    return this.request('/combos', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async reemplazarComponente(data) {
    return this.request('/combos/reemplazar', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async eliminarCombo(id) {
    return this.request(`/combos/${id}`, { method: 'DELETE' });
  }

  // --- Asignaciones ---
  static async getAsignaciones() {
    return this.request('/asignaciones');
  }

  static async crearAsignacion(data) {
    return this.request('/asignaciones', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async devolverAsignacion(id) {
    return this.request(`/asignaciones/${id}/devolver`, { method: 'PUT' });
  }

  // --- Correos ---
  static async getCorreos() {
    return this.request('/correos');
  }

  static async crearCorreo(data) {
    return this.request('/correos', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async eliminarCorreo(id) {
    return this.request(`/correos/${id}`, { method: 'DELETE' });
  }

  // --- Reportes ---
  static async getReportes() {
    return this.request('/reportes');
  }

  static async crearReporte(data) {
    return this.request('/reportes', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async cambiarEstadoReporte(id) {
    return this.request(`/reportes/${id}/estado`, { method: 'PUT' });
  }

  static async eliminarReporte(id) {
    return this.request(`/reportes/${id}`, { method: 'DELETE' });
  }
}
