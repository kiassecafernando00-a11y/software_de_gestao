!macro customInstall
  CreateShortCut "$SMPROGRAMS\${PRODUCT_FILENAME}\Iniciar Servidor Kiasoft.lnk" "$INSTDIR\iniciar_servidor.bat" "" "$INSTDIR\${PRODUCT_FILENAME}.exe" 0
  CreateShortCut "$SMSTARTUP\Iniciar Servidor Kiasoft.lnk" "$INSTDIR\iniciar_servidor.bat" "hidden" "$INSTDIR\${PRODUCT_FILENAME}.exe" 0
!macroend

!macro customUnInstall
  Delete "$SMPROGRAMS\${PRODUCT_FILENAME}\Iniciar Servidor Kiasoft.lnk"
  Delete "$SMSTARTUP\Iniciar Servidor Kiasoft.lnk"
!macroend
