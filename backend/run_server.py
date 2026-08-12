# ============================================================
# ASSET TI — SERVIDOR BACKEND PRINCIPAL
# Punto de entrada para la API REST HTTP
# ============================================================

import os
import sys

# Agregar backend y src al PATH de Python
backend_dir = os.path.abspath(os.path.dirname(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from flask import Flask, send_from_directory
try:
    from flask_cors import CORS
except ImportError:
    CORS = None

from src.config.db import init_db
from src.routes.auth_routes import auth_bp
from src.routes.usuario_routes import usuario_bp
from src.routes.activo_routes import activo_bp
from src.routes.combo_routes import combo_bp
from src.routes.asignacion_routes import asignacion_bp
from src.routes.correo_routes import correo_bp
from src.routes.reporte_routes import reporte_bp

def create_app():
    # Iniciar e ingresar datos iniciales si no existen
    init_db()

    app = Flask(__name__, static_folder="../frontend", static_url_path="")
    if CORS:
        CORS(app)  # Habilitar CORS para peticiones desde el Frontend

    # Registrar los módulos de la Capa de Vista / API
    app.register_blueprint(auth_bp)
    app.register_blueprint(usuario_bp)
    app.register_blueprint(activo_bp)
    app.register_blueprint(combo_bp)
    app.register_blueprint(asignacion_bp)
    app.register_blueprint(correo_bp)
    app.register_blueprint(reporte_bp)

    @app.route("/")
    def serve_frontend():
        return send_from_directory("../frontend", "index_modular.html")

    return app

if __name__ == "__main__":
    app = create_app()
    print("[SERVER] Servidor Backend AssetTI iniciado en: http://127.0.0.1:5000")
    print("[SERVER] Frontend SPA sirviendo en: http://127.0.0.1:5000/")
    app.run(host="0.0.0.0", port=5000, debug=True)
