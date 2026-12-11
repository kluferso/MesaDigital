# Orquestra o time de agentes do opencode (ver opencode.json + .opencode/commands/time.md).
# Uso:
#   ./orquestrar.ps1 -Task "texto da tarefa" [-Task "segunda" ...]
#   ./orquestrar.ps1                       # le tarefas de tasks.txt (uma por linha, '#' = comentario)
#   $env:MAX_JOBS=4; ./orquestrar.ps1 ...  # concorrência (padrão 2, respeita rate limit free)
#   ./orquestrar.ps1 -NoWorktree -Task "x" # roda sem worktree (ex.: dentro do Orca IDE)
# Cada tarefa roda em git worktree isolado; em 429/529 há retry com backoff exponencial.
param(
  [string[]]$Task = @(),
  [int]$MaxJobs = $(if ($env:MAX_JOBS) { [int]$env:MAX_JOBS } else { 2 }),
  [int]$MaxRetries = 4,
  [switch]$NoWorktree
)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$WorktreesDir = Join-Path $Root ".worktrees"
$LogsDir = Join-Path $WorktreesDir "logs"

if ($Task.Count -eq 0) {
  $tasksFile = Join-Path $Root "tasks.txt"
  if (-not (Test-Path $tasksFile)) {
    Write-Error "Uso: ./orquestrar.ps1 -Task 'tarefa' | ou crie tasks.txt"
    exit 1
  }
  $Task = Get-Content $tasksFile | Where-Object { $_ -match '\S' -and -not $_.TrimStart().StartsWith('#') }
}
if ($Task.Count -eq 0) { Write-Error "Nenhuma tarefa encontrada."; exit 1 }

function Get-Slug([string]$s) {
  $s = $s.ToLower() -replace '[^a-z0-9]+', '-'
  $s.Trim('-').Substring(0, [Math]::Min(40, $s.Trim('-').Length))
}

$jobBlock = {
  param($task, $name, $root, $wt, $log, $maxRetries, $useWorktree)
  if ($useWorktree) {
    if (-not (Test-Path $wt)) {
      git -C $root worktree add -b "agent/$name" $wt *>$null
      if ($LASTEXITCODE -ne 0) {
        git -C $root worktree add $wt "agent/$name" *>$null
        if ($LASTEXITCODE -ne 0) { Write-Output "[$name] FALHA ao criar worktree"; return 1 }
      }
      # Config do time não está versionada: copia para o worktree enxergar o time
      Copy-Item (Join-Path $root "opencode.json") (Join-Path $wt "opencode.json") -ErrorAction SilentlyContinue
      $oc = Join-Path $wt ".opencode"
      New-Item -ItemType Directory -Force -Path $oc | Out-Null
      Copy-Item (Join-Path $root ".opencode\*") $oc -Recurse -Force -ErrorAction SilentlyContinue
    }
    Set-Location $wt
  }
  $attempt = 0; $delay = 10
  while ($true) {
    $attempt++
    Write-Output "[$name] tentativa ${attempt}: $task"
    opencode run "/time $task" *>$log
    if ($LASTEXITCODE -eq 0) { Write-Output "[$name] OK -> $log"; return 0 }
    $content = Get-Content $log -Raw -ErrorAction SilentlyContinue
    if ($content -match '429|529|rate.?limit|too many requests' -and $attempt -lt $maxRetries) {
      Write-Output "[$name] rate limit (429/529); aguardando ${delay}s antes de retry"
      Start-Sleep -Seconds $delay
      $delay *= 2
      continue
    }
    Write-Output "[$name] FALHOU apos $attempt tentativa(s); log: $log"
    return 1
  }
}

New-Item -ItemType Directory -Force -Path $LogsDir | Out-Null
$running = @()
foreach ($t in $Task) {
  while ((Get-Job -State Running).Count -ge $MaxJobs) {
    Start-Sleep -Milliseconds 500
  }
  $name = Get-Slug $t
  $wt = Join-Path $WorktreesDir $name
  $log = Join-Path $LogsDir "$name.log"
  Write-Output "-> Fila: $t"
  $running += Start-Job -ScriptBlock $jobBlock -ArgumentList $t, $name, $Root, $wt, $log, $MaxRetries, (-not $NoWorktree)
}
$running | Wait-Job | Out-Null
$results = $running | Receive-Job
$results | ForEach-Object { Write-Output $_ }
$failed = ($results | Where-Object { $_ -match 'FALHOU' }).Count
Remove-Job -Force $running
Write-Output "Orquestração finalizada. Logs em $LogsDir"
Write-Output "Worktrees: git worktree list ; limpar: git worktree remove <caminho>"
if ($failed -gt 0) { exit 1 } else { exit 0 }
