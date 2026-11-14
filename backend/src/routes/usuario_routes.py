# ============================================================
# CONTROLADOR: RUTAS DE USUARIOS
# Permisos: Administrador consulta (sin contraseñas); Super Admin gestiona.
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.usuario_service import UsuarioService
from src.utils.auth import requiere_rol, usuario_actual, ADMINS, SUPER_ADMIN

usuario_bp = Blueprint("usuarios", __name__, url_prefix="/api/usuarios")


@usuario_bp.route("", methods=["GET"])
@requiere_rol(*ADMINS)
def get_usuarios():
    incluir_pwd = usuario_actual()["rol"] == SUPER_ADMIN
    return jsonify(UsuarioService.get_all_usuarios(incluir_pwd=incluir_pwd)), 200


@usuario_bp.route("/<int:usuario_id>", methods=["GET"])
@requiere_rol(*ADMINS)
def get_usuario(usuario_id):
    usuario = UsuarioService.get_usuario_by_id(usuario_id, incluir_pwd=usuario_actual()["rol"] == SUPER_ADMIN)
    if usuario:
        return jsonify(usuario), 200
    return jsonify({"message": "Usuario no encontrado"}), 404


@usuario_bp.route("", methods=["POST"])
@requiere_rol(SUPER_ADMIN)
def crear_usuario():
    data = request.get_json(silent=True) or {}
    return jsonify(UsuarioService.crear_usuario(data)), 201


@usuario_bp.route("/<int:usuario_id>", methods=["PUT"])
@requiere_rol(SUPER_ADMIN)
def actualizar_usuario(usuario_id):
    data = request.get_json(silent=True) or {}
    return jsonify(UsuarioService.actualizar_usuario(usuario_id, data)), 200


@usuario_bp.route("/<int:usuario_id>", methods=["DELETE"])
@requiere_rol(SUPER_ADMIN)
def eliminar_usuario(usuario_id):
    UsuarioService.eliminar_usuario(usuario_id, actor_id=usuario_actual()["id"])
    return jsonify({"message": "Usuario eliminado exitosamente"}), 200
