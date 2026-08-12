# ============================================================
# CAPA DE DATOS: REPOSITORIO DE CORREOS (POSTGRESQL & SQLITE)
# ============================================================

from src.config.db import get_db_connection

class CorreoRepository:
    
    @staticmethod
    def get_all():
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM correos ORDER BY id ASC;")
        correos = cursor.fetchall()
        conn.close()
        return correos

    @staticmethod
    def get_by_id(correo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM correos WHERE id = {ph};", (correo_id,))
        correo = cursor.fetchone()
        conn.close()
        return correo

    @staticmethod
    def create(correo, tipo, asignado, area, pwd):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        p = f"{ph}, {ph}, {ph}, {ph}, {ph}"

        if engine == "postgres":
            cursor.execute(
                f"INSERT INTO correos (correo, tipo, asignado, area, pwd, estado) VALUES ({p}, 'Activo') RETURNING id;",
                (correo, tipo, asignado, area, pwd)
            )
            new_id = cursor.fetchone()["id"]
            conn.commit()
        else:
            cursor.execute(
                f"INSERT INTO correos (correo, tipo, asignado, area, pwd, estado) VALUES ({p}, 'Activo');",
                (correo, tipo, asignado, area, pwd)
            )
            conn.commit()
            new_id = cursor.lastrowid

        conn.close()
        return CorreoRepository.get_by_id(new_id)

    @staticmethod
    def delete(correo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"DELETE FROM correos WHERE id = {ph};", (correo_id,))
        conn.commit()
        conn.close()
        return True
