@echo off
echo Parando o Sistema Kiasoft...
taskkill /F /IM node.exe >nul 2>&1
echo.
echo [SUCESSO] Sistema parado.
timeout /t 3 >nul
