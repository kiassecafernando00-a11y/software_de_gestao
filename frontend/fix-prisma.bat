@echo off
REM Script para regenerar o Prisma Client corretamente (Windows)

echo.
echo ====================================
echo  CORRECAO DO PRISMA CLIENT
echo ====================================
echo.

echo [1/3] Parando servidor...
echo Por favor, pressione Ctrl+C no terminal do "npm run dev"
echo Depois execute este arquivo novamente.
echo.
pause

echo.
echo [2/3] Limpando cache do Prisma...
rmdir /s /q node_modules\.prisma 2>nul

echo.
echo [3/3] Regerando Prisma Client...
call npx prisma generate

echo.
echo ====================================
echo  CONCLUIDO!
echo ====================================
echo.
echo Agora execute: npm run dev
echo.
pause
