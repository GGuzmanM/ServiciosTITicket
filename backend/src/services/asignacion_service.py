# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE ASIGNACIONES DE ACTIVOS
# Entregas, devoluciones y correlativos de actas
# ============================================================

from datetime import datetime
from src.repositories.asignacion_repository import AsignacionRepository
from src.repositories.activo_repository import ActivoRepository
from src.repositories.usuario_repository import UsuarioRepository
from src.utils import validators as v
from src.utils.validators import NotFoundError, ConflictError, ValidationError


class AsignacionService:

    @staticmethod
    def get_all_asignaciones():
        return AsignacionRepository.get_all()

    @staticmethod
    def get_asignacion_by_id(asignacion_id):
        return AsignacionRepository.get_by_id(asignacion_id)

    @staticmethod
    def _siguiente_num_acta():
        # Correlativo basado en el MAX(id): no se repite aunque se eliminen registros
        siguiente = AsignacionRepository.get_max_id() + 1
        return f"ASIGN-{str(siguiente).zfill(4)}-{datetime.now().year}"

    @staticmethod
    def crear_asignacion(data):
        activo_id = v.entero(data.get("activoId"), "activo")
        usuario = v.texto(data, "usuario", requerido=True, nombre="usuario")
        area = v.texto(data, "area", requerido=True, nombre="área")
        fecha_entrega = v.fecha_iso(v.texto(data, "fechaEntrega") or datetime.now().strftime("%Y-%m-%d"), "fecha de entrega")
        obs = v.texto(data, "obs")

        if fecha_entrega > datetime.now().strftime("%Y-%m-%d"):
            raise ValidationError("La fecha de entrega no puede ser futura.")

        # El colaborador debe existir y estar activo
        colaborador = next(
            (u for u in UsuarioRepository.get_all()
             if f"{u['nombre']} {u['apellido']}".strip().lower() == usuario.lower()),
            None
        )
        if not colaborador:
            raise NotFoundError(f"El colaborador '{usuario}' no existe.")
        if colaborador.get("estado") and colaborador["estado"] != "Activo":
            raise ConflictError(f"El colaborador '{usuario}' está inactivo.")

        # El activo debe existir y estar disponible (evita doble asignación)
        activo = ActivoRepository.get_by_id(activo_id)
        if not activo:
            raise NotFoundError(f"No se encontró el activo con ID {activo_id}.")
        if activo["estado"] != "Disponible" or activo.get("combo_id"):
            raise ConflictError(f"El activo {activo['codigo']} no está disponible (estado: {activo['estado']}).")

        # Una nueva acta siempre nace 'Activa'; la devolución se registra con su propio flujo
        asignacion = AsignacionRepository.create(
            AsignacionService._siguiente_num_acta(), activo_id, usuario, area, fecha_entrega, "Activa", obs
        )

        ActivoRepository.update_asignacion(activo_id, estado="Asignado", asignado=usuario, area=area, combo_id=None)
        ActivoRepository.add_historial(
            activo_id=activo_id,
            evento="Asignación",
            combo_id=None,
            detalle=f"Asignado a {usuario} ({asignacion['num']})",
            fecha_inicio=fecha_entrega,
            fecha_fin=None,
            estado="Asignado"
        )

        return asignacion

    @staticmethod
    def registrar_devolucion(asignacion_id):
        asig = AsignacionRepository.get_by_id(asignacion_id)
        if not asig:
            raise NotFoundError(f"No se encontró la asignación con ID {asignacion_id}.")
        if asig["estado"] == "Devuelta":
            raise ConflictError(f"El acta {asig['num']} ya fue devuelta el {asig['fecha_devolucion']}.")

        fecha_devolucion = datetime.now().strftime("%Y-%m-%d")
        resultado = AsignacionRepository.registrar_devolucion(asignacion_id, fecha_devolucion)

        activo_id = asig["activo_id"]
        activo = ActivoRepository.get_by_id(activo_id)
        if activo:
            # Si el equipo pasó a mantenimiento/baja durante la asignación, se conserva ese estado
            nuevo_estado = activo["estado"] if activo["estado"] in ("En mantenimiento", "Dado de baja") else "Disponible"
            ActivoRepository.update_asignacion(activo_id, estado=nuevo_estado, asignado="", area="", combo_id=None)
            ActivoRepository.cerrar_historial_abierto(activo_id, fecha_devolucion)
            ActivoRepository.add_historial(
                activo_id=activo_id,
                evento="Devolución",
                combo_id=None,
                detalle=f"Devuelto por {asig['usuario']} ({asig['num']})",
                fecha_inicio=fecha_devolucion,
                fecha_fin=fecha_devolucion,
                estado=nuevo_estado
            )

        return resultado
