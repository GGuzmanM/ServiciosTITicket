# ============================================================
# CAPA DE DATOS: REPOSITORIO DE REPORTES (POSTGRESQL & SQLITE)
# ============================================================

from src.config.db import get_db_connection

class ReporteRepository:
    
    @staticmethod
    def get_all():
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM reportes_incidencias ORDER BY id ASC;")
        reportes = cursor.fetchall()
        conn.close()
        return reportes

    @staticmethod
    def get_by_id(reporte_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM reportes_incidencias WHERE id = {ph};", (reporte_id,))
        reporte = cursor.fetchone()
        conn.close()
        return reporte

    @staticmethod
    def create(usuario, tipo, descripcion, prioridad, fecha, activo=""):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        p = f"{ph}, {ph}, {ph}, {ph}, {ph}, {ph}"

        if engine == "postgres":
            cursor.execute(
                """INSERT INTO reportes_incidencias (usuario, tipo, descripcion, prioridad, estado, fecha, activo)
                   VALUES (%s, %s, %s, %s, 'Abierto', %s, %s) RETURNING id;""",
                (usuario, tipo, descripcion, prioridad, fecha, activo)
            )
            new_id = cursor.fetchone()["id"]
            conn.commit()
        else:
            cursor.execute(
                """INSERT INTO reportes_incidencias (usuario, tipo, descripcion, prioridad, estado, fecha, activo)
                   VALUES (?, ?, ?, ?, 'Abierto', ?, ?);""",
                (usuario, tipo, descripcion, prioridad, fecha, activo)
            )
            conn.commit()
            new_id = cursor.lastrowid

        conn.close()
        return ReporteRepository.get_by_id(new_id)

    @staticmethod
    def update_estado(reporte_id, nuevo_estado, tecnico="", fecha_resolucion=None):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(
            f"""UPDATE reportes_incidencias
                SET estado = {ph}, tecnico = {ph}, fecha_resolucion = COALESCE({ph}, fecha_resolucion)
                WHERE id = {ph};""",
            (nuevo_estado, tecnico or "", fecha_resolucion, reporte_id)
        )
        conn.commit()
        conn.close()
        return ReporteRepository.get_by_id(reporte_id)

    @staticmethod
    def delete(reporte_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"DELETE FROM reportes_incidencias WHERE id = {ph};", (reporte_id,))
        conn.commit()
        conn.close()
        return True
