@echo off
chcp 65001 >nul
title HR da Amazonia - site e portal
cd /d "%~dp0"
echo Subindo o banco de dados (o Docker Desktop precisa estar aberto)...
call npm run db:up
if errorlevel 1 (
  echo.
  echo Nao foi possivel subir o banco. Abra o Docker Desktop, espere "Engine running" e tente de novo.
  pause
  exit /b 1
)
call npm run db:migrate
echo.
echo Iniciando o site. Quando aparecer "Ready", abra http://localhost:3000
echo Para parar, feche esta janela.
start "" cmd /c "timeout /t 20 >nul & start http://localhost:3000"
call npm run dev
pause
