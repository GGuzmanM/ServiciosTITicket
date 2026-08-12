# ============================================================
# CAPA DE NEGOCIO: SERVICIO DE REPORTES DE INCIDENCIAS
# Autocalculo de prioridades y flujo de estados
# ============================================================

from datetime import datetime
from src.repositories.reporte_repository import ReporteRepository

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

class ReporteService:
    
    @staticmethod
    def get_all_reportes():
        return ReporteRepository.get_all()

    @staticmethod
    def crear_reporte(data):
        usuario = data.get("usuario", "Super Admin")
        tipo = data.get("tipo", "Hardware")
        descripcion = data.get("desc") or data.get("descripcion") or "Sin descripción"
        activo = data.get("activo", "")
        fecha = data.get("fecha") or datetime.now().strftime("%Y-%m-%d")

        prioridad = PRIORIDAD_POR_TIPO.get(tipo, "Media")

        return ReporteRepository.create(usuario, tipo, descripcion, prioridad, fecha, activo)

    @staticmethod
    def cambiar_estado(reporte_id):
        reporte = ReporteRepository.get_by_id(reporte_id)
        if not reporte:
            raise ValueError(f"No se encontró el reporte #{reporte_id}")

        estado_actual = reporte["estado"]
        nuevo_estado = "En proceso" if estado_actual == "Abierto" else "Resuelto"

        return ReporteRepository.update_estado(reporte_id, nuevo_estado)

    @staticmethod
    def eliminar_reporte(reporte_id):
        return ReporteRepository.delete(reporte_id)
