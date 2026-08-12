# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE USUARIOS
# Reglas de negocio y lógica de colaboradores
# ============================================================

from src.repositories.usuario_repository import UsuarioRepository

class UsuarioService:
    
    @staticmethod
    def generar_correo_sistema(nombre, apellido):
        n = (nombre or "").strip().lower().replace(" ", "")
        a = (apellido or "").strip().lower().replace(" ", "")
        if not n or not a:
            return ""
        return f"{n[0]}{a}@pymcourier.pe"

    @staticmethod
    def get_all_usuarios():
        return UsuarioRepository.get_all()

    @staticmethod
    def get_usuario_by_id(usuario_id):
        return UsuarioRepository.get_by_id(usuario_id)

    @staticmethod
    def crear_usuario(data):
        nombre = data.get("nombre", "").strip()
        apellido = data.get("apellido", "").strip()
        if not nombre or not apellido:
            raise ValueError("El nombre y apellido son obligatorios.")

        correo = data.get("correo") or UsuarioService.generar_correo_sistema(nombre, apellido)
        rol = data.get("rol", "Usuario")
        area = data.get("area", "Sistemas")
        pwd = data.get("pwd", "1234")
        dni = data.get("dni", "").strip()

        return UsuarioRepository.create(nombre, apellido, correo, pwd, rol, area, dni)

    @staticmethod
    def actualizar_usuario(usuario_id, data):
        nombre = data.get("nombre", "").strip()
        apellido = data.get("apellido", "").strip()
        rol = data.get("rol", "Usuario")
        area = data.get("area", "Sistemas")
        correo = data.get("correo") or UsuarioService.generar_correo_sistema(nombre, apellido)
        pwd = data.get("pwd")
        dni = data.get("dni", "").strip()

        return UsuarioRepository.update(usuario_id, nombre, apellido, correo, rol, area, dni, pwd)

    @staticmethod
    def eliminar_usuario(usuario_id):
        return UsuarioRepository.delete(usuario_id)
