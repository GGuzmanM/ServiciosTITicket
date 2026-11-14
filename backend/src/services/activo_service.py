# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE ACTIVOS TI
# Generación de códigos, trazabilidad de historial y estados
# ============================================================

from src.repositories.activo_repository import ActivoRepository
from src.repositories.asignacion_repository import AsignacionRepository
from src.utils import validators as v
from src.utils.validators import ValidationError, NotFoundError, ConflictError

TIPO_PREFIJOS = {
    'Laptop': 'LAP', 'Desktop / CPU': 'DES', 'Monitor': 'MON', 'Teclado': 'TEC', 'Mouse': 'MOU',
    'Impresora': 'IMP', 'Teléfono móvil': 'TEL', 'Switch': 'SWI', 'Router': 'ROU', 'UPS': 'UPS',
    'Servidor': 'SER', 'Cargador': 'CAR', 'Lector de códigos': 'LEC', 'Otro': 'OTR'
}

TIPOS_CON_PWD = ['Laptop', 'Desktop / CPU', 'Teléfono móvil']

# Estados que solo se alcanzan mediante el flujo de asignación / combos
ESTADOS_EDITABLES = ("Disponible", "En mantenimiento", "Dado de baja")


class ActivoService:

    @staticmethod
    def generar_codigo_automatico(tipo):
        v.opcion(tipo, tuple(TIPO_PREFIJOS), "tipo")
        prefijo = TIPO_PREFIJOS[tipo]
        numeros = []
        for a in ActivoRepository.get_all():
            p = TIPO_PREFIJOS.get(a["tipo"], a["tipo"][:3].upper())
            num_str = a["codigo"].replace(p, "", 1)
            if num_str.isdigit():
                numeros.append(int(num_str))

        siguiente_num = max(numeros) + 1 if numeros else 1000
        return f"{prefijo}{siguiente_num}"

    @staticmethod
    def get_all_activos():
        return ActivoRepository.get_all()

    @staticmethod
    def get_activos_de(nombre_completo):
        """Activos asignados a un colaborador (vista del rol Usuario). Sin contraseñas de equipo."""
        propios = [a for a in ActivoRepository.get_all() if (a.get("asignado") or "") == nombre_completo]
        return [{k: v for k, v in dict(a).items() if k != "pwd"} for a in propios]

    @staticmethod
    def get_activo_by_id(activo_id):
        return ActivoRepository.get_by_id(activo_id)

    @staticmethod
    def get_activo_o_error(activo_id):
        activo = ActivoRepository.get_by_id(activo_id)
        if not activo:
            raise NotFoundError(f"No se encontró el activo con ID {activo_id}.")
        return activo

    @staticmethod
    def crear_activo(data):
        tipo = v.opcion(v.texto(data, "tipo") or "Laptop", tuple(TIPO_PREFIJOS), "tipo")
        estado = v.opcion(v.texto(data, "estado") or "Disponible", ESTADOS_EDITABLES, "estado")
        marca = v.texto(data, "marca", requerido=True, nombre="marca", max_len=100)
        modelo = v.texto(data, "modelo", requerido=True, nombre="modelo", max_len=100)
        serie = v.texto(data, "serie", requerido=True, nombre="N° de serie", max_len=100)
        obs = v.texto(data, "obs")
        pwd = v.texto(data, "pwd") if tipo in TIPOS_CON_PWD else ""

        # El código siempre lo genera el servidor: evita duplicados y manipulación desde el cliente
        codigo = ActivoService.generar_codigo_automatico(tipo)

        return ActivoRepository.create(codigo, tipo, marca, modelo, serie, estado, obs, pwd)

    @staticmethod
    def actualizar_activo(activo_id, data):
        actual = ActivoService.get_activo_o_error(activo_id)

        tipo = v.opcion(v.texto(data, "tipo") or actual["tipo"], tuple(TIPO_PREFIJOS), "tipo")
        estado = v.texto(data, "estado") or actual["estado"]
        v.opcion(estado, v.ESTADOS_ACTIVO, "estado")

        # 'Asignado' solo se obtiene por una asignación o combo, nunca editando a mano
        if estado == "Asignado" and actual["estado"] != "Asignado":
            raise ValidationError("Para marcar un activo como 'Asignado' use el flujo de Asignaciones o Combos.")
        if actual["estado"] == "Asignado" and estado == "Disponible" and actual.get("asignado"):
            raise ConflictError("El activo está asignado. Registre la devolución desde Asignaciones para liberarlo.")
        if tipo != actual["tipo"] and actual.get("combo_id"):
            raise ConflictError("No se puede cambiar el tipo de un activo que forma parte de un combo.")

        marca = v.texto(data, "marca", requerido=True, nombre="marca", max_len=100)
        modelo = v.texto(data, "modelo", requerido=True, nombre="modelo", max_len=100)
        serie = v.texto(data, "serie", requerido=True, nombre="N° de serie", max_len=100)
        obs = v.texto(data, "obs")
        pwd = v.texto(data, "pwd") if tipo in TIPOS_CON_PWD else ""

        return ActivoRepository.update(activo_id, tipo, marca, modelo, serie, estado, obs, pwd)

    @staticmethod
    def eliminar_activo(activo_id):
        activo = ActivoService.get_activo_o_error(activo_id)
        # Borrar un activo asignado eliminaría en cascada sus actas de entrega
        if activo["estado"] == "Asignado" or activo.get("combo_id"):
            raise ConflictError("No se puede eliminar un activo asignado o que pertenece a un combo. Libérelo primero.")
        if AsignacionRepository.count_by_activo(activo_id) > 0:
            raise ConflictError("El activo tiene actas de asignación registradas. Cámbielo a 'Dado de baja' para conservar la trazabilidad.")
        return ActivoRepository.delete(activo_id)

    @staticmethod
    def get_historial(activo_id):
        ActivoService.get_activo_o_error(activo_id)
        return ActivoRepository.get_historial(activo_id)
