# ============================================================
# SISTEMA DE MIGRACIONES AUTOMÁTICAS — ASSET TI
# Lee archivos SQL de database/migrations/ y los aplica en orden
# ============================================================

import os
import sys
try:
    from dotenv import load_dotenv
    BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    load_dotenv(os.path.join(BASE_DIR, ".env"))
except ImportError:
    BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    env_path = os.path.join(BASE_DIR, ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())

MIGRATIONS_DIR = os.path.join(os.path.dirname(__file__), "migrations")

def get_db_connection():
    db_type = os.getenv("DB_TYPE", "postgres").lower()
    
    if db_type == "postgres":
        host = os.getenv("DB_HOST", "localhost")
        port = int(os.getenv("DB_PORT", 5433))
        user = os.getenv("DB_USER", "postgres")
        password = os.getenv("DB_PASSWORD", "123456")
        dbname = os.getenv("DB_NAME", "servicioTI")

        # Intentar psycopg2 (v2) o psycopg (v3)
        psycopg_mod = None
        row_factory = None
        try:
            import psycopg2
            from psycopg2.extras import RealDictCursor
            psycopg_mod = psycopg2
            row_factory = RealDictCursor
        except ImportError:
            try:
                import psycopg
                from psycopg.rows import dict_row
                psycopg_mod = psycopg
                row_factory = dict_row
            except ImportError:
                psycopg_mod = None

        if psycopg_mod:
            try:
                # Conectar a postgres para verificar/crear la base de datos servicioTI si no existe
                try:
                    if hasattr(psycopg_mod, 'extras'):
                        conn_init = psycopg_mod.connect(host=host, port=port, user=user, password=password, dbname="postgres")
                    else:
                        conn_init = psycopg_mod.connect(host=host, port=port, user=user, password=password, dbname="postgres", autocommit=True)
                    if hasattr(conn_init, 'autocommit'):
                        conn_init.autocommit = True
                    cur = conn_init.cursor()
                    cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s", (dbname,))
                    exists = cur.fetchone()
                    if not exists:
                        print(f"[MIGRATOR] Creando base de datos PostgreSQL '{dbname}'...")
                        cur.execute(f'CREATE DATABASE "{dbname}"')
                    cur.close()
                    conn_init.close()
                except Exception as e_init:
                    print(f"[MIGRATOR WARNING] No se pudo verificar la creación inicial en postgres db: {e_init}")

                if hasattr(psycopg_mod, 'extras'):
                    conn = psycopg_mod.connect(host=host, port=port, user=user, password=password, dbname=dbname, cursor_factory=row_factory)
                else:
                    conn = psycopg_mod.connect(host=host, port=port, user=user, password=password, dbname=dbname, row_factory=row_factory, autocommit=True)
                if hasattr(conn, 'autocommit'):
                    conn.autocommit = True
                print(f"[MIGRATOR] Conectado a PostgreSQL DB: '{dbname}' en {host}:{port}")
                return conn, "postgres"
            except Exception as e:
                print(f"[MIGRATOR WARNING] No se pudo conectar a PostgreSQL ({e}). Conmutando a modo contingencia SQLite...")
        else:
            print("[MIGRATOR WARNING] No se encontró módulo de PostgreSQL (psycopg2/psycopg). Conmutando a modo contingencia SQLite...")

    # Fallback SQLite
    import sqlite3
    db_path = os.path.join(BASE_DIR, "database", "assetti.db")
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA foreign_keys = ON;")
    print(f"[MIGRATOR] Conectado a SQLite fallback DB: {db_path}")
    return conn, "sqlite"

def run_migrations():
    conn, engine = get_db_connection()
    cursor = conn.cursor()

    # 1. Crear tabla de control de migraciones si no existe
    if engine == "postgres":
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id SERIAL PRIMARY KEY,
                version VARCHAR(255) UNIQUE NOT NULL,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)
    else:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                version TEXT UNIQUE NOT NULL,
                applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        """)

    # 2. Leer migraciones aplicadas
    if engine == "postgres":
        cursor.execute("SELECT version FROM schema_migrations;")
        applied = {row["version"] for row in cursor.fetchall()}
    else:
        cursor.execute("SELECT version FROM schema_migrations;")
        rows = cursor.fetchall()
        applied = {row[0] if isinstance(row, tuple) else row["version"] for row in rows}

    # 3. Obtener archivos de migración
    files = sorted([f for f in os.listdir(MIGRATIONS_DIR) if f.endswith(".sql")])

    for file_name in files:
        if file_name in applied:
            print(f"[MIGRATOR] Migración ya aplicada: {file_name}")
            continue

        file_path = os.path.join(MIGRATIONS_DIR, file_name)
        print(f"[MIGRATOR] Ejecutando migración: {file_name}...")
        
        with open(file_path, "r", encoding="utf-8") as f:
            sql_script = f.read()

        try:
            if engine == "postgres":
                cursor.execute(sql_script)
                cursor.execute("INSERT INTO schema_migrations (version) VALUES (%s)", (file_name,))
            else:
                # Omitir migraciones exclusivas de PostgreSQL (como secuencias DO $$)
                if "DO $$" in sql_script:
                    print(f"[MIGRATOR] Omitiendo migración exclusiva de PostgreSQL en SQLite: {file_name}")
                    cursor.execute("INSERT INTO schema_migrations (version) VALUES (?)", (file_name,))
                    conn.commit()
                    continue

                # Adaptación sintaxis para SQLite
                sql_sqlite = sql_script.replace("SERIAL PRIMARY KEY", "INTEGER PRIMARY KEY AUTOINCREMENT")
                sql_sqlite = sql_sqlite.replace("VARCHAR(100)", "TEXT").replace("VARCHAR(150)", "TEXT").replace("VARCHAR(255)", "TEXT").replace("VARCHAR(50)", "TEXT").replace("VARCHAR(20)", "TEXT")
                sql_sqlite = sql_sqlite.replace("TIMESTAMP", "DATETIME")
                sql_sqlite = sql_sqlite.replace("ON CONFLICT (id) DO NOTHING", "ON CONFLICT DO NOTHING")
                sql_sqlite = sql_sqlite.replace("ADD COLUMN IF NOT EXISTS", "ADD COLUMN")
                try:
                    cursor.executescript(sql_sqlite)
                except Exception as e_sql:
                    if "duplicate column name" in str(e_sql).lower():
                        pass
                    else:
                        raise e_sql
                cursor.execute("INSERT INTO schema_migrations (version) VALUES (?)", (file_name,))
                conn.commit()

            print(f"[MIGRATOR] [OK] Migración {file_name} aplicada con éxito.")
        except Exception as err:
            print(f"[MIGRATOR ERROR] Error aplicando {file_name}: {err}")
            break

    conn.close()

if __name__ == "__main__":
    run_migrations()
