# KIASOFT - Sistema de Gestão v0.3.3

Bem-vindo ao **Kiasoft**, sua solução inteligente para gestão empresarial. Este sistema foi desenvolvido para ser robusto, portátil e fácil de usar.

## 🚀 Como Começar

Siga os passos abaixo para instalar e configurar o sistema em seu ambiente.

### 1. Preparação (Anti-Vírus)
> [!IMPORTANT]
> Devido à natureza portátil deste software, alguns antivírus (como o Windows Defender) podem bloquear ou apagar arquivos falsamente.

- Se arquivos sumirem ou o sistema não abrir:
- Adicione a pasta do projeto às **EXCLUSÕES** do seu antivírus.

### 2. Instalação (Novo Cliente)
1. Descompacte o arquivo ZIP completamente.
2. Navegue até a pasta do sistema.
3. Execute: `frontend/criar_atalho.bat` (ou o atalho correspondente na raiz).
4. Clique no ícone **Kiasoft Gestão** criado na sua Área de Trabalho.
5. Configure sua empresa acessando a rota `/setup`.

---

## 🔄 Atualização (Cliente Existente)
> [!WARNING]
> **PRESERVE SEU BANCO DE DADOS!** Siga estes passos rigorosamente para não perder dados.

1. **Antes de atualizar**:
   - Localize o arquivo `dev.db` dentro da pasta `frontend/prisma`.
   - Faça uma cópia de segurança do `dev.db` em um local seguro.
2. **Após colocar a nova versão**:
   - Cole o arquivo `dev.db` de volta em `frontend/prisma/dev.db`, substituindo o arquivo existente.
3. **Finalização**:
   - Execute o sistema normalmente. O banco de dados será atualizado automaticamente se necessário.

---

## 🛠 Resolução de Problemas

| Problema | Solução |
| :--- | :--- |
| **"O sistema não conseguiu localizar..."** | O antivírus pode ter apagado arquivos. Restaure da lixeira ou descompacte novamente. |
| **"Porta 3000 já em uso"** | Outro programa está usando a porta. Reinicie o computador. |
| **Janela fecha imediatamente** | Verifique se todos os arquivos (`node.exe`, `server.js`) estão na pasta correta. |

---

© 2026 Kiasoft. Todos os direitos reservados.
