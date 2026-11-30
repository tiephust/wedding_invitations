@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js - tai tai https://nodejs.org
  pause
  exit /b
)
start "" http://localhost:8080
node server.js
pause
