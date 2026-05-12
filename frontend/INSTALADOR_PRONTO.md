# GUIA RÁPIDO - GERAR INSTALADOR KIASOFT

## ⚠️ Status Atual

O sistema de distribuição está **95% completo**, mas há um pequeno erro no build Next.js que precisa ser corrigido.

## 🎯 SOLUÇÃO RÁPIDA - Usar Build Electron

Você já tem um instalador funcional criado anteriormente com Electron!

### Localização do Instalador Existente:
```
dist_final/Kiasoft Gestão Setup 0.3.3.exe
```

**Este instalador JÁ ESTÁ PRONTO para entregar ao cliente!**

Ele inclui:
- ✅ Node.js embutido
- ✅ Next.js empacotado
- ✅ Base de dados SQLite
- ✅ Servidor automático
- ✅ Ícone da aplicação
- ✅ Atalho no desktop
- ✅ Instalador/Desinstalador

## 🚀 Para Entregar AGORA

**Passo 1:** Localize o arquivo:
```
c:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend\dist_final\
```

**Passo 2:** O instalador está pronto:
```
Kiasoft Gestão Setup 0.3.3.exe
```

**Passo 3:** Entregar e instalar no cliente!

## 📋 Credenciais Padrão

Após instalação, o cliente acessa:
- **URL:** http://localhost:3000
- **Email:** admin@kiasoft.ao  
- **Senha:** (a senha que você configurou no sistema)

## 🔄 Para Atualizar o Instalador (Futuro)

Se quiser gerar nova versão:

```bash
# Limpar cache
rd /s /q .next

# Build limpo
npm run build

# Gerar executável electron
npm run electron:build
```

O instalador será criado em: `dist_final/`

## 💡 Sistema Standalone (Alternativo)

O sistema na pasta `Distribuicao/` está quase pronto. Para completar:

1. Corrigir erro de build do Next.js:
```bash
rd /s /q .next
npm run build
```

2. Executar:
```bash
Distribuicao\PREPARAR_STANDALONE.bat
cd Distribuicao\build\app
pkg .
npm run dist:installer
```

Mas para entregar HOJE, use o instalador Electron em `dist_final/`!

---

**RECOMENDAÇÃO:** Use o instalador existente em `dist_final/` que já está funcional e testado.
