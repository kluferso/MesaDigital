# Operação do orquestrador (frota) e painel

## Visão geral
A frota está instalada no projeto (`.supervisor/`) e usa scripts globais em
`%USERPROFILE%\.config\opencode\tools\` (os mesmos usados no C:\website):

| Script | Função |
|---|---|
| `AutoRun-Global.ps1` | Loop autônomo: lê `tasks.txt`, roda passadas via `orquestrar-global.ps1`, faz prune de concluídas, opcionalmente abre o painel (`-StartPanel`). **Nunca commita.** |
| `orquestrar-global.ps1` | Executa as tarefas com até 4 agentes em paralelo, governor de cota, rotação de modelos `:free`, fallback local (Ollama). |
| `Painel-Global.ps1` | Gera `.supervisor/painel.html` ao vivo (`-Watch N` atualiza a cada N s). |
| `TrafficGovernor.ps1` / `FreeModelRotation.ps1` / `AgentFleet.ps1` / `FleetCommit.ps1` / `Backlog-Global.ps1` | Governança de cota, rotação, execução, checkpoint/merge e backlog. |

Arquivos de estado/saída em `C:\Users\klufe\orca\MesaDigital\.supervisor\`:
- `painel.html` (painel), `auto-run.log`, `auto-pass-XXX.log`, `agent/*.log`, `alerts.log`,
  `fleet.log`, `server-info.json`, `tasks-arquivadas.txt`, `done/<slug>.json` (done-markers),
  `provider-health.json`, `model-health.json`, `free-models-discovered.txt`, `verify/`.

## Rodar (o jeito que funciona)
> ⚠️ O wrapper `.supervisor\auto-run.ps1` tem bug: ele repassa switches via `@Rest` e o
> PowerShell os trata como **posicionais** (`-StartPanel` caiu em `-WaitForPid`).
> **Chame o script global direto** com parâmetros nomeados.

Uma passada limitada (recomendado para controlar):
```powershell
$g = Join-Path $env:USERPROFILE '.config\opencode\tools\AutoRun-Global.ps1'
Start-Process powershell -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',$g,
  '-Root','C:\Users\klufe\orca\MesaDigital','-StartPanel','-MaxPasses','1','-PassMinutes','20') -WindowStyle Hidden
```

Modo contínuo por cota (infinito por cota; usa `supervisor-config.json` `MaxHours=0`):
```powershell
$g = Join-Path $env:USERPROFILE '.config\opencode\tools\AutoRun-Global.ps1'
Start-Process powershell -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',$g,
  '-Root','C:\Users\klufe\orca\MesaDigital','-StartPanel') -WindowStyle Hidden
```

Só um dry-run (não faz requisição; mostra fila/papéis/modelos):
```powershell
& powershell -NoProfile -ExecutionPolicy Bypass -File `
  (Join-Path $env:USERPROFILE '.config\opencode\tools\orquestrar-global.ps1') `
  -Root C:\Users\klufe\orca\MesaDigital -DryRun
```

## Painel ao vivo
- Geração: `Painel-Global.ps1 -Root C:\Users\klufe\orca\MesaDigital -Watch 5` cria/atualiza `.supervisor\painel.html`
  (ou `.supervisor\painel.ps1 -Watch 5`, wrapper idêntico ao do website).
- Ver no navegador (servidor Python estático):
```powershell
python -m http.server 8787 --bind 127.0.0.1 --directory C:\Users\klufe\orca\MesaDigital\.supervisor
```
- URL local: http://localhost:8787/painel.html

## Cota e rotação de modelos free
- Governador (`~/.config/opencode/fleet.json`): plano efetivo **1500 req/dia**, teto **140/h**, intervalo base **30s**, `maxRpm=18`.
- Ledger: `%USERPROFILE%\.config\opencode\state\requests.csv` (uma linha por requisição).
- Estado: `.supervisor\model-health.json`, `.supervisor\free-models-discovered.txt`, `.supervisor\provider-health.json`.
- Ordem: OpenRouter `:free` primeiro (1000 req/dia após top-up de 10 créditos all-time), OpenCode `*-free` como fallback.
  Rate limit de modelo marca cooldown do modelo; `free-models-per-day` marca cooldown do **provedor** até 00:00 UTC.
- Híbrido local (Ollama): hoje cai no preflight (`HYBRID-OFF`) e é desligado com segurança; roda só cloud `:free`.

## MesaDigital é repositório git (diferente do website)
- Cada papel trabalha em worktree próprio: `.worktrees\<role>` no branch `agent/<role>`.
- Ao terminar, o motor exige **verify** (`npm run build`), faz **checkpoint** no worktree e **merge** (`--no-ff`) no `main`.
- Só marca concluído (`done/<slug>.json`) e arquiva a tarefa se o verify passar.
- Tarefa que falha é promovida para papel mais forte (`promote`, máx. `maxPromotions`).
- **Nunca** rodar `git push`; identidade efêmera `opencode-fleet <fleet@localhost>`.
- Backlog automático (`Backlog-Global.ps1`) quando a fila esvazia (caps `maxPerCycle`/`maxPerDay`/`minHoursBetween`).

## Verificar se está rodando
```powershell
Get-CimInstance Win32_Process -Filter "Name='powershell.exe' OR Name='python.exe' OR Name='opencode.exe'" |
  Where-Object { $_.CommandLine -match 'AutoRun-Global|orquestrar-global|Painel-Global|http.server 8787' } |
  Select-Object ProcessId, CommandLine
Get-Content C:\Users\klufe\orca\MesaDigital\.supervisor\auto-run.log -Tail 10
```

## Parar
```powershell
# derruba frota e painel (NÃO apaga nada)
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
  Where-Object { $_.CommandLine -match 'AutoRun-Global|orquestrar-global|Painel-Global' -and $_.CommandLine -match 'MesaDigital' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
# derruba só o servidor do painel (Python :8787)
Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
  Where-Object { $_.CommandLine -match 'http.server 8787' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
```

## Armadilhas conhecidas
1. **Wrapper `auto-run.ps1` quebra com switches** -> chame `AutoRun-Global.ps1` direto.
2. **Worktrees**: não edite manualmente `.worktrees/` nem o `main` enquanto houver passada rodando; o merge exige `main` limpo.
3. **Verify**: `npm run build` roda no worktree; sem verify OK a tarefa não é marcada como concluída.
4. **`-MaxPasses 1`** encerra após uma passada; sem isso, o `AutoRun` roda em modo por cota (infinito).
5. Procure sempre `=== FIM: passes=N ===` no `auto-run.log` para saber que a frota terminou (sem isso ela dorme e retoma no reset).
