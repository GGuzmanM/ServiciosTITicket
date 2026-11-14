# ============================================================
# CONTROLADOR: RUTAS DE ACTIVOS TI E HISTORIAL
# Permisos: Usuario solo lista SUS activos; el resto es de administradores.
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.activo_service import ActivoService
from src.utils.auth import requiere_rol, usuario_actual, es_admin, ADMINS

activo_bp = Blueprint("activos", __name__, url_prefix="/api/activos")


@activo_bp.route("", methods=["GET"])
def get_activos():
    usuario = usuario_actual()
    if es_admin(usuario):
        return jsonify(ActivoService.get_all_activos()), 200
    # Un colaborador solo ve los equipos que tiene a su cargo
    return jsonify(ActivoService.get_activos_de(usuario["nombre"])), 200


@activo_bp.route("/codigo-auto", methods=["GET"])
@requiere_rol(*ADMINS)
def generar_codigo():
    tipo = request.args.get("tipo", "Laptop")
    return jsonify({"codigo": ActivoService.generar_codigo_automatico(tipo)}), 200


@activo_bp.route("/<int:activo_id>", methods=["GET"])
@requiere_rol(*ADMINS)
def get_activo(activo_id):
    activo = ActivoService.get_activo_by_id(activo_id)
    if activo:
        return jsonify(activo), 200
    return jsonify({"message": "Activo no encontrado"}), 404


@activo_bp.route("", methods=["POST"])
@requiere_rol(*ADMINS)
def crear_activo():
    data = request.get_json(silent=True) or {}
    return jsonify(ActivoService.crear_activo(data)), 201


@activo_bp.route("/<int:activo_id>", methods=["PUT"])
@requiere_rol(*ADMINS)
def actualizar_activo(activo_id):
    data = request.get_json(silent=True) or {}
    return jsonify(ActivoService.actualizar_activo(activo_id, data)), 200


@activo_bp.route("/<int:activo_id>", methods=["DELETE"])
@requiere_rol(*ADMINS)
def eliminar_activo(activo_id):
    ActivoService.eliminar_activo(activo_id)
    return jsonify({"message": "Activo eliminado exitosamente"}), 200


@activo_bp.route("/<int:activo_id>/historial", methods=["GET"])
@requiere_rol(*ADMINS)
def get_historial(activo_id):
    return jsonify(ActivoService.get_historial(activo_id)), 200
