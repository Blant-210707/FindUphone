@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js no esta instalado. Instala Node.js LTS desde https://nodejs.org
 pause
 exit /b 1
)
if not exist node_modules (
 echo Instalando dependencias por primera vez...
 call npm install
 if errorlevel 1 pause & exit /b 1
)
start "" http://localhost:3000
call npm start
pause
