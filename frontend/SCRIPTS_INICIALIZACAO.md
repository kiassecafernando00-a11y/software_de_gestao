# 📍 LOCALIZAÇÃO DOS SCRIPTS DE INICIALIZAÇÃO KIASOFT

## 🎯 SCRIPT PRINCIPAL DE INICIALIZAÇÃO

**Localização:**
```
c:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend\iniciar_servidor.bat
```

Este é o script que:
- ✅ Verifica Node.js
- ✅ Instala dependências
- ✅ Inicia o servidor Next.js
- ✅ Abre o navegador automaticamente

## 🚀 Como Usar

### Para Desenvolvimento:
```batch
cd c:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend
iniciar_servidor.bat
```

### Para Iniciar Oculto (Sem janela preta):
```batch
INICIAR_OCULTO.vbs
```

## 📦 Scripts NPM Disponíveis

No `package.json`:

```json
"dev": "next dev -H 0.0.0.0"              // Desenvolvimento
"start": "next start"                      // Produção
"web": "next dev -H 0.0.0.0 -p 3000"      // Web em rede
"electron:build": "npm run build && electron-builder"  // Build Electron
```

### Executar:
```bash
npm run dev          # Desenvolvimento
npm run start        # Produção (após build)
npm run web          # Acesso remoto
npm run electron:build  # Gerar instalador
```

## 🏗️ Scripts de Distribuição (Pasta Distribuicao/)

### 1. Preparar Standalone:
```
Distribuicao\PREPARAR_STANDALONE.bat
```

### 2. Build Completo:
```
Distribuicao\BUILD_COMPLETO.bat
```

### 3. Scripts NPM de Distribuição:
```bash
npm run dist:build      # Build standalone
npm run dist:installer  # Criar instalador
npm run dist:full       # Processo completo
```

## 🎮 Outros Scripts Úteis

### Parar Sistema:
```
PARAR_SISTEMA.bat
```

### Resetar Senha Admin:
```
RESETAR_SENHA.bat
```

### Gerar Licença:
```
gerar_licenca.bat
```

### Criar Atalho:
```
CRIAR_ATALHO.vbs
```

## 📂 Estrutura de Scripts

```
frontend/
├── iniciar_servidor.bat        ⭐ SCRIPT PRINCIPAL
├── INICIAR_OCULTO.vbs          # Iniciar sem console
├── PARAR_SISTEMA.bat           # Parar servidor
├── RESETAR_SENHA.bat           # Reset senha admin
├── gerar_licenca.bat           # Gerar licença
├── gerar_portatil.bat          # Versão portátil
├── launcher.js                 # Launcher Node.js
│
├── Distribuicao/
│   ├── BUILD_COMPLETO.bat      # Build standalone completo
│   ├── PREPARAR_STANDALONE.bat # Preparar arquivos
│   └── scripts/
│       ├── build-standalone.js
│       └── clean-db.js
│
└── scripts/                    # Scripts diversos
    └── prepare-prod.ts
```

## 🔧 Para o Cliente (Após Instalação)

Após instalar via `Kiasoft Gestão Setup.exe`, o sistema:

1. **Inicia automaticamente** via atalho no desktop
2. **OU** via Menu Iniciar > Kiasoft
3. **OU** manualmente executando o .exe instalado

## ⚙️ Configuração de Auto-Start

Para iniciar com Windows:
1. Copiar `INICIAR_OCULTO.vbs` para:
   ```
   C:\ProgramData\Microsoft\Windows\Start Menu\Programs\Startup
   ```

2. Ou criar tarefa agendada que execute:
   ```
   iniciar_servidor.bat
   ```

---

**RESUMO:** O script principal é `iniciar_servidor.bat` na raiz do projeto frontend!
