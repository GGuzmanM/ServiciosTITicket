# ============================================================
# CAPA DE VISTA / API: RUTAS DE CORREOS CORPORATIVOS
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.correo_service import CorreoService

correo_bp = Blueprint("correos", __name__, url_prefix="/api/correos")

@correo_bp.route("", methods=["GET"])
def get_correos():
    correos = CorreoService.get_all_correos()
    return jsonify(correos), 200

@correo_bp.route("", methods=["POST"])
def crear_correo():
    try:
        data = request.get_json() or {}
        nuevo = CorreoService.crear_correo(data)
        return jsonify(nuevo), 201
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@correo_bp.route("/<int:correo_id>", methods=["DELETE"])
def eliminar_correo(correo_id):
    CorreoService.eliminar_correo(correo_id)
    return jsonify({"message": "Correo eliminado exitosamente"}), 200
