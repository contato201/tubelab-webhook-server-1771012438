# TubeLab Webhook Server

Servidor de webhook para integração TubeLab + Lovable.

## 🚀 Deploy no Railway (Passo a Passo)

### Passo 1: Criar conta no Railway
1. Ir para https://railway.app
2. Clicar em "Start a New Project"
3. Fazer login com GitHub

### Passo 2: Conectar este repositório
1. Clicar em "Deploy from GitHub"
2. Selecionar este repositório
3. Clicar em "Deploy"

### Passo 3: Adicionar variáveis de ambiente
1. No dashboard do Railway, ir para "Variables"
2. Adicionar:
   ```
   PORT=3000
   TUBELAB_WEBHOOK_SECRET=sua-chave-secreta-aqui
   TUBELAB_API_KEY=sua-api-key-tubelab
   NODE_ENV=production
   ```

### Passo 4: Copiar URL pública
1. No Railway, copiar a URL pública gerada
2. Exemplo: `https://seu-app.railway.app`

## 🔗 Usar no Webhook da TubeLab

1. Ir para https://tubelab.net/developers
2. Scroll até "Webhooks"
3. Clicar em "Create Webhook"
4. Preencher:
   - **URL DA CARGA ÚTIL**: `https://seu-app.railway.app/webhooks/tubelab`
   - **SEGREDO**: `sua-chave-secreta-aqui` (mesma do .env)
5. Clicar em "Criar Webhook"

## 📊 Endpoints disponíveis

- `POST /webhooks/tubelab` - Recebe webhooks da TubeLab
- `GET /scans` - Lista todos os scans
- `GET /scans/:scanId` - Consulta um scan específico
- `GET /health` - Health check

## 🔐 Segurança

O servidor valida a assinatura de cada webhook usando HMAC-SHA256. Certifique-se de que o `TUBELAB_WEBHOOK_SECRET` é o mesmo em ambos os lugares.

## 📝 Licença

MIT
