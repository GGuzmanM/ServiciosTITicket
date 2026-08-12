# ============================================================
# CAPA DE DATOS: REPOSITORIO DE ACTIVOS (POSTGRESQL & SQLITE)
# ============================================================

from src.config.db import get_db_connection

class ActivoRepository:
    
    @staticmethod
    def get_all():
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM activos ORDER BY id ASC;")
        activos = cursor.fetchall()
        conn.close()
        return activos

    @staticmethod
    def get_by_id(activo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM activos WHERE id = {ph};", (activo_id,))
        activo = cursor.fetchone()
        conn.close()
        return activo

    @staticmethod
    def get_by_codigo(codigo):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM activos WHERE codigo = {ph};", (codigo,))
        activo = cursor.fetchone()
        conn.close()
        return activo

    @staticmethod
    def create(codigo, tipo, marca, modelo, serie, estado, obs, pwd):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        p = f"{ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}"

        if engine == "postgres":
            cursor.execute(
                f"""INSERT INTO activos (codigo, tipo, marca, modelo, serie, estado, obs, pwd, asignado, area, combo_id)
                   VALUES ({p}, '', '', NULL) RETURNING id;""",
                (codigo, tipo, marca, modelo, serie, estado, obs, pwd)
            )
            new_id = cursor.fetchone()["id"]
            conn.commit()
        else:
            cursor.execute(
                f"""INSERT INTO activos (codigo, tipo, marca, modelo, serie, estado, obs, pwd, asignado, area, combo_id)
                   VALUES ({p}, '', '', NULL);""",
                (codigo, tipo, marca, modelo, serie, estado, obs, pwd)
            )
            conn.commit()
            new_id = cursor.lastrowid

        conn.close()
        return ActivoRepository.get_by_id(new_id)

    @staticmethod
    def update(activo_id, tipo, marca, modelo, serie, estado, obs, pwd=None):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"

        if pwd is not None and pwd.strip() != "":
            cursor.execute(
                f"""UPDATE activos 
                   SET tipo = {ph}, marca = {ph}, modelo = {ph}, serie = {ph}, estado = {ph}, obs = {ph}, pwd = {ph}
                   WHERE id = {ph};""",
                (tipo, marca, modelo, serie, estado, obs, pwd, activo_id)
            )
        else:
            cursor.execute(
                f"""UPDATE activos 
                   SET tipo = {ph}, marca = {ph}, modelo = {ph}, serie = {ph}, estado = {ph}, obs = {ph}
                   WHERE id = {ph};""",
                (tipo, marca, modelo, serie, estado, obs, activo_id)
            )
        conn.commit()
        conn.close()
        return ActivoRepository.get_by_id(activo_id)

    @staticmethod
    def update_asignacion(activo_id, estado, asignado="", area="", combo_id=None):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(
            f"""UPDATE activos 
               SET estado = {ph}, asignado = {ph}, area = {ph}, combo_id = {ph}
               WHERE id = {ph};""",
            (estado, asignado, area, combo_id, activo_id)
        )
        conn.commit()
        conn.close()
        return ActivoRepository.get_by_id(activo_id)

    @staticmethod
    def delete(activo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"DELETE FROM activos WHERE id = {ph};", (activo_id,))
        conn.commit()
        conn.close()
        return True

    # HISTORIAL
    @staticmethod
    def get_historial(activo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM historial_activos WHERE activo_id = {ph} ORDER BY id DESC;", (activo_id,))
        hist = cursor.fetchall()
        conn.close()
        return hist

    @staticmethod
    def add_historial(activo_id, evento, combo_id, detalle, fecha_inicio, fecha_fin, estado):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        p = f"{ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}"

        if engine == "postgres":
            cursor.execute(
                f"""INSERT INTO historial_activos (activo_id, evento, combo_id, detalle, fecha_inicio, fecha_fin, estado)
                   VALUES ({p}) RETURNING id;""",
                (activo_id, evento, combo_id, detalle, fecha_inicio, fecha_fin, estado)
            )
            new_id = cursor.fetchone()["id"]
            conn.commit()
        else:
            cursor.execute(
                f"""INSERT INTO historial_activos (activo_id, evento, combo_id, detalle, fecha_inicio, fecha_fin, estado)
                   VALUES ({p});""",
                (activo_id, evento, combo_id, detalle, fecha_inicio, fecha_fin, estado)
            )
            conn.commit()
            new_id = cursor.lastrowid

        conn.close()
        return new_id

    @staticmethod
    def cerrar_historial_abierto(activo_id, fecha_fin):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(
            f"UPDATE historial_activos SET fecha_fin = {ph} WHERE activo_id = {ph} AND fecha_fin IS NULL;",
            (fecha_fin, activo_id)
        )
        conn.commit()
        conn.close()
