$ErrorActionPreference = "Stop"

$source = "c:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend"
$dest = "c:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend\Pasta_Ativacao"
$backupDir = "c:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\SISTEMA_BACKUP_TEMP"

Write-Host ">>> STARTING SAFE UPDATE FOR: $dest"

# 1. SMART BACKUP
if (Test-Path $backupDir) { Remove-Item -Recurse -Force $backupDir }
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

$dbFound = $false

if (Test-Path "$dest\dev.db") {
    Write-Host " [BACKUP] Found user database in ROOT. Preserving..."
    Copy-Item "$dest\dev.db" -Destination "$backupDir\dev.db" -Force
    $dbFound = $true
} 
elseif (Test-Path "$dest\prisma\dev.db") {
    Write-Host " [BACKUP] Found user database in PRISMA. Preserving..."
    Copy-Item "$dest\prisma\dev.db" -Destination "$backupDir\dev.db" -Force
    $dbFound = $true
}

# 2. CLEAN DESTINATION (Try clean, but proceed if locked)
if (Test-Path $dest) { 
    Write-Host " [CLEAN] Removing old program files..."
    try {
        Remove-Item -Recurse -Force $dest -ErrorAction Stop
    } catch {
        Write-Warning " [WARN] Could not completely wipe destination. Proceeding with Overwrite..."
    }
}
New-Item -ItemType Directory -Path $dest -Force | Out-Null

# 3. DEPLOY NEW VERSION
Write-Host " [DEPLOY] Installing new version..."
Copy-Item -Recurse "$source\.next\standalone\*" -Destination $dest -Force

Write-Host " [DEPLOY] Public Assets..."
Copy-Item -Recurse "$source\public" -Destination "$dest\public" -Force

Write-Host " [DEPLOY] Static Assets..."
New-Item -ItemType Directory -Path "$dest\.next\static" -Force | Out-Null
Copy-Item -Recurse "$source\.next\static\*" -Destination "$dest\.next\static" -Force

Write-Host " [DEPLOY] Database Engine..."
if (Test-Path "$source\prisma") {
    Copy-Item -Recurse "$source\prisma" -Destination "$dest\prisma" -Force
}

# [DEPLOY CLEAN] Launchers & Tools to bin/system
Write-Host " [DEPLOY] Launchers & Tools..."
$sysDir = "$dest\bin\system"
New-Item -ItemType Directory -Path $sysDir -Force | Out-Null

Copy-Item "$source\launcher.js" -Destination "$sysDir\launcher.js" -Force
Copy-Item "$source\reset_password.js" -Destination "$sysDir\reset_password.js" -Force

if (Test-Path "$source\PARAR_SISTEMA.bat") {
    Copy-Item "$source\PARAR_SISTEMA.bat" -Destination "$dest\PARAR_SISTEMA.bat" -Force
}

if (Test-Path "$dest\IMPORTAR_BANCO.bat") {
    # It might be in the destination already, but let's make sure we have the latest version if it exists in source
}
if (Test-Path "$source\Pasta_Ativacao\IMPORTAR_BANCO.bat") {
    Copy-Item "$source\Pasta_Ativacao\IMPORTAR_BANCO.bat" -Destination "$dest\IMPORTAR_BANCO.bat" -Force
}

$resetContent = "@echo off
cd /d %~dp0
bin\node.exe bin\system\reset_password.js
pause
"
Set-Content -Path "$dest\RESETAR_SENHA.bat" -Value $resetContent -Encoding ASCII


Write-Host " [DEPLOY] Branding..."
Copy-Item "C:\Users\MUNDO CRIAT\.gemini\antigravity\brain\b035821d-6412-4293-a840-2c92abb749cd\uploaded_image_1768581122706.png" -Destination "$sysDir\logo.ico" -Force

Write-Host " [DEPLOY] Runtime (Node.js)..."
$nodePath = (Get-Command node).Source
if ($nodePath) {
    if (-not (Test-Path "$dest\bin")) { New-Item -ItemType Directory -Path "$dest\bin" -Force | Out-Null }
    Copy-Item $nodePath -Destination "$dest\bin\node.exe" -Force
}

Write-Host " [DEPLOY] Offline Tools (Prisma CLI & Bcrypt)..."
New-Item -ItemType Directory -Path "$dest\node_modules" -Force | Out-Null
New-Item -ItemType Directory -Path "$dest\node_modules\.bin" -Force | Out-Null

if (Test-Path "$source\node_modules\prisma") {
    Copy-Item -Recurse "$source\node_modules\prisma" -Destination "$dest\node_modules\prisma" -Force
}
if (Test-Path "$source\node_modules\@prisma") {
    Copy-Item -Recurse "$source\node_modules\@prisma" -Destination "$dest\node_modules\@prisma" -Force
}
if (Test-Path "$source\node_modules\bcryptjs") {
    Copy-Item -Recurse "$source\node_modules\bcryptjs" -Destination "$dest\node_modules\bcryptjs" -Force
}
if (Test-Path "$source\node_modules\.bin\prisma.cmd") {
    Copy-Item "$source\node_modules\.bin\prisma.cmd" -Destination "$dest\node_modules\.bin\prisma.cmd" -Force
}
if (Test-Path "$source\node_modules\.bin\prisma") {
    Copy-Item "$source\node_modules\.bin\prisma" -Destination "$dest\node_modules\.bin\prisma" -Force
}

# 4. RESTORE DATABASE
if ($dbFound) {
    Write-Host " [RESTORE] Restoring user database to ROOT..."
    Copy-Item "$backupDir\dev.db" -Destination "$dest\dev.db" -Force
}

# 5. GENERATE LAUNCHERS
Write-Host " [CONFIG] Generating Silent Launchers..."

# _boot.bat
$batchContent = "@echo off
cd /d %~dp0
cd ..\..
:: Now in ROOT

taskkill /F /IM node.exe >nul 2>&1

if exist bin\system\CRIAR_ATALHO.vbs (
    cscript //Nologo bin\system\CRIAR_ATALHO.vbs
)

if exist bin\node.exe (
    bin\node.exe bin\system\launcher.js
) else (
    node bin\system\launcher.js
)

:: Wait for Server and Open Browser
timeout /t 4 >nul
start """" ""http://localhost:3000""
"
Set-Content -Path "$sysDir\_boot.bat" -Value $batchContent -Encoding ASCII

# INICIAR_SISTEMA.vbs
$vbsContent = "Set WshShell = CreateObject(""WScript.Shell"")
' Feedback
WshShell.Popup ""O Sistema Kiasoft esta iniciando..."" & vbCrLf & ""Aguarde alguns segundos."", 3, ""Kiasoft Gestao - Iniciando"", 64

strCurrentDir = WshShell.CurrentDirectory
strPath = strCurrentDir & ""\bin\system\_boot.bat""
' Run hidden
WshShell.Run chr(34) & strPath & chr(34), 0
Set WshShell = Nothing
"
Set-Content -Path "$dest\INICIAR_SISTEMA.vbs" -Value $vbsContent -Encoding ASCII

# CRIAR_ATALHO.vbs
$shortcutVbs = "Set WshShell = WScript.CreateObject(""WScript.Shell"")
strDesktop = WshShell.SpecialFolders(""Desktop"")
Set fso = CreateObject(""Scripting.FileSystemObject"")
strCurrentScript = WScript.ScriptFullName
strSystemDir = fso.GetParentFolderName(strCurrentScript)
strBinDir = fso.GetParentFolderName(strSystemDir)
strRootDir = fso.GetParentFolderName(strBinDir)

strIconPath = strSystemDir & ""\logo.ico""
If Not fso.FileExists(strIconPath) Then strIconPath = ""shell32.dll,1""

strTarget = strRootDir & ""\INICIAR_SISTEMA.vbs""

Set oShortcut = WshShell.CreateShortcut(strDesktop & ""\Kiasoft Gestao.lnk"")
oShortcut.TargetPath = strTarget
oShortcut.WorkingDirectory = strRootDir
oShortcut.IconLocation = strIconPath
oShortcut.Description = ""Sistema Integrado de Gestao""
oShortcut.Save
"
Set-Content -Path "$sysDir\CRIAR_ATALHO.vbs" -Value $shortcutVbs -Encoding ASCII

Remove-Item -Recurse -Force $backupDir
Write-Host ">>> SAFE UPDATE COMPLETE."
