# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE COMBOS Y REEMPLAZO DE EQUIPO
# Agrupación de estaciones de trabajo y reemplazo de piezas
# ============================================================

from datetime import datetime
from src.repositories.combo_repository import ComboRepository
from src.repositories.activo_repository import ActivoRepository

COMBO_COMPONENTES_TIPO = {
    'PC': ['Desktop / CPU', 'Monitor', 'Teclado', 'Mouse', 'Lector de códigos'],
    'Laptop': ['Laptop', 'Cargador', 'Mouse']
}

COMP_REQUERIDO = {
    'PC': {0: True, 1: True, 2: True, 3: True, 4: False},
    'Laptop': {0: True, 1: True, 2: False}
}

class ComboService:
    
    @staticmethod
    def get_all_combos():
        return ComboRepository.get_all()

    @staticmethod
    def get_combo_by_id(combo_id):
        return ComboRepository.get_by_id(combo_id)

    @staticmethod
    def crear_combo(data):
        tipo = data.get("tipo", "PC")
        usuario = data.get("usuario", "")
        area = data.get("area", "")
        obs = data.get("obs", "")
        componentes_req = data.get("componentes", [])
        fecha_hoy = datetime.now().strftime("%Y-%m-%d")

        combos_existentes = ComboRepository.get_all()
        num = len(combos_existentes) + 1
        prefijo = "COMBO-PC" if tipo == "PC" else "COMBO-LAP"
        new_id = f"{prefijo}{str(num).zfill(3)}"

        # Validaciones de requeridos
        for comp in componentes_req:
            if comp.get("requerido") and not comp.get("activoId"):
                raise ValueError(f"El componente '{comp.get('tipo')}' es requerido para el combo.")

        combo = ComboRepository.create(new_id, tipo, usuario, area, obs, fecha_hoy, componentes_req)

        # Actualizar estado de los activos incluidos
        for comp in componentes_req:
            activo_id = comp.get("activoId")
            if activo_id:
                ActivoRepository.update_asignacion(
                    activo_id=activo_id,
                    estado="Asignado",
                    asignado=usuario,
                    area=area,
                    combo_id=new_id
                )
                if usuario:
                    ActivoRepository.add_historial(
                        activo_id=activo_id,
                        evento="Asignación",
                        combo_id=new_id,
                        detalle=f"Asignado a {usuario} en combo {new_id}",
                        fecha_inicio=fecha_hoy,
                        fecha_fin=None,
                        estado="Asignado"
                    )

        return combo

    @staticmethod
    def reemplazar_componente(combo_id, tipo_componente, nuevo_activo_id, motivo):
        combo = ComboRepository.get_by_id(combo_id)
        if not combo:
            raise ValueError(f"No se encontró el combo {combo_id}")

        hoy = datetime.now().strftime("%Y-%m-%d")
        comp_actual = next((c for c in combo["componentes"] if c["tipo"] == tipo_componente), None)
        activo_id_viejo = comp_actual["activo_id"] if comp_actual else None

        # Cerrar historial del activo anterior
        if activo_id_viejo:
            ActivoRepository.cerrar_historial_abierto(activo_id_viejo, hoy)
            ActivoRepository.update_asignacion(activo_id_viejo, estado="Disponible", asignado="", area="", combo_id=None)

        # Asignar nuevo activo
        ActivoRepository.update_asignacion(
            activo_id=nuevo_activo_id,
            estado="Asignado",
            asignado=combo["usuario"],
            area=combo["area"],
            combo_id=combo_id
        )

        # Registrar historial para el nuevo activo
        ActivoRepository.add_historial(
            activo_id=nuevo_activo_id,
            evento="Asignación",
            combo_id=combo_id,
            detalle=f"Reemplazo en {combo_id}: {motivo}",
            fecha_inicio=hoy,
            fecha_fin=None,
            estado="Asignado"
        )

        # Actualizar tabla de combo_componentes
        ComboRepository.update_componente(combo_id, tipo_componente, nuevo_activo_id)

        return ComboRepository.get_by_id(combo_id)

    @staticmethod
    def eliminar_combo(combo_id):
        combo = ComboRepository.get_by_id(combo_id)
        if combo:
            for comp in combo.get("componentes", []):
                if comp.get("activo_id"):
                    ActivoRepository.update_asignacion(
                        activo_id=comp["activo_id"],
                        estado="Disponible",
                        asignado="",
                        area="",
                        combo_id=None
                    )
        return ComboRepository.delete(combo_id)
