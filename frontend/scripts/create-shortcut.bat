@echo off
echo ===========================================
echo   INSTALADOR DE ATALHO - KIASOFT
echo ===========================================
echo.

set "TARGET_SCRIPT=%~dp0bin\Kiasoft_Launcher.vbs"
set "ICON_FILE=%~dp0bin\favicon.ico"
set "SHORTCUT_NAME=Kiasoft Gestao"

:: Script Powershell para criar o atalho
set PWS=powershell.exe -ExecutionPolicy Bypass -NoLogo -NonInteractive -NoProfile

%PWS% -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut([System.IO.Path]::Combine([System.Environment]::GetFolderPath('Desktop'), '%SHORTCUT_NAME%.lnk')); $s.TargetPath = '%TARGET_SCRIPT%'; $s.WorkingDirectory = '%~dp0'; $s.IconLocation = '%ICON_FILE%'; $s.Save()"

echo.
echo [SUCESSO] Atalho criado na Area de Trabalho!
echo Procure pelo icone do Kiasoft.
echo.
pause
