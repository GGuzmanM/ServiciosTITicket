# ============================================================
# CAPA DE VISTA / API: RUTAS DE ASIGNACIONES (ACTAS ENTREGA/DEVOLUCIÓN)
# Endpoints REST HTTP para Entregas de Equipos
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.asignacion_service import AsignacionService

asignacion_bp = Blueprint("asignaciones", __name__, url_prefix="/api/asignaciones")

@asignacion_bp.route("", methods=["GET"])
def get_asignaciones():
    asignaciones = AsignacionService.get_all_asignaciones()
    return jsonify(asignaciones), 200

@asignacion_bp.route("/<int:asignacion_id>", methods=["GET"])
def get_asignacion(asignacion_id):
    asig = AsignacionService.get_asignacion_by_id(asignacion_id)
    if asig:
        return jsonify(asig), 200
    return jsonify({"message": "Asignación no encontrada"}), 404

@asignacion_bp.route("", methods=["POST"])
def crear_asignacion():
    try:
        data = request.get_json() or {}
        nueva = AsignacionService.crear_asignacion(data)
        return jsonify(nueva), 201
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@asignacion_bp.route("/<int:asignacion_id>/devolver", methods=["PUT"])
def registrar_devolucion(asignacion_id):
    try:
        devuelta = AsignacionService.registrar_devolucion(asignacion_id)
        return jsonify(devuelta), 200
    except ValueError as e:
        return jsonify({"message": str(e)}), 400
