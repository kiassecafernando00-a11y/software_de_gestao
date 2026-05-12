@echo off
setlocal
echo ===================================================
echo   GERADOR DE VERSAO PORTATIL - KIASOFT
echo ===================================================

echo 1. Limpando versoes anteriores...
if exist "Distribuicao" rmdir /s /q "Distribuicao"
if exist "Distribuicao" (
    echo [ERRO CRITICO] O sistema nao conseguiu apagar a pasta "Distribuicao".
    echo MOTIVO: Existem arquivos em uso.
    echo SOLUCAO:
    echo 1. Feche todos os terminais do Kiasoft.
    echo 2. Feche o icone do Kiasoft no relogio.
    echo 3. Tente novamente.
    pause
    exit /b 1
)
mkdir "Distribuicao"

echo 2. Compilando o projeto (Isso pode demorar)...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo [ERRO] Falha na compilacao. Verifique os erros acima.
    pause
    exit /b %ERRORLEVEL%
)

echo 3. Preparando pasta da aplicacao...
:: Usando ROBOCOPY (Ignoramos erro < 8 que e sucesso)
robocopy ".next\standalone" "Distribuicao" /E /IS /IT /NFL /NDL /NJH /NJS
if %ERRORLEVEL% GEQ 8 ( echo [ERRO] Falha no Robocopy Standalone & exit /b 1 )

robocopy "public" "Distribuicao\public" /E /IS /IT /NFL /NDL /NJH /NJS
if %ERRORLEVEL% GEQ 8 ( echo [ERRO] Falha no Robocopy Public & exit /b 1 )

robocopy ".next\static" "Distribuicao\.next\static" /E /IS /IT /NFL /NDL /NJH /NJS
if %ERRORLEVEL% GEQ 8 ( echo [ERRO] Falha no Robocopy Static & exit /b 1 )

:: Verificacao de Seguranca
if not exist "Distribuicao\node_modules\next" (
    echo [ALERTA] Modulo 'next' nao encontrado. Tentando copia manual...
    robocopy ".next\standalone\node_modules\next" "Distribuicao\node_modules\next" /E
)

:: Garantir que a engine do Prisma (.prisma) seja copiada
if exist ".next\standalone\node_modules\.prisma" (
    echo [INFO] Copiando engines do Prisma - Standalone...
    robocopy ".next\standalone\node_modules\.prisma" "Distribuicao\node_modules\.prisma" /E /NjH /NJS
) else (
    echo [ALERTA] Prisma Standalone nao encontrado. Tentando raiz...
    if exist "node_modules\.prisma" (
        robocopy "node_modules\.prisma" "Distribuicao\node_modules\.prisma" /E /NJH /NJS
    )
)

:: Copia o Prisma Schema e Banco de Dados (se existir)
mkdir "Distribuicao\prisma"
copy "prisma\schema.prisma" "Distribuicao\prisma\"
if exist "prisma\dev.db" copy "prisma\dev.db" "Distribuicao\prisma\"

:: Cria pasta de uploads para garantir persistencia
mkdir "Distribuicao\uploads"

:: Cria pasta bin para scripts internos
mkdir "Distribuicao\bin"

:: Copia os scripts do "Modo Stealth"
copy "scripts\portable-launcher.vbs" "Distribuicao\bin\Kiasoft_Launcher.vbs"
copy "scripts\portable-start.bat" "Distribuicao\bin\start_internal.bat"

:: Copia o criador de atalho e o atualizador
copy "scripts\create-shortcut.bat" "Distribuicao\INSTALAR_ATALHO.bat"
copy "scripts\instalar_atualizacao.bat" "Distribuicao\ATUALIZAR_SISTEMA.bat"

:: Copia o icone (Usa o favicon.ico ORIGINAL que e um formato valido)
:: O Windows exige formato .ico real para atalhos
if exist "src\app\favicon.ico" (
    copy "src\app\favicon.ico" "Distribuicao\bin\favicon.ico" /Y
) else (
    :: Fallback apenas se nao houver outro jeito
    copy "public\favicon.ico" "Distribuicao\bin\favicon.ico" /Y
)

:: Copia o executavel do Node (se existir)
if exist "node.exe" (
    echo Copiando node.exe...
    copy "node.exe" "Distribuicao\" /Y
    if exist "Distribuicao\node.exe" (
        echo [SUCESSO] node.exe incluido no pacote.
    ) else (
        echo [ERRO] FALHA AO COPIAR node.exe. Verifique se nao esta em uso!
        echo Tente fechar qualquer processo Node ou reiniciar o PC.
        pause
    )
)

echo 4. Finalizando pacote...
:: (Opcional) Remove o launcher antigo se nao quiser misturar
if exist "Distribuicao\INICIAR_SISTEMA.bat" del "Distribuicao\INICIAR_SISTEMA.bat"

echo.
echo ===================================================
echo   SUCESSO! PACOTE FINALIZADO EM "Distribuicao"
echo ===================================================
echo.
echo O que entregar para o cliente:
echo 1. A pasta "Distribuicao" completa.
echo.
echo O que o cliente faz:
echo 1. Abre a pasta.
echo 2. Clica em "INSTALAR_ATALHO.bat" (Cria o icone na Area de Trabalho).
echo 3. Clica no Icone "Kiasoft Gestao" para abrir o sistema.
echo.
pause
