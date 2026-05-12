# 🔐 Passo 1: Instalar mkcert

## Opções de Instalação

### Opção A: Chocolatey (Recomendado)

**Se você já tem Chocolatey instalado:**

```powershell
# Executar como Administrador
choco install mkcert
```

**Se NÃO tem Chocolatey:**

Pode instalar com:
```powershell
# PowerShell como Admin
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
```

Depois:
```powershell
choco install mkcert
```

---

### Opção B: Download Manual (Mais Simples!)

1. **Baixe mkcert.exe:**
   - Acesse: https://github.com/FiloSottile/mkcert/releases/latest
   - Procure por: `mkcert-vX.X.X-windows-amd64.exe`
   - Baixe o arquivo

2. **Renomeie e mova:**
   ```powershell
   # Renomeie para mkcert.exe
   # Mova para a pasta do projeto:
   move Downloads\mkcert-*.exe C:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend\mkcert.exe
   ```

3. **Teste:**
   ```powershell
   cd C:\Users\MUNDO CRIAT\Documents\SOFTWARE_DE_GESTAO\frontend
   .\mkcert.exe --version
   ```

---

## Depois de Instalar

Execute o seguinte comando **como Administrador**:

```powershell
# Tornar mkcert uma autoridade certificadora confiável
mkcert -install
```

Você verá:
```
Created a new local CA 💥
The local CA is now installed in the system trust store! ⚡️
```

---

## ✅ Verificação

```powershell
# Verificar versão
mkcert --version

# Deve mostrar algo como:
# v1.4.4
```

---

**AGUARDE CONFIRMAÇÃO antes de prosseguir para o Passo 2!**

Me diga qual opção você escolheu e se conseguiu instalar com sucesso.
