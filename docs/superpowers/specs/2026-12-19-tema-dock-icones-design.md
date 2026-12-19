# Tema azul-escuro, Dock e ícones de matéria (design curto)

## Intenção
Deixar o app mais chamativo: visual bem mais escuro com tons de azul, um Dock (inspirado no React Bits) no lugar do menu lateral e um ícone por matéria, além da cor.

## Design aprovado
- **Dock no computador (≥ 900px):** flutua no topo com os 7 itens; ícones crescem perto do mouse, nome aparece embaixo, ponto na página atual.
- **Dock no celular:** flutua embaixo com Início, Matérias, Trabalhos, Calendário, Cronômetro e Faculdade, com o mesmo visual do computador (ajuste pedido após a primeira versão). Sem ☰ nem gaveta. Notas fica no link "Ver notas" do Início.
- **Tema:** fundo `#050810`, cartões `#0b1220`, bordas azuladas, destaque azul vivo, brilho azul suave no topo. As cores das matérias não mudam.
- **Ícones:** 24 no formulário, abaixo da cor (computação, matemática, ciência, gerais). Padrão: livro. Aparecem na cor da matéria em Matérias, Notas, Trabalhos e Início.
- **Banco:** coluna `materias.icone VARCHAR(20) NOT NULL DEFAULT 'livro'`, com backup do banco real antes.

## Não-objetivos
- Menus de contexto, badges, auto-hide e demais posições do Dock original.
- Trocar os marcadores do Calendário (a forma deles já indica aula, prova ou entrega).

## Abordagens
- **Escolhida:** refazer o Dock em JS puro sobre o `<nav>` que já existe nas páginas.
- Descartada: migrar para React só por causa do menu (6 páginas reescritas e um build novo).
