Set WshShell = WScript.CreateObject("WScript.Shell")
strDesktop = WshShell.SpecialFolders("Desktop")
strCurrentDir = WshShell.CurrentDirectory

' Validar Logo
strIconPath = strCurrentDir & "\logo.ico"
Set fso = CreateObject("Scripting.FileSystemObject")
If Not fso.FileExists(strIconPath) Then
    strIconPath = "shell32.dll,1" ' Fallback icon
End If

' Validar Target (VBS oculto)
strTarget = strCurrentDir & "\INICIAR_OCULTO.vbs"

Set oShortcut = WshShell.CreateShortcut(strDesktop & "\Kiasoft Gestao.lnk")
oShortcut.TargetPath = strTarget
oShortcut.WorkingDirectory = strCurrentDir
oShortcut.IconLocation = strIconPath
oShortcut.Description = "Sistema Integrado de Gestao"
oShortcut.Save

WScript.Echo "Atalho criado com sucesso na Area de Trabalho!"
