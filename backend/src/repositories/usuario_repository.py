# ============================================================
# CAPA DE DATOS: REPOSITORIO DE USUARIOS (POSTGRESQL & SQLITE)
# ============================================================

from src.config.db import get_db_connection

class UsuarioRepository:
    
    @staticmethod
    def get_all():
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM usuarios ORDER BY id ASC;")
        usuarios = cursor.fetchall()
        conn.close()
        return usuarios

    @staticmethod
    def get_by_id(usuario_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        placeholder = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM usuarios WHERE id = {placeholder};", (usuario_id,))
        usuario = cursor.fetchone()
        conn.close()
        return usuario

    @staticmethod
    def get_by_correo(correo):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        placeholder = "%s" if engine == "postgres" else "?"
        cursor.execute(f"SELECT * FROM usuarios WHERE correo = {placeholder};", (correo,))
        usuario = cursor.fetchone()
        conn.close()
        return usuario

    @staticmethod
    def create(nombre, apellido, correo, pwd, rol, area, dni=""):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        placeholder = "%s" if engine == "postgres" else "?"
        p = f"{placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}"
        
        if engine == "postgres":
            cursor.execute(
                f"""INSERT INTO usuarios (nombre, apellido, correo, pwd, rol, area, dni)
                   VALUES ({p}) RETURNING id;""",
                (nombre, apellido, correo, pwd, rol, area, dni)
            )
            new_id = cursor.fetchone()["id"]
            conn.commit()
        else:
            cursor.execute(
                f"""INSERT INTO usuarios (nombre, apellido, correo, pwd, rol, area, dni)
                   VALUES ({p});""",
                (nombre, apellido, correo, pwd, rol, area, dni)
            )
            conn.commit()
            new_id = cursor.lastrowid

        conn.close()
        return UsuarioRepository.get_by_id(new_id)

    @staticmethod
    def update(usuario_id, nombre, apellido, correo, rol, area="", dni="", pwd=None):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"

        if pwd and pwd.strip():
            cursor.execute(
                f"""UPDATE usuarios 
                   SET nombre = {ph}, apellido = {ph}, correo = {ph}, rol = {ph}, area = {ph}, dni = {ph}, pwd = {ph}
                   WHERE id = {ph};""",
                (nombre, apellido, correo, rol, area, dni, pwd, usuario_id)
            )
        else:
            cursor.execute(
                f"""UPDATE usuarios 
                   SET nombre = {ph}, apellido = {ph}, correo = {ph}, rol = {ph}, area = {ph}, dni = {ph}
                   WHERE id = {ph};""",
                (nombre, apellido, correo, rol, area, dni, usuario_id)
            )
        conn.commit()
        conn.close()
        return UsuarioRepository.get_by_id(usuario_id)

    @staticmethod
    def delete(usuario_id):
        conn, engine = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if engine == "postgres" else "?"
        cursor.execute(f"DELETE FROM usuarios WHERE id = {ph};", (usuario_id,))
        conn.commit()
        conn.close()
        return True
