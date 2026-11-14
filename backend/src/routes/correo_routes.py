# ============================================================
# CONTROLADOR: RUTAS DE CORREOS CORPORATIVOS
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.correo_service import CorreoService
from src.utils.auth import usuario_actual, ADMINS

correo_bp = Blueprint("correos", __name__, url_prefix="/api/correos")


@correo_bp.before_request
def solo_administradores():
    """Todo este módulo es exclusivo de Super Admin y Administrador."""
    usuario = usuario_actual()
    if not usuario or usuario["rol"] not in ADMINS:
        return jsonify({"message": "No tienes permisos para acceder a este módulo.", "code": "forbidden"}), 403


@correo_bp.route("", methods=["GET"])
def get_correos():
    return jsonify(CorreoService.get_all_correos()), 200


@correo_bp.route("", methods=["POST"])
def crear_correo():
    data = request.get_json(silent=True) or {}
    return jsonify(CorreoService.crear_correo(data)), 201


@correo_bp.route("/<int:correo_id>", methods=["DELETE"])
def eliminar_correo(correo_id):
    CorreoService.eliminar_correo(correo_id)
    return jsonify({"message": "Correo eliminado exitosamente"}), 200
