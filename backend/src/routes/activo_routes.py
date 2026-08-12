# ============================================================
# CAPA DE VISTA / API: RUTAS DE ACTIVOS TI E HISTORIAL
# Endpoints REST HTTP para Gestión de Inventario TI
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.activo_service import ActivoService

activo_bp = Blueprint("activos", __name__, url_prefix="/api/activos")

@activo_bp.route("", methods=["GET"])
def get_activos():
    activos = ActivoService.get_all_activos()
    return jsonify(activos), 200

@activo_bp.route("/codigo-auto", methods=["GET"])
def generar_codigo():
    tipo = request.args.get("tipo", "Laptop")
    codigo = ActivoService.generar_codigo_automatico(tipo)
    return jsonify({"codigo": codigo}), 200

@activo_bp.route("/<int:activo_id>", methods=["GET"])
def get_activo(activo_id):
    activo = ActivoService.get_activo_by_id(activo_id)
    if activo:
        return jsonify(activo), 200
    return jsonify({"message": "Activo no encontrado"}), 404

@activo_bp.route("", methods=["POST"])
def crear_activo():
    data = request.get_json() or {}
    nuevo_activo = ActivoService.crear_activo(data)
    return jsonify(nuevo_activo), 201

@activo_bp.route("/<int:activo_id>", methods=["PUT"])
def actualizar_activo(activo_id):
    data = request.get_json() or {}
    activo_actualizado = ActivoService.actualizar_activo(activo_id, data)
    return jsonify(activo_actualizado), 200

@activo_bp.route("/<int:activo_id>", methods=["DELETE"])
def eliminar_activo(activo_id):
    ActivoService.eliminar_activo(activo_id)
    return jsonify({"message": "Activo eliminado exitosamente"}), 200

@activo_bp.route("/<int:activo_id>/historial", methods=["GET"])
def get_historial(activo_id):
    historial = ActivoService.get_historial(activo_id)
    return jsonify(historial), 200
