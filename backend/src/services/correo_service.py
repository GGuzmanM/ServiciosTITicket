# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE CORREOS CORPORATIVOS
# ============================================================

from src.repositories.correo_repository import CorreoRepository

class CorreoService:
    
    @staticmethod
    def get_all_correos():
        return CorreoRepository.get_all()

    @staticmethod
    def crear_correo(data):
        correo = data.get("correo", "").strip()
        tipo = data.get("tipo", "Outlook")
        asignado = data.get("asignado", "").strip()
        area = data.get("area", "").strip()
        pwd = data.get("pwd", "").strip()

        if not correo or not asignado:
            raise ValueError("La dirección de correo y el usuario asignado son obligatorios.")

        return CorreoRepository.create(correo, tipo, asignado, area, pwd)

    @staticmethod
    def eliminar_correo(correo_id):
        return CorreoRepository.delete(correo_id)
