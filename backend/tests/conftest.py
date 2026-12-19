import os
import sys
from pathlib import Path

import pytest

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

import psycopg  # noqa: E402
from psycopg.conninfo import make_conninfo  # noqa: E402

# Servidor PostgreSQL para os testes. O banco estudos_test é criado e apagado nele; o DATABASE_URL real não é usado.
SERVIDOR_TESTE = os.environ.get("TESTE_DATABASE_URL", "postgresql://postgres:postgres@127.0.0.1:5432/postgres")
os.environ["DATABASE_URL"] = make_conninfo(SERVIDOR_TESTE, dbname="estudos_test")

TABELAS = ["aulas_desmarcadas", "aulas_semana", "semestres", "sessoes_estudo", "trabalhos", "provas", "materias"]


@pytest.fixture(scope="session")
def banco_teste():
    try:
        servidor = psycopg.connect(SERVIDOR_TESTE, autocommit=True, connect_timeout=5)
    except psycopg.OperationalError as e:
        pytest.skip(f"PostgreSQL indisponível para os testes (veja TESTE_DATABASE_URL no README): {e}")
    servidor.execute("DROP DATABASE IF EXISTS estudos_test WITH (FORCE)")
    servidor.execute("CREATE DATABASE estudos_test")
    con = psycopg.connect(os.environ["DATABASE_URL"], autocommit=True)
    con.execute((BACKEND / "sql" / "bd.sql").read_text(encoding="utf-8"))
    yield con
    con.close()
    servidor.execute("DROP DATABASE IF EXISTS estudos_test WITH (FORCE)")
    servidor.close()


@pytest.fixture
def db(banco_teste):
    """Conexão no banco de teste, com tabelas limpas a cada teste."""
    with banco_teste.cursor() as cur:
        for t in TABELAS:  # filhas antes de materias
            cur.execute(f"DELETE FROM {t}")
    return banco_teste


@pytest.fixture
def client(db):
    from app import create_app

    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()
