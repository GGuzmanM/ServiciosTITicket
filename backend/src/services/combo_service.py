# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE COMBOS Y REEMPLAZO DE EQUIPO
# Agrupación de estaciones de trabajo y reemplazo de piezas
# ============================================================

from datetime import datetime
from src.repositories.combo_repository import ComboRepository
from src.repositories.activo_repository import ActivoRepository
from src.repositories.usuario_repository import UsuarioRepository
from src.utils import validators as v
from src.utils.validators import ValidationError, NotFoundError, ConflictError

# Fuente única de verdad de la estructura de cada combo: (tipo de componente, requerido)
COMBO_ESTRUCTURA = {
    'PC': [('Desktop / CPU', True), ('Monitor', True), ('Teclado', True), ('Mouse', True), ('Lector de códigos', False)],
    'Laptop': [('Laptop', True), ('Cargador', True), ('Mouse', False)],
}


def _hoy():
    return datetime.now().strftime("%Y-%m-%d")


class ComboService:

    @staticmethod
    def get_estructura():
        return {t: [{"tipo": c, "requerido": r} for c, r in comps] for t, comps in COMBO_ESTRUCTURA.items()}

    @staticmethod
    def get_all_combos():
        return ComboRepository.get_all()

    @staticmethod
    def get_combo_by_id(combo_id):
        return ComboRepository.get_by_id(combo_id)

    @staticmethod
    def _siguiente_id(tipo):
        prefijo = "COMBO-PC" if tipo == "PC" else "COMBO-LAP"
        numeros = [int(c["id"][len(prefijo):]) for c in ComboRepository.get_all()
                   if c["id"].startswith(prefijo) and c["id"][len(prefijo):].isdigit()]
        return f"{prefijo}{str((max(numeros) if numeros else 0) + 1).zfill(3)}"

    @staticmethod
    def _activo_disponible(activo_id, tipo_esperado):
        activo = ActivoRepository.get_by_id(activo_id)
        if not activo:
            raise NotFoundError(f"No se encontró el activo con ID {activo_id}.")
        if activo["tipo"] != tipo_esperado:
            raise ValidationError(f"El activo {activo['codigo']} es '{activo['tipo']}', se esperaba '{tipo_esperado}'.")
        if activo["estado"] != "Disponible" or activo.get("combo_id"):
            raise ConflictError(f"El activo {activo['codigo']} no está disponible (estado: {activo['estado']}).")
        return activo

    @staticmethod
    def crear_combo(data):
        tipo = v.opcion(v.texto(data, "tipo") or "PC", v.TIPOS_COMBO, "tipo de combo")
        usuario = v.texto(data, "usuario")
        obs = v.texto(data, "obs")
        area = v.texto(data, "area")

        if usuario:
            colaborador = next((u for u in UsuarioRepository.get_all()
                                if f"{u['nombre']} {u['apellido']}".strip().lower() == usuario.lower()), None)
            if not colaborador:
                raise NotFoundError(f"El colaborador '{usuario}' no existe.")
            area = colaborador["area"]  # el área se toma del colaborador, no del cliente

        # Se normalizan los componentes según la estructura oficial (el cliente no decide qué es requerido)
        enviados = {c.get("tipo"): c.get("activoId") for c in (data.get("componentes") or [])}
        componentes, usados = [], set()
        for tipo_comp, requerido in COMBO_ESTRUCTURA[tipo]:
            activo_id = enviados.get(tipo_comp)
            activo_id = v.entero(activo_id, tipo_comp) if activo_id not in (None, "", 0) else None
            if requerido and not activo_id:
                raise ValidationError(f"El componente '{tipo_comp}' es requerido para el combo {tipo}.")
            if activo_id:
                if activo_id in usados:
                    raise ValidationError("Un mismo activo no puede usarse en dos componentes.")
                ComboService._activo_disponible(activo_id, tipo_comp)
                usados.add(activo_id)
            componentes.append({"tipo": tipo_comp, "activoId": activo_id, "requerido": requerido})

        new_id = ComboService._siguiente_id(tipo)
        fecha_hoy = _hoy()
        combo = ComboRepository.create(new_id, tipo, usuario, area, obs, fecha_hoy, componentes)

        for comp in componentes:
            if comp["activoId"]:
                ActivoRepository.update_asignacion(
                    activo_id=comp["activoId"], estado="Asignado", asignado=usuario, area=area, combo_id=new_id
                )
                ActivoRepository.add_historial(
                    activo_id=comp["activoId"],
                    evento="Asignación",
                    combo_id=new_id,
                    detalle=f"Asignado a {usuario} en combo {new_id}" if usuario else f"Agregado al combo {new_id}",
                    fecha_inicio=fecha_hoy,
                    fecha_fin=None,
                    estado="Asignado"
                )

        return combo

    @staticmethod
    def reemplazar_componente(combo_id, tipo_componente, nuevo_activo_id, motivo):
        combo = ComboRepository.get_by_id(combo_id)
        if not combo:
            raise NotFoundError(f"No se encontró el combo {combo_id}.")
        tipos_validos = [c for c, _ in COMBO_ESTRUCTURA.get(combo["tipo"], [])]
        if tipo_componente not in tipos_validos:
            raise ValidationError(f"El combo {combo['tipo']} no tiene componente '{tipo_componente}'.")
        nuevo_activo_id = v.entero(nuevo_activo_id, "activo de reemplazo")
        ComboService._activo_disponible(nuevo_activo_id, tipo_componente)
        motivo = (motivo or "").strip() or "Sin especificar"

        hoy = _hoy()
        comp_actual = next((c for c in combo["componentes"] if c["tipo"] == tipo_componente), None)
        activo_id_viejo = comp_actual["activo_id"] if comp_actual else None

        if activo_id_viejo:
            viejo = ActivoRepository.get_by_id(activo_id_viejo)
            # El equipo retirado conserva su estado (mantenimiento/baja); solo pasa a Disponible si estaba operativo
            estado_viejo = viejo["estado"] if viejo and viejo["estado"] in ("En mantenimiento", "Dado de baja") else "Disponible"
            ActivoRepository.cerrar_historial_abierto(activo_id_viejo, hoy)
            ActivoRepository.update_asignacion(activo_id_viejo, estado=estado_viejo, asignado="", area="", combo_id=None)
            ActivoRepository.add_historial(
                activo_id=activo_id_viejo, evento="Reemplazo", combo_id=combo_id,
                detalle=f"Retirado de {combo_id}: {motivo}", fecha_inicio=hoy, fecha_fin=hoy, estado=estado_viejo
            )

        ActivoRepository.update_asignacion(
            activo_id=nuevo_activo_id, estado="Asignado", asignado=combo["usuario"], area=combo["area"], combo_id=combo_id
        )
        ActivoRepository.add_historial(
            activo_id=nuevo_activo_id, evento="Asignación", combo_id=combo_id,
            detalle=f"Reemplazo en {combo_id}: {motivo}", fecha_inicio=hoy, fecha_fin=None, estado="Asignado"
        )

        if comp_actual:
            ComboRepository.update_componente(combo_id, tipo_componente, nuevo_activo_id)
        else:
            ComboRepository.add_componente(combo_id, tipo_componente, nuevo_activo_id,
                                           dict(COMBO_ESTRUCTURA[combo["tipo"]])[tipo_componente])

        return ComboRepository.get_by_id(combo_id)

    @staticmethod
    def eliminar_combo(combo_id):
        combo = ComboRepository.get_by_id(combo_id)
        if not combo:
            raise NotFoundError(f"No se encontró el combo {combo_id}.")
        hoy = _hoy()
        for comp in combo.get("componentes", []):
            activo_id = comp.get("activo_id")
            if not activo_id:
                continue
            activo = ActivoRepository.get_by_id(activo_id)
            estado = activo["estado"] if activo and activo["estado"] in ("En mantenimiento", "Dado de baja") else "Disponible"
            ActivoRepository.update_asignacion(activo_id=activo_id, estado=estado, asignado="", area="", combo_id=None)
            ActivoRepository.cerrar_historial_abierto(activo_id, hoy)
        return ComboRepository.delete(combo_id)
