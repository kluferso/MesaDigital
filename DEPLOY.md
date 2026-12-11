# Guia de Deploy - Mesa Digital

Este documento descreve como preparar e implantar a aplicação **Mesa Digital**, uma plataforma de ensaio musical online com suporte a WebRTC e Socket.IO.

## Pré-requisitos

- Node.js 16+
- Servidor com suporte a HTTPS (obrigatório para WebRTC/Microfone)
- Servidor com suporte a WebSockets (Socket.IO)

## Instalação e Build

O projeto utiliza uma estrutura monorepo simplificada onde o Node.js serve tanto a API quanto o frontend estático.

1. **Instalar Dependências**:
   ```bash
   npm install
   ```

2. **Build do Frontend**:
   O servidor Node.js serve os arquivos estáticos da pasta `build/`. Você deve gerar o build de produção do React antes de iniciar o servidor.
   ```bash
   npm run build
   ```

## Estrutura de Pastas

- `/server`: Código do backend (Node.js/Express/Socket.IO)
- `/src`: Código do frontend (React)
- `/public`: Assets estáticos
- `/uploads`: Diretório para armazenamento de partituras (PDFs)
- `/build`: Frontend compilado (gerado pelo `npm run build`)

## Executando em Produção

Para iniciar o servidor em produção:

```bash
# Define a porta (opcional, padrão 5000) e inicia
set PORT=8080 && node server/index.js
# ou
npm start
```

### Persistência de Arquivos
O sistema permite upload de partituras que são salvas na pasta `uploads/`. Certifique-se de que esta pasta tenha permissões de escrita e seja persistida entre deploys (volume persistente em Docker/K8s).

## Configuração de HTTPS (Obrigatório)

O navegador **bloqueará** o acesso ao microfone e câmera se o site não estiver servido via HTTPS (exceto em localhost).

- **VPS (Nginx + Certbot):** Configure o Nginx como proxy reverso para a porta do Node.js e use Certbot para SSL gratuito.
- **Heroku/Railway/Render:** O HTTPS é gerenciado automaticamente pela plataforma.

## Configuração de WebRTC (STUN/TURN)

Para produção, recomenda-se configurar servidores TURN próprios para garantir conectividade através de firewalls restritivos. Atualmente o projeto usa servidores STUN públicos do Google.

Para configurar servidores ICE personalizados, edite `src/services/webrtc/WebRTCManager.js`.

## Variáveis de Ambiente

- `PORT`: Porta do servidor (padrão: 5000)
- `NODE_ENV`: Define o ambiente (development/production)

## Solução de Problemas Comuns

- **Erro "GetUserMedia"**: Verifique se está usando HTTPS.
- **Conexão cai**: Verifique se as portas UDP (WebRTC) não estão bloqueadas pelo firewall.
- **Metrônomo dessincronizado**: A latência da rede pode variar. O sistema usa sincronização NTP-like para minimizar isso.
- **Uploads falhando**: Verifique as permissões da pasta `uploads/`.


## Deploy no Render (referencia unificada)

# Guia de Deploy no Render.com - 100% Gratuito

## Pré-requisitos
- Conta no GitHub com o projeto MesaDigital
- Conta no Render.com (grátis em https://render.com)

## Passo a Passo (5 minutos)

### 1. Criar Conta no Render
1. Acesse https://render.com
2. Clique em "Sign Up"
3. Faça login com GitHub (recomendado)

### 2. Conectar Repositório
1. No dashboard do Render, clique em "New +"
2. Selecione "Web Service"
3. Clique em "Connect GitHub"
4. Autorize o Render a acessar seu GitHub
5. Selecione o repositório `kluferso/MesaDigital`

### 3. Configurar o Deploy (Automático via render.yaml)
O arquivo `render.yaml` configura automaticamente o deploy:

**Configurações automáticas (render.yaml):**
- **Name**: mesa-digital
- **Runtime**: Node.js
- **Plan**: Free
- **Build Command**: `npm ci && npm run build` (npm ci é recomendado pelo Render)
- **Start Command**: `npm start`
- **Port**: 5000
- **Node Environment**: production

**Variáveis de ambiente (automáticas via render.yaml):**
- PORT: 5000
- NODE_ENV: production

### 4. Deploy
1. Clique em "Create Web Service"
2. Aguarde o build (3-5 minutos)
3. O Render fornecerá uma URL como: `https://mesa-digital.onrender.com`

**Nota sobre a configuração:**
- Arquivo `.nvmrc` especifica Node.js 20 LTS (18 está EOL)
- Arquivo `render.yaml` configura automaticamente o deploy
- Render detecta e aplica as configurações do render.yaml
- Build command inclui `npm install` para garantir dependências

## Limitações do Plano Gratuito
- **Sleep**: Aplicações "dormem" após 15min inatividade
- **Wake-up**: Primeiro acesso após sleep leva ~30 segundos
- **RAM**: 512MB
- **CPU**: Compartilhado
- **Bandwidth**: 100GB/mês

**Para ensaio com 5 pessoas**: Funciona perfeitamente! Basta alguém acessar o site 5min antes do ensaio para "acordar" o servidor.

## Deploy Automático
Toda vez que você fizer `git push` para a branch `main`, o Render fará deploy automático.

## Acessar a Aplicação
Após o deploy, acesse: `https://mesa-digital.onrender.com`

## Troubleshooting

### Erro: "Application failed to start"
- Verifique os logs em "Logs" no dashboard do Render
- Certifique-se que o `package.json` tem o script `start`

### Erro: "Port already in use"
- O Render define automaticamente a porta via variável de ambiente
- O código já está configurado para usar `process.env.PORT || 5000`

### Aplicação não "acorda"
- Acesse a URL diretamente no navegador
- Aguarde até 30 segundos para o primeiro carregamento

### Upload de arquivos não funciona
- No plano gratuito, arquivos são perdidos ao reiniciar
- Para persistência, considere upgrade para plano pago ou usar serviço externo (AWS S3, Cloudinary)

## Dicas para Melhor Performance

### 1. Manter Servidor Ativo
Antes do ensaio, alguém deve acessar o site 5 minutos antes.

### 2. Monitorar Logs
No dashboard do Render, acesse "Logs" para ver erros em tempo real.

### 3. Variáveis de Ambiente Adicionais
Se precisar adicionar mais variáveis:
1. No dashboard do serviço
2. Vá em "Environment"
3. Adicione novas variáveis

## URL Personalizada (Opcional)
Para usar domínio próprio:
1. No dashboard, vá em "Domains"
2. Adicione seu domínio
3. Configure DNS conforme instruções do Render

## Suporte
- Documentação: https://render.com/docs
- Status: https://status.render.com
