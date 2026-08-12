# ============================================================
# CAPA DE VISTA / API: RUTAS DE USUARIOS
# Endpoints REST HTTP para CRUD de Usuarios
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.usuario_service import UsuarioService

usuario_bp = Blueprint("usuarios", __name__, url_prefix="/api/usuarios")

@usuario_bp.route("", methods=["GET"])
def get_usuarios():
    usuarios = UsuarioService.get_all_usuarios()
    return jsonify(usuarios), 200

@usuario_bp.route("/<int:usuario_id>", methods=["GET"])
def get_usuario(usuario_id):
    usuario = UsuarioService.get_usuario_by_id(usuario_id)
    if usuario:
        return jsonify(usuario), 200
    return jsonify({"message": "Usuario no encontrado"}), 404

@usuario_bp.route("", methods=["POST"])
def crear_usuario():
    try:
        data = request.get_json() or {}
        nuevo_usuario = UsuarioService.crear_usuario(data)
        return jsonify(nuevo_usuario), 201
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@usuario_bp.route("/<int:usuario_id>", methods=["PUT"])
def actualizar_usuario(usuario_id):
    try:
        data = request.get_json() or {}
        usuario_actualizado = UsuarioService.actualizar_usuario(usuario_id, data)
        return jsonify(usuario_actualizado), 200
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@usuario_bp.route("/<int:usuario_id>", methods=["DELETE"])
def eliminar_usuario(usuario_id):
    UsuarioService.eliminar_usuario(usuario_id)
    return jsonify({"message": "Usuario eliminado exitosamente"}), 200
