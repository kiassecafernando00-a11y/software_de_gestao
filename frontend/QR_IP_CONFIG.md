# QR Code com IP FIXO - Configuração

## Variáveis de Ambiente

Adicione ao arquivo `.env`:

```bash
# IP Fixo da Rede Local (configure UMA VEZ e nunca muda)
NEXT_PUBLIC_SERVER_IP=192.168.8.158

# Porta do servidor
PORT=3000
```

## Como Encontrar seu IP Fixo

### Windows:
```cmd
ipconfig
```
Procure por: `Adaptador de Rede sem Fio Wi-Fi` ou `Ethernet`
IPv4: **192.168.X.X** (use este!)

### Confirmar IP Atual:
Acesse: `http://localhost:3000/api/network/ip`

## Importante:

1. **Configure o IP UMA VEZ** no `.env`
2. **Nunca mude** esse IP depois de gerar QR Codes
3. **Reinicie o servidor** após configurar
4. Todos os QR Codes usarão SEMPRE este IP fixo

## Teste:

1. Configure `.env` com seu IP
2. Reinicie: `npm run dev`
3. Gere novos QR Codes
4. Escaneie do celular
5. Deve abrir: `http://192.168.8.158:3000/attendance/scan`

✅ IP nunca muda!
