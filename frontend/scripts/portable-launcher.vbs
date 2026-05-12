Set WshShell = CreateObject("WScript.Shell")
' Executa o script de inicialização de forma oculta (0) e não espera terminar (False)
WshShell.Run chr(34) & "bin\start_internal.bat" & chr(34), 0, False
Set WshShell = Nothing
