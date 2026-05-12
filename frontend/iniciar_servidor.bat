@echo off
setlocal EnableDelayedExpansion

:: =============================================================
:: CONFIGURAÇÃO DE AMBIENTE
:: =============================================================
set "CURRENT_DIR=%~dp0"
set "LOG_DIR=%APPDATA%\gapacost-management\logs"
set "LOG_FILE=%LOG_DIR%\server_startup.log"
set "SERVER_SCRIPT=%CURRENT_DIR%resources\standalone\server.js"
set "DB_FILE=%CURRENT_DIR%resources\database\dev.db"
set "USER_DATA=%APPDATA%\gapacost-management"
set "TARGET_DB=%USER_DATA%\dev.db"
set "NODE_EXE=%CURRENT_DIR%node.exe"

:: Fallback to system node if bundled one is missing (dev environment)
if not exist "%NODE_EXE%" set "NODE_EXE=node"

:: Cria diretório de logs se não existir
if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"

:: =============================================================
:: VERIFICAÇÃO DE EXECUÇÃO OCULTA
:: =============================================================
:: Se o argumento "hidden" não for passado, reinicia o script via VBScript para esconder a janela
if "%1"=="hidden" goto :RunServer

echo [INFO] Iniciando em modo oculto...
echo [INFO] Iniciando em modo oculto... > "%LOG_FILE%"

set "VBS_SCRIPT=%TEMP%\hide_exec.vbs"
echo CreateObject("WScript.Shell").Run chr(34) ^& "%~f0" ^& chr(34) ^& " hidden", 0, False > "%VBS_SCRIPT%"
wscript "%VBS_SCRIPT%"
del "%VBS_SCRIPT%"
exit

:RunServer
:: =============================================================
:: VERIFICAÇÕES PRÉVIAS
:: =============================================================
echo [%DATE% %TIME%] Iniciando processo de boot... >> "%LOG_FILE%"

:: 1. Verificar se a porta 3000 já está em uso (evitar múltiplas instâncias)
netstat -ano | find "LISTENING" | find ":3000" >nul
if %ERRORLEVEL% EQU 0 (
    echo [%DATE% %TIME%] [AVISO] Porta 3000 ja esta em uso. O servidor provavelmnete ja esta rodando. >> "%LOG_FILE%"
    exit /b 0
)

:: 2. Verificar script do servidor
if not exist "%SERVER_SCRIPT%" (
    echo [%DATE% %TIME%] [ERRO] Script do servidor nao encontrado: %SERVER_SCRIPT% >> "%LOG_FILE%"
    exit /b 1
)

:: 3. Configurar Banco de Dados
if not exist "%TARGET_DB%" (
    if exist "%DB_FILE%" (
        echo [%DATE% %TIME%] [INFO] Copiando banco de dados inicial... >> "%LOG_FILE%"
        if not exist "%USER_DATA%" mkdir "%USER_DATA%"
        copy "%DB_FILE%" "%TARGET_DB%" >nul
    ) else (
         echo [%DATE% %TIME%] [AVISO] Banco de dados inicial nao encontrado. >> "%LOG_FILE%"
    )
)

:: =============================================================
:: INICIANDO O SERVIDOR
:: =============================================================
set DATABASE_URL=file:%TARGET_DB%
set PORT=3000
:: Start on 0.0.0.0 to allow access from any IP on the machine
set HOSTNAME=0.0.0.0
set NODE_ENV=production
set NEXTAUTH_URL=http://127.0.0.1:3000
set NEXTAUTH_SECRET=kiasoft-desktop-secret-key-change-me-in-production
set ADMIN_SETUP_TOKEN=123456

echo [%DATE% %TIME%] [INFO] Iniciando Node.js em 0.0.0.0:3000... >> "%LOG_FILE%"

:: Executa e redireciona todo output para o log
:: Executa e redireciona todo output para o log
"%NODE_EXE%" "%SERVER_SCRIPT%" >> "%LOG_FILE%" 2>&1

if %ERRORLEVEL% NEQ 0 (
    echo [%DATE% %TIME%] [ERRO] Servidor caiu com codigo %ERRORLEVEL% >> "%LOG_FILE%"
)

exit /b
