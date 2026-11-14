# ============================================================
# CONTROLADOR: RUTAS DE AUTENTICACIÓN (JWT)
# POST /api/auth/login  -> credenciales => token + usuario
# GET  /api/auth/me     -> token        => usuario (restaurar sesión tras F5)
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.usuario_service import UsuarioService
from src.utils.auth import crear_token, usuario_actual, EXPIRES_HOURS

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    user_email = data.get("usuario") or data.get("correo")
    user_pass = data.get("password") or data.get("pwd")

    if not user_email or not user_pass:
        return jsonify({"success": False, "message": "Proporcione usuario y contraseña."}), 400

    usuario = UsuarioService.autenticar(user_email, user_pass)
    if not usuario:
        return jsonify({"success": False, "message": "Credenciales incorrectas."}), 401

    return jsonify({
        "success": True,
        "message": "Inicio de sesión exitoso.",
        "token": crear_token(usuario),
        "expiresIn": int(EXPIRES_HOURS * 3600),
        "usuario": usuario
    }), 200


@auth_bp.route("/me", methods=["GET"])
def me():
    # El middleware proteger_api() ya validó el token y cargó el usuario desde la BD
    return jsonify({"success": True, "usuario": usuario_actual()}), 200
