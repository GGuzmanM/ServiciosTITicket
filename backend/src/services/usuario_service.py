# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE USUARIOS
# Reglas de negocio y lógica de colaboradores
# ============================================================

import unicodedata
from src.repositories.usuario_repository import UsuarioRepository
from src.repositories.activo_repository import ActivoRepository
from src.utils import validators as v
from src.utils.validators import ValidationError, NotFoundError, ConflictError

DOMINIO_CORREO = "pymcourier.pe"
PWD_MIN = 4


def _sin_tildes(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


class UsuarioService:

    @staticmethod
    def generar_correo_sistema(nombre, apellido):
        n = _sin_tildes((nombre or "").strip().lower().replace(" ", ""))
        a = _sin_tildes((apellido or "").strip().lower().replace(" ", ""))
        if not n or not a:
            return ""
        return f"{n[0]}{a}@{DOMINIO_CORREO}"

    @staticmethod
    def autenticar(correo, pwd):
        """Devuelve los datos públicos del usuario si las credenciales son válidas; None si no."""
        correo = (correo or "").strip().lower()
        usuario = UsuarioRepository.get_by_correo(correo) if correo else None
        if not usuario or usuario["pwd"] != pwd:
            return None
        return UsuarioService._datos_sesion(usuario)

    @staticmethod
    def get_sesion(usuario_id):
        """Datos públicos del usuario del token; falla si fue eliminado o desactivado."""
        usuario = UsuarioRepository.get_by_id(usuario_id)
        if not usuario:
            raise NotFoundError("El usuario de la sesión ya no existe.")
        return UsuarioService._datos_sesion(usuario)

    @staticmethod
    def _datos_sesion(usuario):
        if usuario.get("estado") and usuario["estado"] != "Activo":
            raise ConflictError("El usuario está inactivo. Contacte al administrador.")
        return {
            "id": usuario["id"],
            "nombre": f"{usuario['nombre']} {usuario['apellido']}",
            "correo": usuario["correo"],
            "rol": usuario["rol"],
            "area": usuario["area"],
            "dni": usuario.get("dni") or "",
        }

    @staticmethod
    def get_all_usuarios(incluir_pwd=False):
        usuarios = UsuarioRepository.get_all()
        return usuarios if incluir_pwd else [UsuarioService._sin_pwd(u) for u in usuarios]

    @staticmethod
    def get_usuario_by_id(usuario_id, incluir_pwd=False):
        u = UsuarioRepository.get_by_id(usuario_id)
        return u if (u is None or incluir_pwd) else UsuarioService._sin_pwd(u)

    @staticmethod
    def _sin_pwd(usuario):
        return {k: v for k, v in dict(usuario).items() if k != "pwd"}

    @staticmethod
    def _validar(data, usuario_id=None):
        nombre = v.texto(data, "nombre", requerido=True, nombre="nombre", max_len=100)
        apellido = v.texto(data, "apellido", requerido=True, nombre="apellido", max_len=100)
        rol = v.opcion(v.texto(data, "rol") or "Usuario", v.ROLES, "rol")
        area = v.texto(data, "area", requerido=True, nombre="área", max_len=100)
        dni = v.dni(v.texto(data, "dni"))
        correo = v.texto(data, "correo") or UsuarioService.generar_correo_sistema(nombre, apellido)
        correo = v.email(correo, "correo de sistema")

        existente = UsuarioRepository.get_by_correo(correo)
        if existente and existente["id"] != usuario_id:
            raise ConflictError(f"El correo {correo} ya está registrado para otro usuario.")
        if dni:
            dup = next((u for u in UsuarioRepository.get_all() if u.get("dni") == dni and u["id"] != usuario_id), None)
            if dup:
                raise ConflictError(f"El DNI {dni} ya está registrado para {dup['nombre']} {dup['apellido']}.")
        return nombre, apellido, correo, rol, area, dni

    @staticmethod
    def crear_usuario(data):
        nombre, apellido, correo, rol, area, dni = UsuarioService._validar(data)
        pwd = v.texto(data, "pwd", requerido=True, nombre="contraseña inicial")
        if len(pwd) < PWD_MIN:
            raise ValidationError(f"La contraseña debe tener al menos {PWD_MIN} caracteres.")
        return UsuarioRepository.create(nombre, apellido, correo, pwd, rol, area, dni)

    @staticmethod
    def actualizar_usuario(usuario_id, data):
        actual = UsuarioRepository.get_by_id(usuario_id)
        if not actual:
            raise NotFoundError(f"No se encontró el usuario con ID {usuario_id}.")
        nombre, apellido, correo, rol, area, dni = UsuarioService._validar(data, usuario_id)
        pwd = v.texto(data, "pwd")
        if pwd and len(pwd) < PWD_MIN:
            raise ValidationError(f"La contraseña debe tener al menos {PWD_MIN} caracteres.")
        if actual["rol"] == "Super Admin" and rol != "Super Admin":
            UsuarioService._asegurar_otro_superadmin(usuario_id)
        return UsuarioRepository.update(usuario_id, nombre, apellido, correo, rol, area, dni, pwd or None)

    @staticmethod
    def _asegurar_otro_superadmin(usuario_id):
        otros = [u for u in UsuarioRepository.get_all() if u["rol"] == "Super Admin" and u["id"] != usuario_id]
        if not otros:
            raise ConflictError("Debe existir al menos un usuario Super Admin en el sistema.")

    @staticmethod
    def eliminar_usuario(usuario_id, actor_id=None):
        usuario = UsuarioRepository.get_by_id(usuario_id)
        if not usuario:
            raise NotFoundError(f"No se encontró el usuario con ID {usuario_id}.")
        if actor_id is not None and usuario_id == actor_id:
            raise ConflictError("No puedes eliminar tu propio usuario mientras tienes la sesión iniciada.")
        if usuario["rol"] == "Super Admin":
            UsuarioService._asegurar_otro_superadmin(usuario_id)

        nombre_completo = f"{usuario['nombre']} {usuario['apellido']}"
        asignados = [a["codigo"] for a in ActivoRepository.get_all() if a.get("asignado") == nombre_completo]
        if asignados:
            raise ConflictError(
                f"{nombre_completo} tiene {len(asignados)} activo(s) asignado(s) ({', '.join(asignados[:5])}). "
                "Registre la devolución antes de eliminarlo."
            )
        return UsuarioRepository.delete(usuario_id)
