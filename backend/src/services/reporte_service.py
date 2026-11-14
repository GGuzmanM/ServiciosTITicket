# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE TICKETS / REPORTES DE INCIDENCIAS
# Autocálculo de prioridad, flujo de estados y visibilidad por rol
# ============================================================

from datetime import datetime
from src.repositories.reporte_repository import ReporteRepository
from src.repositories.usuario_repository import UsuarioRepository
from src.utils import validators as v
from src.utils.validators import NotFoundError, ConflictError

ROLES_ADMIN = ("Super Admin", "Administrador")

PRIORIDAD_POR_TIPO = {
    'Hardware': 'Alta',
    'Software': 'Media',
    'Red / Conectividad': 'Alta',
    'Periféricos': 'Baja',
    'Seguridad': 'Crítica',
    'Acceso / Credenciales': 'Alta',
    'Correo electrónico': 'Media',
    'Otro': 'Baja'
}

# Flujo de estados permitido: Abierto -> En proceso -> Resuelto
SIGUIENTE_ESTADO = {'Abierto': 'En proceso', 'En proceso': 'Resuelto'}


def _hoy():
    return datetime.now().strftime("%Y-%m-%d")


class ReporteService:

    @staticmethod
    def get_all_reportes(actor):
        """Administradores ven todos los tickets; un Usuario solo los que él reportó."""
        reportes = ReporteRepository.get_all()
        if actor["rol"] in ROLES_ADMIN:
            return reportes
        return [r for r in reportes if r["usuario"] == actor["nombre"]]

    @staticmethod
    def crear_reporte(data, actor):
        # El reportante lo fija el servidor: un Usuario siempre reporta a su nombre.
        # Un administrador puede registrar el ticket a nombre de otro colaborador (p. ej. llamada telefónica).
        usuario = actor["nombre"]
        solicitado = v.texto(data, "usuario")
        if actor["rol"] in ROLES_ADMIN and solicitado and solicitado != actor["nombre"]:
            existe = any(f"{u['nombre']} {u['apellido']}" == solicitado for u in UsuarioRepository.get_all())
            if not existe:
                raise NotFoundError(f"El colaborador '{solicitado}' no existe.")
            usuario = solicitado

        tipo = v.opcion(v.texto(data, "tipo") or "Hardware", tuple(PRIORIDAD_POR_TIPO), "tipo de incidencia")
        campo = "desc" if "desc" in data else "descripcion"
        descripcion = v.texto(data, campo, requerido=True, nombre="descripción")
        if len(descripcion) < 10:
            raise v.ValidationError("La descripción debe tener al menos 10 caracteres para poder atender la incidencia.")
        activo = v.texto(data, "activo", max_len=50)

        prioridad = PRIORIDAD_POR_TIPO[tipo]
        return ReporteRepository.create(usuario, tipo, descripcion, prioridad, _hoy(), activo)

    @staticmethod
    def cambiar_estado(reporte_id, actor):
        reporte = ReporteRepository.get_by_id(reporte_id)
        if not reporte:
            raise NotFoundError(f"No se encontró el ticket #{reporte_id}.")

        nuevo_estado = SIGUIENTE_ESTADO.get(reporte["estado"])
        if not nuevo_estado:
            raise ConflictError(f"El ticket #{reporte_id} ya está resuelto.")

        # Quien lo toma queda como técnico responsable; al resolverlo se guarda la fecha
        tecnico = reporte.get("tecnico") or actor["nombre"]
        fecha_resolucion = _hoy() if nuevo_estado == "Resuelto" else None
        return ReporteRepository.update_estado(reporte_id, nuevo_estado, tecnico, fecha_resolucion)

    @staticmethod
    def eliminar_reporte(reporte_id):
        if not ReporteRepository.get_by_id(reporte_id):
            raise NotFoundError(f"No se encontró el ticket #{reporte_id}.")
        return ReporteRepository.delete(reporte_id)
