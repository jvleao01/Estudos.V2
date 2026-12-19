"""Cria as tabelas no Neon e copia os dados do MariaDB do XAMPP. Só lê do XAMPP, nunca altera.

Rodar uma vez, com o XAMPP ligado e o DATABASE_URL do Neon no .env:
  .venv\\Scripts\\python -m pip install -r backend\\requirements-dev.txt
  .venv\\Scripts\\python backend\\sql\\migrar_do_xampp.py

Para se o banco de destino já tiver dados. Tudo entra numa transação só: se algo falhar, nada é gravado.
"""
import os
import sys
from pathlib import Path

import psycopg
import pymysql

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from conexao.conexao import BancoIndisponivel, get_conexao  # noqa: E402

# Ordem: a matéria antes de quem aponta para ela.
TABELAS = {
    "materias": ["id", "nome", "semestre", "cor", "icone", "status", "nota_minima", "nota_total", "criado_em"],
    "sessoes_estudo": ["id", "materia_id", "inicio", "minutos"],
    "trabalhos": ["id", "materia_id", "titulo", "entrega", "concluido", "valor", "nota"],
    "provas": ["id", "materia_id", "titulo", "data", "concluido", "valor", "nota", "simulado"],
    "semestres": ["semestre", "inicio", "fim"],
    "aulas_semana": ["materia_id", "dia_semana"],
    "aulas_desmarcadas": ["materia_id", "data"],
}
BOOLEANOS = {"concluido", "simulado"}  # no MariaDB são 0 e 1


def ler_origem():
    con = pymysql.connect(
        host=os.environ.get("DB_HOST", "127.0.0.1"), port=int(os.environ.get("DB_PORT", "8000")),
        user=os.environ.get("DB_USER", "root"), password=os.environ.get("DB_PASSWORD", ""),
        database=os.environ.get("DB_NAME", "estudos"), charset="utf8mb4", connect_timeout=5)
    dados = {}
    with con, con.cursor() as cur:
        cur.execute("START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY")
        for tabela, colunas in TABELAS.items():
            cur.execute(f"SELECT {', '.join(colunas)} FROM {tabela}")
            dados[tabela] = [
                tuple(bool(v) if c in BOOLEANOS else v for c, v in zip(colunas, linha)) for linha in cur.fetchall()]
    return dados


def gravar_destino(con, dados):
    with con.transaction(), con.cursor() as cur:
        cur.execute("SET LOCAL TIME ZONE 'America/Sao_Paulo'")  # criado_em do XAMPP está em hora local
        cur.execute((BACKEND / "sql" / "bd.sql").read_text(encoding="utf-8"))
        for tabela in TABELAS:
            cur.execute(f"SELECT EXISTS (SELECT 1 FROM {tabela}) AS tem")
            if cur.fetchone()["tem"]:
                raise SystemExit(f"Parei: a tabela {tabela} no destino já tem dados. Nada foi alterado.")
        for tabela, colunas in TABELAS.items():
            if dados[tabela]:
                cur.executemany(
                    f"INSERT INTO {tabela} ({', '.join(colunas)}) VALUES ({', '.join(['%s'] * len(colunas))})",
                    dados[tabela])
            if "id" in colunas:  # o próximo cadastro continua depois do maior id copiado
                cur.execute(f"SELECT setval(pg_get_serial_sequence('{tabela}', 'id'), "
                            f"COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM {tabela}")
            cur.execute(f"SELECT COUNT(*) AS n FROM {tabela}")
            n = cur.fetchone()["n"]
            if n != len(dados[tabela]):
                raise RuntimeError(f"{tabela}: {len(dados[tabela])} na origem e {n} no destino")
            print(f"  {tabela}: {n}")


def main():
    try:
        dados = ler_origem()
    except pymysql.err.OperationalError as e:
        raise SystemExit(f"Não consegui ler o banco do XAMPP. Ele está ligado? ({e})")
    try:
        con = get_conexao()
    except BancoIndisponivel as e:
        raise SystemExit(f"Não consegui conectar ao destino. Confira o DATABASE_URL no .env. ({e})")
    print("Copiando:")
    try:
        with con:
            gravar_destino(con, dados)
    except psycopg.Error as e:
        raise SystemExit(f"Falhou e nada foi gravado: {e}")
    print("Pronto. O banco do XAMPP não foi alterado.")


if __name__ == "__main__":
    main()
