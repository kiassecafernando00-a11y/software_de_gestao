# ⚠️ ROLLBACK PLAN - HTTPS Configuration

## Se Algo Der Errado

### Opção 1: Voltar para HTTP Rapidamente

**No terminal atual:**
```powershell
# Parar servidor HTTPS (Ctrl+C)

# Voltar para HTTP normal
npm run dev:http
```

O sistema funcionará normalmente em `http://192.168.8.158:3000`

---

### Opção 2: Scripts Disponíveis

Após a configuração, você terá:

```json
{
  "dev": "node server.js",          // HTTPS (novo)
  "dev:http": "next dev",            // HTTP (antigo - SEGURO)
  "dev:https": "node server.js"      // HTTPS (alias)
}
```

**Use `npm run dev:http` a qualquer momento para voltar!**

---

### Opção 3: Remover Certificados

Se o certificado causar problemas:

```powershell
# Remover certificado do sistema
mkcert -uninstall

# Deletar arquivos de certificado
del 192.168.8.158+2.pem
del 192.168.8.158+2-key.pem
```

---

## Arquivos que Serão Modificados

1. ✅ **NOVO**: `server.js` (servidor HTTPS)
2. ✅ **NOVO**: Certificados `.pem`
3. ✏️ **MODIFICADO**: `package.json` (apenas scripts)
4. ✏️ **MODIFICADO**: `.env` (apenas URLs)
5. ✏️ **MODIFICADO**: `qrcode/route.ts` (HTTP → HTTPS)

---

## O Que NÃO Será Tocado

❌ Database  
❌ Schemas Prisma  
❌ APIs existentes  
❌ Lógica de negócio  
❌ Componentes React  

---

## Teste Antes de Confirmar

Após cada mudança:
1. ✅ Servidor inicia sem erros
2. ✅ Página principal carrega
3. ✅ Login funciona
4. ✅ Dashboard acessível
5. ✅ QR Codes geram

**Só avançar se TUDO funcionar!**

---

## Backup Rápido dos Arquivos

Antes de começar, faça backup:

```powershell
# Backup package.json
copy package.json package.json.backup

# Backup .env
copy .env .env.backup

# Backup route QR Code
copy src\app\api\hr\employees\[id]\qrcode\route.ts src\app\api\hr\employees\[id]\qrcode\route.ts.backup
```

---

## Recuperação Rápida

Se precisar restaurar:

```powershell
# Restaurar package.json
copy package.json.backup package.json

# Restaurar .env
copy .env.backup .env

# Restaurar route
copy src\app\api\hr\employees\[id]\qrcode\route.ts.backup src\app\api\hr\employees\[id]\qrcode\route.ts

# Reiniciar com HTTP
npm run dev:http
```

---

**Sistema SEMPRE terá fallback para HTTP! ✅**
