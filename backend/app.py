"""Servidor do app de estudos: entrega o frontend e a API em localhost:5000.

Rodar:  .venv\\Scripts\\python backend\\app.py
"""
from pathlib import Path

import psycopg
from flask import Flask, jsonify, send_from_directory

from conexao.conexao import BancoIndisponivel, get_conexao

RAIZ = Path(__file__).resolve().parents[1]
FRONTEND = RAIZ / "frontend"


def create_app():
    app = Flask(__name__, static_folder=None)
    app.json.ensure_ascii = False
    app.json.sort_keys = False

    from rotas.calendario import bp as calendario_bp
    from rotas.materias import bp as materias_bp
    from rotas.notas import bp as notas_bp
    from rotas.provas import bp as provas_bp
    from rotas.sessoes import bp as sessoes_bp
    from rotas.dashboard import bp as dashboard_bp
    from rotas.trabalhos import bp as trabalhos_bp

    app.register_blueprint(materias_bp)
    app.register_blueprint(trabalhos_bp)
    app.register_blueprint(provas_bp)
    app.register_blueprint(sessoes_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(notas_bp)
    app.register_blueprint(calendario_bp)

    @app.errorhandler(BancoIndisponivel)
    def banco_indisponivel(_e):
        return jsonify(erro="Banco de dados indisponível. Tente de novo em alguns segundos."), 503

    @app.errorhandler(psycopg.DataError)
    def dado_invalido(_e):  # ex.: caractere nulo num texto, que o PostgreSQL não aceita
        return jsonify(erro="Dados inválidos."), 400

    @app.get("/api/saude")
    def saude():
        get_conexao().close()
        return jsonify(ok=True)

    # O Dashboard fica na raiz do repositório; o resto do site, em frontend/.
    # Só index.html é servido da raiz: o restante do repositório (backend, .env) nunca é exposto.
    @app.get("/")
    @app.get("/index.html")
    def index():
        return send_from_directory(RAIZ, "index.html")

    @app.get("/frontend/<path:caminho>")
    def estatico_frontend(caminho):
        return send_from_directory(FRONTEND, caminho)

    @app.get("/<path:caminho>")
    def estatico(caminho):
        return send_from_directory(FRONTEND, caminho)

    return app


if __name__ == "__main__":
    create_app().run(host="0.0.0.0", port=5000, debug=True)
