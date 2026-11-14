# ============================================================
# CONTROLADOR: RUTAS DE ASIGNACIONES (ACTAS ENTREGA/DEVOLUCIÓN)
# Los errores de negocio (ValueError) los traduce el manejador global
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.asignacion_service import AsignacionService
from src.utils.auth import usuario_actual, ADMINS

asignacion_bp = Blueprint("asignaciones", __name__, url_prefix="/api/asignaciones")


@asignacion_bp.before_request
def solo_administradores():
    """Todo este módulo es exclusivo de Super Admin y Administrador."""
    usuario = usuario_actual()
    if not usuario or usuario["rol"] not in ADMINS:
        return jsonify({"message": "No tienes permisos para acceder a este módulo.", "code": "forbidden"}), 403


@asignacion_bp.route("", methods=["GET"])
def get_asignaciones():
    return jsonify(AsignacionService.get_all_asignaciones()), 200


@asignacion_bp.route("/<int:asignacion_id>", methods=["GET"])
def get_asignacion(asignacion_id):
    asig = AsignacionService.get_asignacion_by_id(asignacion_id)
    if asig:
        return jsonify(asig), 200
    return jsonify({"message": "Asignación no encontrada"}), 404


@asignacion_bp.route("", methods=["POST"])
def crear_asignacion():
    data = request.get_json(silent=True) or {}
    return jsonify(AsignacionService.crear_asignacion(data)), 201


@asignacion_bp.route("/<int:asignacion_id>/devolver", methods=["PUT"])
def registrar_devolucion(asignacion_id):
    return jsonify(AsignacionService.registrar_devolucion(asignacion_id)), 200
