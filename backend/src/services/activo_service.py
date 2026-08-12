# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE ACTIVOS TI
# Generación de códigos, trazabilidad de historial y estados
# ============================================================

from src.repositories.activo_repository import ActivoRepository

TIPO_PREFIJOS = {
    'Laptop': 'LAP', 'Desktop / CPU': 'DES', 'Monitor': 'MON', 'Teclado': 'TEC', 'Mouse': 'MOU',
    'Impresora': 'IMP', 'Teléfono móvil': 'TEL', 'Switch': 'SWI', 'Router': 'ROU', 'UPS': 'UPS',
    'Servidor': 'SER', 'Cargador': 'CAR', 'Lector de códigos': 'LEC', 'Otro': 'OTR'
}

TIPOS_CON_PWD = ['Laptop', 'Desktop / CPU', 'Teléfono móvil']

class ActivoService:
    
    @staticmethod
    def generar_codigo_automatico(tipo):
        prefijo = TIPO_PREFIJOS.get(tipo, tipo[:3].upper())
        activos = ActivoRepository.get_all()
        numeros = []
        for a in activos:
            p = TIPO_PREFIJOS.get(a["tipo"], a["tipo"][:3].upper())
            num_str = a["codigo"].replace(p, "")
            if num_str.isdigit():
                numeros.append(int(num_str))
        
        siguiente_num = max(numeros) + 1 if numeros else 1000
        return f"{prefijo}{siguiente_num}"

    @staticmethod
    def get_all_activos():
        return ActivoRepository.get_all()

    @staticmethod
    def get_activo_by_id(activo_id):
        return ActivoRepository.get_by_id(activo_id)

    @staticmethod
    def crear_activo(data):
        tipo = data.get("tipo", "Laptop")
        codigo = data.get("codigo") or ActivoService.generar_codigo_automatico(tipo)
        marca = data.get("marca") or "Sin marca"
        modelo = data.get("modelo") or "Sin modelo"
        serie = data.get("serie") or "N/A"
        estado = data.get("estado", "Disponible")
        obs = data.get("obs", "")
        pwd = data.get("pwd", "") if tipo in TIPOS_CON_PWD else ""

        activo = ActivoRepository.create(codigo, tipo, marca, modelo, serie, estado, obs, pwd)
        return activo

    @staticmethod
    def actualizar_activo(activo_id, data):
        tipo = data.get("tipo", "Laptop")
        marca = data.get("marca", "")
        modelo = data.get("modelo", "")
        serie = data.get("serie", "")
        estado = data.get("estado", "Disponible")
        obs = data.get("obs", "")
        pwd = data.get("pwd") if tipo in TIPOS_CON_PWD else ""

        return ActivoRepository.update(activo_id, tipo, marca, modelo, serie, estado, obs, pwd)

    @staticmethod
    def eliminar_activo(activo_id):
        return ActivoRepository.delete(activo_id)

    @staticmethod
    def get_historial(activo_id):
        return ActivoRepository.get_historial(activo_id)
