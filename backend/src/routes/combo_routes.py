# ============================================================
# CONTROLADOR: RUTAS DE COMBOS Y REEMPLAZO DE EQUIPO
# Los errores de negocio (ValueError) los traduce el manejador global
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.combo_service import ComboService
from src.utils.auth import usuario_actual, ADMINS

combo_bp = Blueprint("combos", __name__, url_prefix="/api/combos")


@combo_bp.before_request
def solo_administradores():
    """Todo este módulo es exclusivo de Super Admin y Administrador."""
    usuario = usuario_actual()
    if not usuario or usuario["rol"] not in ADMINS:
        return jsonify({"message": "No tienes permisos para acceder a este módulo.", "code": "forbidden"}), 403


@combo_bp.route("", methods=["GET"])
def get_combos():
    return jsonify(ComboService.get_all_combos()), 200


@combo_bp.route("/estructura", methods=["GET"])
def get_estructura():
    return jsonify(ComboService.get_estructura()), 200


@combo_bp.route("/<string:combo_id>", methods=["GET"])
def get_combo(combo_id):
    combo = ComboService.get_combo_by_id(combo_id)
    if combo:
        return jsonify(combo), 200
    return jsonify({"message": "Combo no encontrado"}), 404


@combo_bp.route("", methods=["POST"])
def crear_combo():
    data = request.get_json(silent=True) or {}
    return jsonify(ComboService.crear_combo(data)), 201


@combo_bp.route("/reemplazar", methods=["POST"])
def reemplazar_componente():
    data = request.get_json(silent=True) or {}
    resultado = ComboService.reemplazar_componente(
        data.get("comboId"), data.get("tipo"), data.get("nuevoActivoId"), data.get("motivo")
    )
    return jsonify(resultado), 200


@combo_bp.route("/<string:combo_id>", methods=["DELETE"])
def eliminar_combo(combo_id):
    ComboService.eliminar_combo(combo_id)
    return jsonify({"message": f"Combo {combo_id} eliminado exitosamente"}), 200
