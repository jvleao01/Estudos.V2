"""Conexão com o PostgreSQL (Neon).

O endereço vem da variável de ambiente DATABASE_URL: no Render, configurada no painel;
no computador, lida do arquivo .env na raiz do projeto (modelo em .env.example).
"""
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row

load_dotenv(Path(__file__).resolve().parents[2] / ".env")  # não troca variáveis que já existem

# "Hoje" no fuso do usuário: o servidor roda em UTC, e lá o dia vira às 21h de Brasília.
SQL_HOJE = "(now() AT TIME ZONE 'America/Sao_Paulo')::date"


class BancoIndisponivel(Exception):
    """O servidor de banco não respondeu ou não foi configurado."""


def get_conexao():
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise BancoIndisponivel("DATABASE_URL não configurada")
    try:
        # connect_timeout folgado: o Neon dorme sem uso e leva um instante para acordar.
        # prepare_threshold=None: o endereço "pooler" do Neon não combina com comandos preparados.
        return psycopg.connect(url, autocommit=True, row_factory=dict_row, connect_timeout=15, prepare_threshold=None)
    except (psycopg.OperationalError, psycopg.ProgrammingError) as e:  # ProgrammingError: endereço mal escrito
        raise BancoIndisponivel(str(e)) from e
