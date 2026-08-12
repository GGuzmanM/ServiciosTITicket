# ============================================================
# CAPA DE VISTA / API: RUTAS DE COMBOS Y REEMPLAZO DE EQUIPO
# Endpoints REST HTTP para Estaciones de Trabajo
# ============================================================

from flask import Blueprint, request, jsonify
from src.services.combo_service import ComboService

combo_bp = Blueprint("combos", __name__, url_prefix="/api/combos")

@combo_bp.route("", methods=["GET"])
def get_combos():
    combos = ComboService.get_all_combos()
    return jsonify(combos), 200

@combo_bp.route("/<string:combo_id>", methods=["GET"])
def get_combo(combo_id):
    combo = ComboService.get_combo_by_id(combo_id)
    if combo:
        return jsonify(combo), 200
    return jsonify({"message": "Combo no encontrado"}), 404

@combo_bp.route("", methods=["POST"])
def crear_combo():
    try:
        data = request.get_json() or {}
        nuevo_combo = ComboService.crear_combo(data)
        return jsonify(nuevo_combo), 201
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@combo_bp.route("/reemplazar", methods=["POST"])
def reemplazar_componente():
    try:
        data = request.get_json() or {}
        combo_id = data.get("comboId")
        tipo = data.get("tipo")
        nuevo_id = data.get("nuevoActivoId")
        motivo = data.get("motivo", "Sin especificar")

        resultado = ComboService.reemplazar_componente(combo_id, tipo, nuevo_id, motivo)
        return jsonify(resultado), 200
    except ValueError as e:
        return jsonify({"message": str(e)}), 400

@combo_bp.route("/<string:combo_id>", methods=["DELETE"])
def eliminar_combo(combo_id):
    ComboService.eliminar_combo(combo_id)
    return jsonify({"message": f"Combo {combo_id} eliminado exitosamente"}), 200
