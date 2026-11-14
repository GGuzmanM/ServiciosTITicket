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

from flask import Flask, send_from_directory, jsonify, request
from werkzeug.exceptions import HTTPException
try:
    from flask_cors import CORS
except ImportError:
    CORS = None

from src.config.db import init_db
from src.utils.auth import proteger_api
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

    # Toda la API (salvo /api/auth/login) exige un JWT válido
    app.before_request(proteger_api)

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

    # Manejo centralizado de errores: los controladores quedan delgados
    # y toda respuesta de error de la API tiene la forma {"message": ...}
    @app.errorhandler(ValueError)
    def handle_value_error(e):
        status = getattr(e, "status", 400)
        return jsonify({"message": str(e)}), status

    @app.errorhandler(HTTPException)
    def handle_http_error(e):
        if request.path.startswith("/api/"):
            return jsonify({"message": e.description}), e.code
        return e

    @app.errorhandler(Exception)
    def handle_unexpected(e):
        msg = str(e).lower()
        # Violaciones de UNIQUE (PostgreSQL / SQLite) -> 409 Conflict
        if "unique" in msg or "duplicate key" in msg:
            return jsonify({"message": "Ya existe un registro con ese valor único (código, correo o número)."}), 409
        app.logger.exception("Error no controlado")
        return jsonify({"message": "Error interno del servidor."}), 500

    return app

if __name__ == "__main__":
    app = create_app()
    print("[SERVER] Servidor Backend AssetTI iniciado en: http://127.0.0.1:5000")
    print("[SERVER] Frontend SPA sirviendo en: http://127.0.0.1:5000/")
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    app.run(host="0.0.0.0", port=5000, debug=debug)
