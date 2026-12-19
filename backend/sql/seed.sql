-- Dados de exemplo (opcional), para um banco vazio de testes. Rode depois do bd.sql, no SQL Editor do Neon.
-- APAGA TODOS OS DADOS ATUAIS!

TRUNCATE materias, semestres, sessoes_estudo, trabalhos, provas, aulas_semana, aulas_desmarcadas RESTART IDENTITY;

INSERT INTO materias (id, nome, semestre, cor, status, nota_minima, nota_total) VALUES
  (1, 'Cálculo II', '2026.2', '#6c8cff', 'cursando', 60, 100),
  (2, 'Física I', '2026.2', '#2ec4b6', 'cursando', 70, 100),
  (3, 'Programação Orientada a Objetos', '2026.2', '#f4a261', 'cursando', 60, 100),
  (4, 'Química Geral', '2026.2', '#e76f9a', 'cursando', 60, 100),
  (5, 'Cálculo I', '2026.1', '#b388ff', 'cursada', NULL, NULL),
  (6, 'Algoritmos', '2026.1', '#e9c46a', 'cursada', NULL, NULL),
  (7, 'Inglês Instrumental', '2025.2', '#4cc9f0', 'cursada', NULL, NULL);

INSERT INTO sessoes_estudo (materia_id, inicio, minutos) VALUES
  (1, NOW() - INTERVAL '1 days', 120), (1, NOW() - INTERVAL '3 days', 90), (1, NOW() - INTERVAL '8 days', 540),
  (2, NOW() - INTERVAL '2 days', 60), (2, NOW() - INTERVAL '5 days', 180),
  (3, NOW() - INTERVAL '1 days', 150), (3, NOW() - INTERVAL '4 days', 200);

-- Cálculo II: aprovada só por causa do simulado (50 + 10 de bônus = 60).
-- Física I: lista entregue ainda sem nota. Química Geral: não dá mais para atingir o mínimo.
INSERT INTO trabalhos (materia_id, titulo, entrega, concluido, valor, nota) VALUES
  (1, 'Lista 1', CURRENT_DATE - INTERVAL '10 days', TRUE, 10, 8),
  (1, 'Lista 2', CURRENT_DATE - INTERVAL '2 days', TRUE, 10, 9),
  (1, 'Lista 3', CURRENT_DATE + INTERVAL '5 days', FALSE, 10, NULL),
  (3, 'Projeto final', CURRENT_DATE + INTERVAL '20 days', FALSE, 40, NULL),
  (2, 'Relatório de laboratório', CURRENT_DATE - INTERVAL '3 days', FALSE, 20, NULL),
  (2, 'Lista de exercícios', CURRENT_DATE - INTERVAL '8 days', TRUE, 10, NULL),
  (4, 'Relatório de titulação', CURRENT_DATE - INTERVAL '6 days', TRUE, 30, 10);

INSERT INTO provas (materia_id, titulo, data, concluido, valor, nota, simulado) VALUES
  (1, 'P1', CURRENT_DATE - INTERVAL '20 days', TRUE, 35, 33, FALSE),
  (1, 'Simulado 1', CURRENT_DATE - INTERVAL '5 days', TRUE, 10, 10, TRUE),
  (1, 'P2', CURRENT_DATE + INTERVAL '2 days', FALSE, 35, NULL, FALSE),
  (1, 'Simulado 2', CURRENT_DATE + INTERVAL '26 days', FALSE, 10, NULL, TRUE),
  (2, 'Prova 1', CURRENT_DATE - INTERVAL '15 days', TRUE, 40, 28, FALSE),
  (2, 'Prova 2', CURRENT_DATE + INTERVAL '6 days', FALSE, 30, NULL, FALSE),
  (3, 'Avaliação prática', CURRENT_DATE + INTERVAL '11 days', FALSE, 30, NULL, FALSE),
  (3, 'Simulado de POO', CURRENT_DATE + INTERVAL '9 days', FALSE, 10, NULL, TRUE),
  (4, 'P1', CURRENT_DATE - INTERVAL '3 days', TRUE, 40, 8, FALSE),
  (4, 'P2', CURRENT_DATE + INTERVAL '15 days', FALSE, 30, NULL, FALSE);

-- Calendário: semestre 2026.2 e dias de aula (1 = segunda ... 6 = sábado)
INSERT INTO semestres (semestre, inicio, fim) VALUES ('2026.2', '2026-08-03', '2026-12-12');
INSERT INTO aulas_semana (materia_id, dia_semana) VALUES
  (1, 1), (1, 3),
  (2, 2), (2, 5),
  (3, 4),
  (4, 1);
-- Física I sem aula na terça 17/11/2026
INSERT INTO aulas_desmarcadas (materia_id, data) VALUES (2, '2026-11-17');

-- As matérias entraram com id fixo: o próximo cadastro continua depois delas
SELECT setval(pg_get_serial_sequence('materias', 'id'), (SELECT MAX(id) FROM materias));
