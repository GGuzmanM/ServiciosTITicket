# ============================================================
# CONTROLADOR: RUTAS DE TICKETS / REPORTES DE INCIDENCIAS
# Permisos: todos crean y ven sus tickets; administradores atienden y eliminan.
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.reporte_service import ReporteService
from src.utils.auth import requiere_rol, usuario_actual, ADMINS

reporte_bp = Blueprint("reportes", __name__, url_prefix="/api/reportes")


@reporte_bp.route("", methods=["GET"])
def get_reportes():
    return jsonify(ReporteService.get_all_reportes(usuario_actual())), 200


@reporte_bp.route("", methods=["POST"])
def crear_reporte():
    data = request.get_json(silent=True) or {}
    return jsonify(ReporteService.crear_reporte(data, usuario_actual())), 201


@reporte_bp.route("/<int:reporte_id>/estado", methods=["PUT"])
@requiere_rol(*ADMINS)
def cambiar_estado(reporte_id):
    return jsonify(ReporteService.cambiar_estado(reporte_id, usuario_actual())), 200


@reporte_bp.route("/<int:reporte_id>", methods=["DELETE"])
@requiere_rol(*ADMINS)
def eliminar_reporte(reporte_id):
    ReporteService.eliminar_reporte(reporte_id)
    return jsonify({"message": "Ticket eliminado exitosamente"}), 200
