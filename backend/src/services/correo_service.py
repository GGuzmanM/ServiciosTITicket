# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE CORREOS CORPORATIVOS
# ============================================================

from src.repositories.correo_repository import CorreoRepository
from src.utils import validators as v
from src.utils.validators import NotFoundError, ConflictError


class CorreoService:

    @staticmethod
    def get_all_correos():
        return CorreoRepository.get_all()

    @staticmethod
    def crear_correo(data):
        correo = v.email(v.texto(data, "correo", requerido=True, nombre="dirección de correo", max_len=150))
        tipo = v.opcion(v.texto(data, "tipo") or "Outlook", v.TIPOS_CORREO, "tipo")
        asignado = v.texto(data, "asignado", requerido=True, nombre="asignado a", max_len=150)
        area = v.texto(data, "area", requerido=True, nombre="área", max_len=100)
        pwd = v.texto(data, "pwd", requerido=True, nombre="contraseña")

        if any(c["correo"].lower() == correo for c in CorreoRepository.get_all()):
            raise ConflictError(f"El correo {correo} ya está registrado.")

        return CorreoRepository.create(correo, tipo, asignado, area, pwd)

    @staticmethod
    def eliminar_correo(correo_id):
        if not CorreoRepository.get_by_id(correo_id):
            raise NotFoundError(f"No se encontró el correo con ID {correo_id}.")
        return CorreoRepository.delete(correo_id)
