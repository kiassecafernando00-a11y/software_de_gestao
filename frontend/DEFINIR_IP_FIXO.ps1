$wsh = New-Object -ComObject WScript.Shell
$userConfirm = $wsh.Popup("Tem a certeza que deseja definir o IP 192.168.8.158 como FIXO para o Wi-Fi?", 0, "Confirmação de IP Fixo", 4 + 32)

if ($userConfirm -eq 6) {
    Write-Host "Configurando IP Fixo..." -ForegroundColor Cyan
    
    # Detalhes da Rede
    $InterfaceAlias = "Wi-Fi"
    $IPAddress = "192.168.8.158"
    $PrefixLength = 24
    $Gateway = "192.168.8.1"
    $DNS1 = "8.8.8.8"
    $DNS2 = "1.1.1.1"

    try {
        # Remover IP atual (se for DHCP ou outro) para limpeza, se necessário, ou apenas sobrescrever
        # Melhor abordagem: Set-NetIPAddress se já existe, ou New-NetIPAddress se não
        
        # Verificar se está em DHCP
        $netAdapter = Get-NetAdapter -Name $InterfaceAlias
        if ($netAdapter) {
            Set-NetIPInterface -InterfaceAlias $InterfaceAlias -Dhcp Disabled
            
            # Remover gateways antigos
            Remove-NetRoute -InterfaceAlias $InterfaceAlias -DestinationPrefix "0.0.0.0/0" -Confirm:$false -ErrorAction SilentlyContinue

            # Definir IP
            New-NetIPAddress -InterfaceAlias $InterfaceAlias -IPAddress $IPAddress -PrefixLength $PrefixLength -DefaultGateway $Gateway -AddressFamily IPv4 -ErrorAction SilentlyContinue
            
            # Caso o New falhe pq já existe, tentar Set
            Set-NetIPAddress -InterfaceAlias $InterfaceAlias -IPAddress $IPAddress -PrefixLength $PrefixLength -ErrorAction SilentlyContinue

            # Definir DNS
            Set-DnsClientServerAddress -InterfaceAlias $InterfaceAlias -ServerAddresses ($DNS1, $DNS2)

            Write-Host "SUCESSO! IP Definido para $IPAddress" -ForegroundColor Green
            $wsh.Popup("IP configurado com sucesso para 192.168.8.158!", 0, "Sucesso", 64)
        } else {
             Write-Host "ERRO: Adaptador 'Wi-Fi' não encontrado." -ForegroundColor Red
             $wsh.Popup("Adaptador Wi-Fi não encontrado!", 0, "Erro", 16)
        }
    } catch {
        Write-Host "ERRO: $_" -ForegroundColor Red
        $wsh.Popup("Ocorreu um erro: $_", 0, "Erro", 16)
    }
} else {
    Write-Host "Operação cancelada pelo utilizador." -ForegroundColor Yellow
}
