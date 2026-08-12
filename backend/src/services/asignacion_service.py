# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE ASIGNACIONES DE ACTIVOS
# Entregas, devoluciones y correlativos de actas
# ============================================================

from datetime import datetime
from src.repositories.asignacion_repository import AsignacionRepository
from src.repositories.activo_repository import ActivoRepository

class AsignacionService:
    
    @staticmethod
    def get_all_asignaciones():
        return AsignacionRepository.get_all()

    @staticmethod
    def get_asignacion_by_id(asignacion_id):
        return AsignacionRepository.get_by_id(asignacion_id)

    @staticmethod
    def crear_asignacion(data):
        activo_id = data.get("activoId")
        usuario = data.get("usuario")
        area = data.get("area")
        fecha_entrega = data.get("fechaEntrega") or datetime.now().strftime("%Y-%m-%d")
        estado = data.get("estado", "Activa")
        obs = data.get("obs", "")

        if not activo_id or not usuario or not area:
            raise ValueError("El activo, usuario y área son obligatorios para registrar una asignación.")

        todas = AsignacionRepository.get_all()
        num_id = len(todas) + 1
        year = datetime.now().year
        num_acta = f"ASIGN-{str(num_id).zfill(4)}-{year}"

        asignacion = AsignacionRepository.create(num_acta, activo_id, usuario, area, fecha_entrega, estado, obs)

        # Actualizar estado del activo a Asignado
        activo = ActivoRepository.get_by_id(activo_id)
        combo_id = activo["combo_id"] if activo else None
        ActivoRepository.update_asignacion(activo_id, estado="Asignado", asignado=usuario, area=area, combo_id=combo_id)

        # Registrar historial de auditoría
        ActivoRepository.add_historial(
            activo_id=activo_id,
            evento="Asignación",
            combo_id=combo_id,
            detalle=f"Asignado a {usuario}",
            fecha_inicio=fecha_entrega,
            fecha_fin=None,
            estado="Asignado"
        )

        return asignacion

    @staticmethod
    def registrar_devolucion(asignacion_id):
        asig = AsignacionRepository.get_by_id(asignacion_id)
        if not asig:
            raise ValueError(f"No se encontró la asignación con ID {asignacion_id}")

        fecha_devolucion = datetime.now().strftime("%Y-%m-%d")
        resultado = AsignacionRepository.registrar_devolucion(asignacion_id, fecha_devolucion)

        # Liberar activo
        activo_id = asig["activo_id"]
        ActivoRepository.update_asignacion(activo_id, estado="Disponible", asignado="", area="", combo_id=None)

        # Cerrar historial abierto
        ActivoRepository.cerrar_historial_abierto(activo_id, fecha_devolucion)

        return resultado
