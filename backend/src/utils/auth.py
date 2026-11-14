# ============================================================
# AUTENTICACIÓN JWT Y AUTORIZACIÓN POR ROLES
#   - proteger_api(): middleware que exige un JWT válido en /api/*
#   - @requiere_rol(...): decorador para restringir endpoints por rol
#   - usuario_actual(): usuario de la sesión (leído de la BD en cada petición)
# ============================================================

import os
import secrets
from functools import wraps
from datetime import datetime, timedelta, timezone

import jwt
from flask import request, jsonify, g

from src.repositories.usuario_repository import UsuarioRepository

ALGORITHM = "HS256"
EXPIRES_HOURS = float(os.getenv("JWT_EXPIRES_HOURS", "8"))

# Roles del sistema
SUPER_ADMIN = "Super Admin"
ADMINISTRADOR = "Administrador"
USUARIO = "Usuario"
ADMINS = (SUPER_ADMIN, ADMINISTRADOR)

# Rutas de la API que no requieren token
RUTAS_PUBLICAS = {"/api/auth/login"}

_SECRET = os.getenv("JWT_SECRET")
if not _SECRET:
    # Sin JWT_SECRET en .env los tokens se invalidan al reiniciar el servidor
    _SECRET = secrets.token_hex(32)
    print("[AUTH WARNING] JWT_SECRET no está definido en .env; se usa una clave temporal. "
          "Las sesiones se cerrarán al reiniciar el servidor.")


def crear_token(usuario):
    """Genera un JWT firmado con los datos mínimos del usuario."""
    ahora = datetime.now(timezone.utc)
    payload = {
        "sub": str(usuario["id"]),
        "correo": usuario["correo"],
        "rol": usuario["rol"],
        "iat": ahora,
        "exp": ahora + timedelta(hours=EXPIRES_HOURS),
    }
    return jwt.encode(payload, _SECRET, algorithm=ALGORITHM)


def verificar_token(token):
    """Devuelve el payload si el token es válido; lanza jwt.PyJWTError si no."""
    return jwt.decode(token, _SECRET, algorithms=[ALGORITHM], options={"require": ["exp", "sub"]})


def _no_autorizado(mensaje, code):
    return jsonify({"message": mensaje, "code": code}), 401


def proteger_api():
    """before_request: exige 'Authorization: Bearer <token>' en toda la API salvo el login.
    El usuario se relee de la BD en cada petición: si fue eliminado, desactivado
    o le cambiaron el rol, el cambio aplica de inmediato aunque el token siga vigente."""
    if request.method == "OPTIONS" or not request.path.startswith("/api/"):
        return None
    if request.path in RUTAS_PUBLICAS:
        return None

    cabecera = request.headers.get("Authorization", "")
    if not cabecera.startswith("Bearer "):
        return _no_autorizado("Sesión requerida. Inicie sesión nuevamente.", "auth_required")

    try:
        payload = verificar_token(cabecera[7:].strip())
    except jwt.ExpiredSignatureError:
        return _no_autorizado("La sesión expiró. Inicie sesión nuevamente.", "token_expired")
    except jwt.PyJWTError:
        return _no_autorizado("Token inválido. Inicie sesión nuevamente.", "token_invalid")

    usuario = UsuarioRepository.get_by_id(int(payload["sub"]))
    if not usuario:
        return _no_autorizado("El usuario de la sesión ya no existe.", "user_missing")
    if usuario.get("estado") and usuario["estado"] != "Activo":
        return _no_autorizado("El usuario está inactivo. Contacte al administrador.", "user_inactive")

    g.usuario = {
        "id": usuario["id"],
        "nombre": f"{usuario['nombre']} {usuario['apellido']}",
        "correo": usuario["correo"],
        "rol": usuario["rol"],
        "area": usuario["area"],
        "dni": usuario.get("dni") or "",
    }
    return None


def usuario_actual():
    return g.get("usuario")


def es_admin(usuario=None):
    usuario = usuario or usuario_actual()
    return bool(usuario) and usuario["rol"] in ADMINS


def requiere_rol(*roles):
    """Restringe el endpoint a los roles indicados (403 si no corresponde)."""
    def decorador(fn):
        @wraps(fn)
        def envoltura(*args, **kwargs):
            usuario = usuario_actual()
            if not usuario or usuario["rol"] not in roles:
                return jsonify({
                    "message": "No tienes permisos para realizar esta acción.",
                    "code": "forbidden"
                }), 403
            return fn(*args, **kwargs)
        return envoltura
    return decorador
