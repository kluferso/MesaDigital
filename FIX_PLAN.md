# FIX_PLAN — Reparar e refatorar o Mesa Digital

Estado atual: o app **não inicia**. Este plano guia as 5 fases de correção (fila em `tasks.txt`).
Regras: não commitar/push/rebase; ao fim de cada fase, deixar diff limpo e verificável.

## Fase 1 — Backend ligar (crítico)

Arquivos: `server/index.js`, `server/handlers/socketHandlers.js` (novo), `server/routes/api.js` (novo), `server/config/config.js`, `server/middleware/static.js`, `server/services/uploadService.js`, `package.json`

1. Adicionar `dotenv`, `helmet`, `winston` ao `package.json` raiz; `npm install`.
2. Corrigir `server/services/uploadService.js` (linhas ~9 e ~46): redeclaração `let upload`/`const upload` causa SyntaxError no require.
3. Corrigir caminhos: `server/config/config.js` uploadDir → `server/uploads`; `server/middleware/static.js` deve servir `build/` da raiz do repo e `server/uploads` (hoje aponta `server/build` e `server/middleware/uploads`).
4. Criar `server/handlers/socketHandlers.js`: fusão corrigida do monolito inline de `server/index.js` (io.on('connection'), ~L77–491) + `server/socketHandlers.js`, com o Map `rooms` em nível de módulo exportado. Handlers: `create_room`/`join_room`/`leave_room`/`list_rooms` (responder via ACK callback, sem emitir `rooms_list` quando houver callback), `chat_message`, `share_file`, `toggle_audio/video`, `update_user_position`, `metronome_start/stop/tempo_change`, `time_sync`, playlist `music_*` em memória por sala, eco de `ping_request`→`ping_response` e `request_reconnect` (ver payload esperado em `src/services/connection/ConnectionMonitor.js:80-98`). Corrigir: `socket.leave(socket.roomId)` chamado depois de `roomId=null` (index.js ~L427-429,460-462) — sair da sala ANTES de nullar; bug `room.users.some()/.find()` sobre Map (socketHandlers.js:155,161) — usar `for...of`/`.get`. Emitir `user_joined` com payload `{user:{id,name,instrument,hasMedia,isAdmin}}`.
5. Criar `server/routes/api.js`: `GET/POST/DELETE /events` e `/setlists` via `persistenceService`; `POST /upload` via `uploadService`; `/music/search` e `/music/stream` → 501 `{erro:'em breve'}`.
6. Reescrever `server/index.js` (~80 linhas): express+http+io, requires corretos dos módulos acima, **um único** `server.listen(config.port)` (remover duplo listen/~L45+518-522), chamar a sinalização WebRTC (`server/webrtc/signaling.js`) passando o Map `rooms` exportado pelos handlers, servindo o build do React no fallback SPA. **Deletar o webhook de deploy** (~index.js:493-511) que executa `execSync('bash ~/update_app.sh')` sem autenticação.
7. **Não criar** `roomService`/`musicService` (importes fantasmas; remover os requires). Deletar `server/socketHandlers.js` (substituído) e `server/controllers/persistence.js` (duplicata de `services/persistenceService.js`).
8. Verificar: `node server/index.js` sobe sem erro; `curl http://localhost:5000/api/events` responde JSON.

## Fase 2 — Unificar sockets no cliente

Arquivos: `src/config.js`, `src/contexts/SocketContext.jsx`, `src/hooks/useMusicPlayer.js`; deletar `src/hooks/useSocket.js`

- `SocketContext` (singleton de módulo) é o **único** ponto de conexão socket do app.
- `src/config.js`: respeitar `process.env.REACT_APP_SERVER_URL`; senão, mesma origem (`window.location.origin`) em produção; em dev depender do `proxy` do package.json (localhost:5000). Remover porta 5000 hardcoded.
- `useMusicPlayer.js:2` deve importar `useSocket` do `SocketContext`, não de `hooks/useSocket` (que cria 3ª conexão com URL própria).

## Fase 3 — Correção de bugs

Arquivos: `src/components/EnhancedLoginScreen.jsx`, `src/components/studio/ParticipantCard.jsx`, `src/services/webrtc/RoomManager.js`, `src/contexts/webrtc/WebRTCContext.js`, `src/components/studio/EnhancedStudioRoom.jsx`, `src/App.jsx`

1. **Criação de sala** (`EnhancedLoginScreen.jsx ~L276,285`): usar o `{room}` retornado no ACK de `create_room` (o servidor gera o id; código atual navega usando o nome digitado → `/room/X` não bate com a sala do socket). Listagem de salas: consumir o ACK de `list_rooms` em vez de esperar evento `rooms_list` (que nunca chega quando há callback).
2. **Mudo** (`ParticipantCard.jsx:167,337`): `onClick={onToggleAudio}` passa o MouseEvent como booleano → trocar para `onClick={() => onToggleAudio(!audioEnabled)}` (mesmo padrão correto já usado em MixerPanel.jsx:191).
3. **RoomManager** (`src/services/webrtc/RoomManager.js:163,166,195-233,530-532`): guardar handlers nomeados em `this` + flag `_roomHandlersBound` para registrar `user_joined/user_left/chat_message` uma única vez; remover com referência (`socket.off(evt, handler)`); **nunca** `socket.off('chat_message')` sem referência (mata o listener de `ChatPanel.jsx:79`).
4. **WebRTCContext.js:249-274**: `init()` roda dobrado (efeito em `socket.connected` + listener `connect`) criando múltiplos RoomManagers; usar `initializedRef` como guard e manter a instância em ref para o cleanup funcionar. Criar/resume do `AudioContext` somente após gesto do usuário (tela de entrada da sala), nunca no mount.
5. **EnhancedStudioRoom.jsx**: mover `RoomHeader` (~:746), `NavigationTabs` (~:851) e `MobileNavDrawer` (~:880) — definidos dentro do componente, remontam a cada render — para escopo de módulo; substituir `getConnectionQualityScore` (~:731, `Math.sin(Date.now())` falso) pelas qualidades reais (`userQualities`/evento `connection_quality`).
6. **ErrorBoundary**: `src/components/common/ErrorBoundary.jsx` existe mas não é montado — envolver as rotas em `App.jsx`.
7. **user_joined**: consumidores vivos devem ler `{user:{id,name,...}}` (forma que o servidor emite), não `{userId,userName}`.

## Fase 4 — Eliminar código morto

Antes de apagar cada arquivo, confirmar com grep que não é importado por nada alcançável de `src/index.js`/`src/App.jsx`.

- Frontend mortos: `src/contexts/webrtc/WebRTCContext.jsx` (shadowed pelo .js), cluster de `src/components/studio/StudioRoom.jsx` + componentes só dele (MixerBoard, FullMixerView, FullMixerDialog, InitializingScreen, RoomHeader do cluster antigo, ControlPanel, ParticipantsPanel, SettingsDialog, GlobalVisualizer, StatisticsDialog, AudioControls, ConnectionQualityIndicator, UserVolumeControl), `src/components/Login.jsx`, `LoginScreen.jsx`, `src/contexts/RoomContext.jsx`, `src/components/VideoPanel.jsx`, `src/hooks/useWebRTC.js`, `src/layouts/MainLayout.jsx` (importa `../components/Room` inexistente), `src/theme/index.js` (shadowed por `src/theme.js`), hooks/utils órfãos (`useAudioInterfaces`, `useAudioAnalyser`, `useMediaDevices`, `useTheme`, `arrayUtils`, `safeUtils`), `common/Navbar.jsx`, `ThemeContext.js`, `ThemeToggle.jsx`, `src/i18n/locales/pt.json`. Ajustar `public/index.html`: remover links a `favicon.ico`/`logo192.png` que não existem.
- Legado Python/scripts (servidor Node substituiu tudo): `server/*.py` (flask_app, index.py, config.py, music_service, wsgi, minimal_wsgi, pythonanywhere_wsgi, webhook_handler, webhook_wsgi, manual_deploy, update_from_github), `server/deploy.sh`, `server/update_app.sh`, `server/pythonanywhere.conf`, `requirements.txt` (raiz e `server/`), `server/package.json`+`server/package-lock.json` (órfão — o entry autoritativo é o package.json raiz), `Untitled-1.txt`, `temp_music_player/`, `ghost_client.js`, `.trae/`, `server/node_modules/`.
- CI/Docs: deletar `.github/workflows/pythonanywhere-deploy.yml` (implanta app Python inexistente); unificar `DEPLOY.md`/`DEPLOY_RAILWAY.md`/`DEPLOY_RENDER.md` num único `DEPLOY.md` (Render).

## Fase 5 — Config, deploy e segurança

- Node 20 em tudo: `.nvmrc` (já=20), `Dockerfile` (`node:18-alpine` → `node:20-alpine`), `render.yaml` (fixar `nodeVersion: "20"`).
- Build consistente entre Docker e Render: mesmo comando de install (`npm ci --legacy-peer-deps` — testar `npm ci` sem a flag; se passar, remover dos dois).
- `.gitignore`: `/node_modules` → `**/node_modules` (hoje `server/node_modules` escapa do ignore).
- CORS: remover combinação inválida `origin: ['*']` + `credentials: true` (`server/middleware/security.js:11-17`, `server/config/config.js:20-22`) → refletir origin (`origin: true`) sem credentials.
- `helmet` com CSP liberada em dev (`NODE_ENV!==production`).

## Verificação final

1. `npm install` → `node server/index.js` sobe sem TypeError → `npm run build` conclui.
2. E2E (2 navegadores em http://localhost:5000): criar sala (URL = id do servidor) → entrar na 2ª janela pelo id → cards sem duplicação → mudo funciona local e no par → chat sobrevive a leave/rejoin → compartilhar arquivo (URL /uploads carrega) → metrônomo start/stop/tempo sincronizado → agenda/setlist CRUD persiste.
