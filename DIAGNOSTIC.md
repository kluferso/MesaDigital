## DIAGNOSTIC.md

### 1. Subir servidor
```bash
# Frontend (dev mode)
npm run dev

# Backend (server)
npm start
```>

### 2. Checar /api/health
```bash
curl http://localhost:5000/api/health
```>

### 3. Rodar testes
```bash
npm run test:node
```>

### 4. Build
```bash
npm run build
```>

### 5. Interpretar logs
```bash
# Verificar logs do supervisor
ls .supervisor/

# Analisar arquivo de log específico
cat .supervisor/app.log
```