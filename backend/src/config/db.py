# ============================================================
# CONFIGURACIÓN DE CONEXIÓN A BASE DE DATOS (.ENV & MIGRACIONES)
# Soporte para PostgreSQL y fallback SQLite
# ============================================================

import os
import sys
try:
    from dotenv import load_dotenv
    BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    load_dotenv(os.path.join(BASE_DIR, ".env"))
except ImportError:
    BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    env_path = os.path.join(BASE_DIR, ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())

DB_TYPE = os.getenv("DB_TYPE", "postgres").lower()

def dict_factory(cursor, row):
    fields = [column[0] for column in cursor.description]
    return {key: value for key, value in zip(fields, row)}

def get_db_connection():
    db_type = os.getenv("DB_TYPE", "postgres").lower()
    if db_type == "postgres":
        host = os.getenv("DB_HOST", "localhost")
        port = int(os.getenv("DB_PORT", 5433))
        user = os.getenv("DB_USER", "postgres")
        password = os.getenv("DB_PASSWORD", "123456")
        dbname = os.getenv("DB_NAME", "servicioTI")

        try:
            import psycopg2
            from psycopg2.extras import RealDictCursor
            conn = psycopg2.connect(host=host, port=port, user=user, password=password, dbname=dbname, cursor_factory=RealDictCursor)
            conn.autocommit = True
            return conn, "postgres"
        except ImportError:
            try:
                import psycopg
                from psycopg.rows import dict_row
                conn = psycopg.connect(host=host, port=port, user=user, password=password, dbname=dbname, row_factory=dict_row, autocommit=True)
                return conn, "postgres"
            except Exception as e:
                print(f"[BD WARNING] No se pudo conectar a PostgreSQL vía psycopg v3 ({e}). Usando contingencia SQLite.")
        except Exception as e:
            print(f"[BD WARNING] No se pudo conectar a PostgreSQL ({e}). Usando contingencia SQLite.")

    # Contingencia SQLite
    import sqlite3
    db_dir = os.path.join(BASE_DIR, "database")
    os.makedirs(db_dir, exist_ok=True)
    db_path = os.path.join(db_dir, "assetti.db")
    conn = sqlite3.connect(db_path)
    conn.row_factory = dict_factory
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn, "sqlite"

def init_db():
    db_dir = os.path.join(BASE_DIR, "database")
    migrate_path = os.path.join(db_dir, "migrate.py")
    if os.path.exists(migrate_path):
        import importlib.util
        spec = importlib.util.spec_from_file_location("migrate", migrate_path)
        migrate_mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(migrate_mod)
        migrate_mod.run_migrations()
