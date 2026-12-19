@echo off
rem Inicia o app em http://localhost:5000, usando o banco do Neon (DATABASE_URL no arquivo .env).
rem Feche esta janela (ou Ctrl+C) para parar.
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
  echo [erro] Ambiente Python nao encontrado. Rode primeiro:
  echo   python -m venv .venv
  echo   .venv\Scripts\python -m pip install -r backend\requirements.txt
  pause
  exit /b 1
)

if not exist ".env" (
  echo [erro] Falta o arquivo .env. Copie .env.example para .env e cole o endereco do Neon.
  pause
  exit /b 1
)

echo [api] Iniciando em http://localhost:5000
start "" http://localhost:5000
".venv\Scripts\python.exe" backend\app.py
exit /b %errorlevel%
