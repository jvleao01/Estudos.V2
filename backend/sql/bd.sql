-- Estrutura do banco. Rode uma vez (phpMyAdmin > Importar, ou:
--   c:\xampp\mysql\bin\mysql -uroot -h127.0.0.1 -P8000 < backend\sql\bd.sql)

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `estudos` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `estudos`;

CREATE TABLE IF NOT EXISTS materias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  semestre CHAR(6) NOT NULL,
  cor CHAR(7) NOT NULL,
  icone VARCHAR(20) NOT NULL DEFAULT 'livro',
  status ENUM('cursando', 'cursada') NOT NULL,
  nota_minima DECIMAL(6,1) NULL,
  nota_total DECIMAL(6,1) NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_materia_semestre (nome, semestre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessoes_estudo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  materia_id INT NOT NULL,
  inicio DATETIME NOT NULL,
  minutos INT NOT NULL,
  CONSTRAINT fk_sessao_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS trabalhos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  materia_id INT NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  entrega DATE NOT NULL,
  concluido BOOLEAN NOT NULL DEFAULT 0,
  valor DECIMAL(6,1) NULL,
  nota DECIMAL(6,1) NULL,
  CONSTRAINT fk_trabalho_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS provas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  materia_id INT NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  data DATE NOT NULL,
  concluido BOOLEAN NOT NULL DEFAULT 0,
  valor DECIMAL(6,1) NULL,
  nota DECIMAL(6,1) NULL,
  simulado BOOLEAN NOT NULL DEFAULT 0,
  CONSTRAINT fk_prova_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS semestres (
  semestre CHAR(6) PRIMARY KEY,
  inicio DATE NOT NULL,
  fim DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- dia_semana: 1 = segunda ... 6 = sábado (numeração de Date.getDay() no navegador)
CREATE TABLE IF NOT EXISTS aulas_semana (
  materia_id INT NOT NULL,
  dia_semana TINYINT NOT NULL,
  PRIMARY KEY (materia_id, dia_semana),
  CONSTRAINT fk_aula_semana_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aulas_desmarcadas (
  materia_id INT NOT NULL,
  data DATE NOT NULL,
  PRIMARY KEY (materia_id, data),
  CONSTRAINT fk_aula_desmarcada_materia FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Atualizações para bancos criados por versões anteriores (pode rodar de novo, não apaga dados)
UPDATE trabalhos SET entrega = CURDATE() WHERE entrega IS NULL;
ALTER TABLE trabalhos MODIFY entrega DATE NOT NULL;
ALTER TABLE provas ADD COLUMN IF NOT EXISTS concluido BOOLEAN NOT NULL DEFAULT 0;
ALTER TABLE materias ADD COLUMN IF NOT EXISTS nota_minima DECIMAL(6,1) NULL;
ALTER TABLE materias ADD COLUMN IF NOT EXISTS nota_total DECIMAL(6,1) NULL;
ALTER TABLE materias ADD COLUMN IF NOT EXISTS icone VARCHAR(20) NOT NULL DEFAULT 'livro' AFTER cor;
ALTER TABLE trabalhos ADD COLUMN IF NOT EXISTS valor DECIMAL(6,1) NULL;
ALTER TABLE trabalhos ADD COLUMN IF NOT EXISTS nota DECIMAL(6,1) NULL;
ALTER TABLE provas ADD COLUMN IF NOT EXISTS valor DECIMAL(6,1) NULL;
ALTER TABLE provas ADD COLUMN IF NOT EXISTS nota DECIMAL(6,1) NULL;
ALTER TABLE provas ADD COLUMN IF NOT EXISTS simulado BOOLEAN NOT NULL DEFAULT 0;
