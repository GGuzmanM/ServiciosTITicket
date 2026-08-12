# ============================================================
# CAPA DE DATOS: REPOSITORIO DE ASIGNACIONES (POSTGRESQL & SQLITE)
# ============================================================

from src.config.db import get_db_connection

class AsignacionRepository:
    
    @staticmethod
    def get_all():
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM asignaciones ORDER BY id ASC;")
        asignaciones = cursor.fetchall()
        conn.close()
        return asignaciones

    @staticmethod
    def get_by_id(asignacion_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM asignaciones WHERE id = {ph};", (asignacion_id,))
        asignacion = cursor.fetchone()
        conn.close()
        return asignacion

    @staticmethod
    def create(num, activo_id, usuario, area, fecha_entrega, estado, obs):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        p = f"{ph}, {ph}, {ph}, {ph}, {ph}, '', {ph}, {ph}"

        if engine == "postgres":
            cursor.execute(
                f"""INSERT INTO asignaciones (num, activo_id, usuario, area, fecha_entrega, fecha_devolucion, estado, obs)
                   VALUES ({p}) RETURNING id;""",
                (num, activo_id, usuario, area, fecha_entrega, estado, obs)
            )
            new_id = cursor.fetchone()["id"]
            conn.commit()
        else:
            cursor.execute(
                f"""INSERT INTO asignaciones (num, activo_id, usuario, area, fecha_entrega, fecha_devolucion, estado, obs)
                   VALUES ({p});""",
                (num, activo_id, usuario, area, fecha_entrega, estado, obs)
            )
            conn.commit()
            new_id = cursor.lastrowid

        conn.close()
        return AsignacionRepository.get_by_id(new_id)

    @staticmethod
    def registrar_devolucion(asignacion_id, fecha_devolucion):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(
            f"""UPDATE asignaciones SET estado = 'Devuelta', fecha_devolucion = {ph} WHERE id = {ph};""",
            (fecha_devolucion, asignacion_id)
        )
        conn.commit()
        conn.close()
        return AsignacionRepository.get_by_id(asignacion_id)
