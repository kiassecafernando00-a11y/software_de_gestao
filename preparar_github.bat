@echo off
echo Inicializando repositorio Git...
git init
echo Adicionando arquivos...
git add .
echo Criando commit inicial...
git commit -m "Initial commit: Projeto preparado para GitHub"
echo.
echo Pronto! O projeto esta pronto para ser enviado ao GitHub.
echo Use: git remote add origin [URL_DO_REPOSITORIO]
echo Use: git push -u origin main
pause
