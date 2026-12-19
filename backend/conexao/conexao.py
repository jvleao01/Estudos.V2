"""Conexão com o PostgreSQL (Neon).

O endereço vem da variável de ambiente DATABASE_URL: no Render, configurada no painel;
no computador, lida do arquivo .env na raiz do projeto (modelo em .env.example).
"""
import logging
import os
import re
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row

load_dotenv(Path(__file__).resolve().parents[2] / ".env")  # não troca variáveis que já existem

# "Hoje" no fuso do usuário: o servidor roda em UTC, e lá o dia vira às 21h de Brasília.
SQL_HOJE = "(now() AT TIME ZONE 'America/Sao_Paulo')::date"


RE_URL = re.compile(r"postgres(?:ql)?://[^\s'\"]+")
log = logging.getLogger(__name__)


class BancoIndisponivel(Exception):
    """Sem conexão com o banco. A mensagem vai para a tela: nunca pode ter o endereço nem a senha."""


def limpar_url(valor):
    """Endereço sem o que costuma vir junto ao colar (aspas, espaços, "psql", "DATABASE_URL="); None se não houver."""
    achado = RE_URL.search(valor)
    return achado.group(0) if achado else None


def _falha(mensagem, motivo):
    log.error("Banco: %s Motivo: %s", mensagem, motivo)  # aparece nos Logs do Render
    return BancoIndisponivel(mensagem)


def get_conexao():
    valor = os.environ.get("DATABASE_URL", "")
    if not valor.strip():
        raise _falha("O endereço do banco (DATABASE_URL) não foi configurado no servidor.", "variável vazia")
    url = limpar_url(valor)
    if not url:
        raise _falha("O endereço do banco (DATABASE_URL) está mal escrito.", "não começa com postgresql://")
    try:
        # connect_timeout folgado: o Neon dorme sem uso e leva um instante para acordar.
        # prepare_threshold=None: o endereço "pooler" do Neon não combina com comandos preparados.
        return psycopg.connect(url, autocommit=True, row_factory=dict_row, connect_timeout=15, prepare_threshold=None)
    except psycopg.ProgrammingError as e:  # o texto deste erro pode repetir o endereço: não vai para o log
        raise _falha("O endereço do banco (DATABASE_URL) está mal escrito.", type(e).__name__) from None
    except psycopg.OperationalError as e:
        if "password authentication failed" in str(e):
            raise _falha("O banco recusou o usuário ou a senha do DATABASE_URL.", e) from e
        raise _falha("Banco de dados indisponível. Tente de novo em alguns segundos.", e) from e
