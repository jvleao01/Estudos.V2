"""Endereço do banco: aceita deslizes comuns ao colar e explica o que deu errado. Não precisa de banco."""
import psycopg
import pytest

from app import create_app
from conexao import conexao

URL = "postgresql://ana:s3nh4@ep-x-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"


@pytest.mark.parametrize("colado", [
    URL, f" {URL}\n", f'"{URL}"', f"'{URL}'", f"DATABASE_URL={URL}", f"psql '{URL}'",
])
def test_aceita_o_endereco_colado_com_sobras(colado):
    assert conexao.limpar_url(colado) == URL


def resposta(monkeypatch, url=None, falha=None):
    if url is None:
        monkeypatch.delenv("DATABASE_URL", raising=False)
    else:
        monkeypatch.setenv("DATABASE_URL", url)
    if falha:
        def conectar(*_a, **_k):
            raise falha
        monkeypatch.setattr(psycopg, "connect", conectar)
    r = create_app().test_client().get("/api/saude")
    assert r.status_code == 503
    return r.get_json()["erro"]


def test_explica_cada_problema_sem_mostrar_a_senha(monkeypatch, caplog):
    assert "não foi configurado" in resposta(monkeypatch)
    assert "não foi configurado" in resposta(monkeypatch, "  ")
    assert "mal escrito" in resposta(monkeypatch, "ana:s3nh4@neon")
    recusada = psycopg.OperationalError("password authentication failed for user 'ana'")
    assert "recusou" in resposta(monkeypatch, URL, recusada)
    assert "indisponível" in resposta(monkeypatch, URL, psycopg.OperationalError("timeout expired"))
    assert "mal escrito" in resposta(monkeypatch, URL, psycopg.ProgrammingError("invalid: s3nh4"))
    assert "timeout expired" in caplog.text  # o motivo aparece nos Logs do Render
    assert "s3nh4" not in caplog.text
