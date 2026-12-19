"""API de trabalhos: /api/trabalhos"""
from flask import Blueprint, jsonify, request

from conexao.conexao import get_conexao
from rotas.validacao import ErroValidacao, checar_nota, erro, materia_existe, pontos_json, validar_item

bp = Blueprint("trabalhos", __name__, url_prefix="/api/trabalhos")

# Pendentes primeiro, do prazo mais próximo (atrasados no topo); depois os entregues, do mais recente.
SQL_LISTA = """
SELECT t.id, t.materia_id, m.nome AS materia_nome, m.cor AS materia_cor, m.icone AS materia_icone, t.titulo, t.entrega, t.concluido, t.valor, t.nota
FROM trabalhos t JOIN materias m ON m.id = t.materia_id
{where}
ORDER BY t.concluido,
         CASE WHEN t.concluido THEN NULL ELSE t.entrega END,
         t.entrega DESC,
         t.id
"""


def formatar(linha):
    return {
        "id": linha["id"],
        "materiaId": linha["materia_id"],
        "materia": {"nome": linha["materia_nome"], "cor": linha["materia_cor"],
                    "icone": linha["materia_icone"]},
        "titulo": linha["titulo"],
        "entrega": linha["entrega"].isoformat(),
        "concluido": bool(linha["concluido"]),
        "valor": pontos_json(linha["valor"]),
        "nota": pontos_json(linha["nota"]),
    }


def buscar(cur, where="", params=()):
    cur.execute(SQL_LISTA.format(where=where), params)
    return [formatar(linha) for linha in cur.fetchall()]


def buscar_um(cur, tid):
    lista = buscar(cur, "WHERE t.id = %s", (tid,))
    return lista[0] if lista else None


@bp.errorhandler(ErroValidacao)
def _validacao(e):
    return erro(str(e), 400)


@bp.get("")
def listar():
    with get_conexao() as con, con.cursor() as cur:
        return jsonify(buscar(cur))


@bp.post("")
def criar():
    dados = validar_item(request.get_json(silent=True), "entrega")
    with get_conexao() as con, con.cursor() as cur:
        if not materia_existe(cur, dados["materia_id"]):
            raise ErroValidacao("Matéria não encontrada.")
        cur.execute(
            "INSERT INTO trabalhos (materia_id, titulo, entrega, valor) VALUES (%s, %s, %s, %s) RETURNING id",
            (dados["materia_id"], dados["titulo"], dados["entrega"], dados["valor"]),
        )
        return jsonify(buscar_um(cur, cur.fetchone()["id"])), 201


@bp.patch("/<int:tid>")
def editar(tid):
    dados = validar_item(request.get_json(silent=True), "entrega", parcial=True)
    with get_conexao() as con, con.cursor() as cur:
        atual = buscar_um(cur, tid)
        if atual is None:
            return erro("Trabalho não encontrado.", 404)
        checar_nota(atual, dados)
        if "materia_id" in dados and not materia_existe(cur, dados["materia_id"]):
            raise ErroValidacao("Matéria não encontrada.")
        if dados:
            colunas = ", ".join(f"{c} = %s" for c in dados)  # nomes vêm de validar_item(), não do usuário
            cur.execute(f"UPDATE trabalhos SET {colunas} WHERE id = %s", (*dados.values(), tid))
        return jsonify(buscar_um(cur, tid))


@bp.delete("/<int:tid>")
def excluir(tid):
    with get_conexao() as con, con.cursor() as cur:
        cur.execute("DELETE FROM trabalhos WHERE id = %s", (tid,))
        if cur.rowcount == 0:
            return erro("Trabalho não encontrado.", 404)
        return "", 204
