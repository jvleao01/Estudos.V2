# Tema, Dock e ícones: plano

**Goal:** implementar `docs/superpowers/specs/2026-12-19-tema-dock-icones-design.md`.
**Architecture:** API guarda o id do ícone; `icones-materias.js` tem os desenhos; `dock-utils.js` tem a conta do crescimento e `dock.js` a aplica ao `<nav class="dock">`.
**Tech Stack:** HTML/CSS/JS puros, Flask, MariaDB. Sem dependências novas.

## Review Focus
- Ícone desconhecido na API: 400; na tela: cai no livro.
- PATCH sem `icone` não troca o ícone gravado.
- Toque e `prefers-reduced-motion`: sem crescimento.
- Cronômetro rodando: links do Dock ainda pedem confirmação antes de sair (`cronometro.js`).
- Botão "+" e avisos não ficam atrás do Dock no celular.

### Task 1: API
- [x] Testes: padrão `livro`, criar/editar, 400 para inválido, `icone` em `/api/notas`, `/api/dashboard`, `/api/provas`, `/api/trabalhos`.
- [x] `bd.sql`: coluna na tabela e `ADD COLUMN IF NOT EXISTS`; `ICONES` e validação em `materias.py`.
- [x] Backup e atualização do banco real.

### Task 2: Ícones na interface
- [x] `icones-materias.js`: `ICONES_MATERIA`, `GRUPOS_ICONES`, `iconeMateria(id)`, `seloMateria(materia)`.
- [x] Teste: ids iguais aos da API, 24 ícones.
- [x] Seletor no formulário e selo nas telas.

### Task 3: Dock
- [x] `dock-utils.js`: `tamanhoIcone(distancia, base, pico, alcance)` e `passoMola(estado, alvo, dt)`, com testes.
- [x] `dock.js`, HTML das 6 páginas, atalho da Faculdade no Início; remover `menu.js`.

### Task 4: Tema e verificação
- [x] Tokens e cores fixas; capturas em 1280px e 390px; README; suítes completas.
