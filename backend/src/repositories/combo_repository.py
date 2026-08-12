# ============================================================
# CAPA DE DATOS: REPOSITORIO DE COMBOS (POSTGRESQL & SQLITE)
# ============================================================

from src.config.db import get_db_connection

class ComboRepository:
    
    @staticmethod
    def get_all():
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM combos ORDER BY id ASC;")
        combos = cursor.fetchall()
        
        ph = "%s" if engine == "postgres" else "?"
        for combo in combos:
            cursor.execute(f"SELECT * FROM combo_componentes WHERE combo_id = {ph};", (combo["id"],))
            combo["componentes"] = cursor.fetchall()

        conn.close()
        return combos

    @staticmethod
    def get_by_id(combo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM combos WHERE id = {ph};", (combo_id,))
        combo = cursor.fetchone()
        
        if combo:
            cursor.execute(f"SELECT * FROM combo_componentes WHERE combo_id = {ph};", (combo_id,))
            combo["componentes"] = cursor.fetchall()

        conn.close()
        return combo

    @staticmethod
    def create(combo_id, tipo, usuario, area, obs, fecha, componentes):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        p = f"{ph}, {ph}, {ph}, {ph}, {ph}, {ph}"
        cursor.execute(f"INSERT INTO combos (id, tipo, usuario, area, obs, fecha) VALUES ({p});", (combo_id, tipo, usuario, area, obs, fecha))

        p_comp = f"{ph}, {ph}, {ph}, {ph}"
        for comp in componentes:
            cursor.execute(
                f"INSERT INTO combo_componentes (combo_id, tipo, activo_id, requerido) VALUES ({p_comp});",
                (combo_id, comp["tipo"], comp.get("activoId"), 1 if comp.get("requerido", True) else 0)
            )

        conn.commit()
        conn.close()
        return ComboRepository.get_by_id(combo_id)

    @staticmethod
    def update_componente(combo_id, tipo, nuevo_activo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(
            f"UPDATE combo_componentes SET activo_id = {ph} WHERE combo_id = {ph} AND tipo = {ph};",
            (nuevo_activo_id, combo_id, tipo)
        )
        conn.commit()
        conn.close()
        return True

    @staticmethod
    def delete(combo_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"DELETE FROM combos WHERE id = {ph};", (combo_id,))
        conn.commit()
        conn.close()
        return True
