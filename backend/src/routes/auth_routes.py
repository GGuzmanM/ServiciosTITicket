# ============================================================
# CAPA DE VISTA / API: RUTAS DE AUTENTICACIÓN
# Endpoints REST HTTP para Inicio de Sesión
# ============================================================

from flask import Blueprint, request, jsonify
from src.repositories.usuario_repository import UsuarioRepository

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    user_email = data.get("usuario") or data.get("correo")
    user_pass = data.get("password") or data.get("pwd")

    if not user_email or not user_pass:
        return jsonify({"success": False, "message": "Proporcione usuario y contraseña."}), 400

    usuario = UsuarioRepository.get_by_correo(user_email)
    if usuario and usuario["pwd"] == user_pass:
        return jsonify({
            "success": True,
            "message": "Inicio de sesión exitoso.",
            "usuario": {
                "id": usuario["id"],
                "nombre": f"{usuario['nombre']} {usuario['apellido']}",
                "correo": usuario["correo"],
                "rol": usuario["rol"],
                "area": usuario["area"]
            }
        }), 200

    return jsonify({"success": False, "message": "Credenciales incorrectas."}), 401
