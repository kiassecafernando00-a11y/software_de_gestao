@echo off
cd /d %~dp0
echo ===============================================
echo      RESETAR SENHA - KIASOFT
echo ===============================================
echo.

set "NODE_EXEC=node"
if exist "%~dp0bin\node.exe" (
    set "NODE_EXEC=%~dp0bin\node.exe"
)

"%NODE_EXEC%" reset_password.js
echo.
pause
