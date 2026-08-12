/* ============================================================
   MÓDULO FRONTEND: AUTENTICACIÓN Y SESIÓN (ES MODULE)
   ============================================================ */

import { ApiClient } from './api.js';

export class AuthModule {

  static async login(user, pass, onSuccess) {
    try {
      const res = await ApiClient.login(user, pass);
      if (res.success) {
        document.getElementById('login-page').style.display = 'none';
        document.getElementById('app').classList.remove('hidden');
        if (onSuccess) await onSuccess();
      }
    } catch (e) {
      alert('Credenciales incorrectas o error de servidor.');
    }
  }

  static logout() {
    if (confirm('¿Deseas cerrar sesión?')) {
      document.getElementById('login-page').style.display = 'flex';
      document.getElementById('app').classList.add('hidden');
    }
  }
}
