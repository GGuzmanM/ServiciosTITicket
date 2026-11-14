# ============================================================
# CAPA DE NEGOCIO: VALIDACIONES Y ERRORES DE DOMINIO
# Reglas reutilizables por los servicios (Modelo en MVC)
# ============================================================

import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
DNI_RE = re.compile(r"^\d{8}$")

ROLES = ("Super Admin", "Administrador", "Usuario")
ESTADOS_ACTIVO = ("Disponible", "Asignado", "En mantenimiento", "Dado de baja")
TIPOS_CORREO = ("Outlook", "Gmail", "Otro")
TIPOS_COMBO = ("PC", "Laptop")


class ValidationError(ValueError):
    """Datos inválidos enviados por el cliente (HTTP 400)."""
    status = 400


class NotFoundError(ValueError):
    """Recurso inexistente (HTTP 404)."""
    status = 404


class ConflictError(ValueError):
    """Conflicto con el estado actual de los datos (HTTP 409)."""
    status = 409


def texto(data, campo, requerido=False, nombre=None, max_len=None):
    """Obtiene un campo de texto limpio y valida obligatoriedad/longitud."""
    valor = data.get(campo)
    valor = "" if valor is None else str(valor).strip()
    etiqueta = nombre or campo
    if requerido and not valor:
        raise ValidationError(f"El campo '{etiqueta}' es obligatorio.")
    if max_len and len(valor) > max_len:
        raise ValidationError(f"El campo '{etiqueta}' no puede superar {max_len} caracteres.")
    return valor


def opcion(valor, permitidos, nombre):
    if valor not in permitidos:
        raise ValidationError(f"Valor inválido para '{nombre}': {valor!r}. Permitidos: {', '.join(permitidos)}.")
    return valor


def email(valor, nombre="correo"):
    if not EMAIL_RE.match(valor or ""):
        raise ValidationError(f"El {nombre} '{valor}' no tiene un formato válido.")
    return valor.lower()


def dni(valor):
    if valor and not DNI_RE.match(valor):
        raise ValidationError("El DNI debe tener exactamente 8 dígitos numéricos.")
    return valor


def fecha_iso(valor, nombre="fecha"):
    from datetime import datetime
    try:
        datetime.strptime(valor, "%Y-%m-%d")
    except (TypeError, ValueError):
        raise ValidationError(f"La {nombre} debe tener formato AAAA-MM-DD.")
    return valor


def entero(valor, nombre):
    try:
        n = int(valor)
    except (TypeError, ValueError):
        raise ValidationError(f"El campo '{nombre}' debe ser un número válido.")
    if n <= 0:
        raise ValidationError(f"El campo '{nombre}' debe ser un número válido.")
    return n
