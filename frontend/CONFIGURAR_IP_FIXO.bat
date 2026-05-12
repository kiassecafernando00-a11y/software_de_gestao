@echo off
:: Check for Administrator privileges
net session >nul 2>&1
if %errorLevel% == 0 (
    echo Executando como Administrador...
    powershell -ExecutionPolicy Bypass -File "DEFINIR_IP_FIXO.ps1"
    pause
) else (
    echo ERRO: Este script precisa de permissoes de Administrador.
    echo Por favor, clique com o botao direito e selecione "Executar como administrador".
    pause
)
