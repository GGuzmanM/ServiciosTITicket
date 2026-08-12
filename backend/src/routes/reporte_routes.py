# ============================================================
# CAPA DE VISTA / API: RUTAS DE REPORTES E INCIDENCIAS
# Endpoints REST HTTP para Tickets de Soporte TI
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.reporte_service import ReporteService

reporte_bp = Blueprint("reportes", __name__, url_prefix="/api/reportes")

@reporte_bp.route("", methods=["GET"])
def get_reportes():
    reportes = ReporteService.get_all_reportes()
    return jsonify(reportes), 200

@reporte_bp.route("", methods=["POST"])
def crear_reporte():
    data = request.get_json() or {}
    nuevo = ReporteService.crear_reporte(data)
    return jsonify(nuevo), 201

@reporte_bp.route("/<int:reporte_id>/estado", methods=["PUT"])
def cambiar_estado(reporte_id):
    try:
        actualizado = ReporteService.cambiar_estado(reporte_id)
        return jsonify(actualizado), 200
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@reporte_bp.route("/<int:reporte_id>", methods=["DELETE"])
def eliminar_reporte(reporte_id):
    ReporteService.eliminar_reporte(reporte_id)
    return jsonify({"message": "Reporte eliminado exitosamente"}), 200
