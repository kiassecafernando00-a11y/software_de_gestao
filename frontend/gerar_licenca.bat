@echo off
setlocal EnableDelayedExpansion

:menu
cls
echo.
echo ========================================================
echo        GERADOR DE LICENCA - GAPASOFT MANAGEMENT
echo ========================================================
echo.

set "id="
set /p id="[?] Digite o MACHINE ID do Cliente: "

if "%id%"=="" (
    echo.
    echo [ERROR] Machine ID e obrigatorio!
    timeout /t 2 >nul
    goto menu
)

echo.
echo [1] 1 Ano (Padrao)
echo [2] 6 Meses
echo.
set "dur=1Y"
set "opt="
set /p opt="[?] Escolha a duracao (Enter para 1 Ano): "

if "%opt%"=="2" set "dur=6M"

echo.
echo Gerando licenca...
echo --------------------------------------------------------
call npx tsx scripts/generate-license.ts %id% %dur%
echo --------------------------------------------------------
echo.
pause
goto menu
