#!/usr/bin/env bash
# Orquestra o time de agentes do opencode (ver opencode.json + .opencode/commands/time.md).
# Uso:
#   ./orquestrar.sh "texto da tarefa" ["segunda tarefa" ...]
#   ./orquestrar.sh                 # le tarefas de tasks.txt (uma por linha, '#' = comentario)
#   MAX_JOBS=4 ./orquestrar.sh ...  # concorrência (padrão 2, respeita rate limit free)
#   ./orquestrar.sh --no-worktree "tarefa"   # roda sem worktree (ex.: dentro do Orca IDE)
# Cada tarefa roda em git worktree isolado; em 429/529 há retry com backoff exponencial.
set -uo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKTREES_DIR="$ROOT_DIR/.worktrees"
LOGS_DIR="$WORKTREES_DIR/logs"
MAX_JOBS="${MAX_JOBS:-2}"
MAX_RETRIES="${MAX_RETRIES:-4}"
USE_WORKTREE=1

if [ "${1:-}" = "--no-worktree" ]; then
  USE_WORKTREE=0
  shift
fi

tasks=()
if [ "$#" -gt 0 ]; then
  tasks=("$@")
elif [ -f "$ROOT_DIR/tasks.txt" ]; then
  while IFS= read -r line; do
    line="${line#"${line%%[![:space:]]*}"}"   # trim esquerda
    [[ -z "$line" || "$line" == \#* ]] && continue
    tasks+=("$line")
  done < "$ROOT_DIR/tasks.txt"
else
  echo "Uso: $0 [--no-worktree] 'tarefa 1' ['tarefa 2' ...]  (ou crie tasks.txt)" >&2
  exit 1
fi
[ "${#tasks[@]}" -gt 0 ] || { echo "Nenhuma tarefa encontrada." >&2; exit 1; }

slug() {
  echo "$1" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9' '-' | cut -c1-40
}

run_task() {
  local task="$1" name branch wt log attempt delay
  name="$(slug "$task")"
  [ -n "$name" ] || name="tarefa"
  branch="agent/$name"
  wt="$WORKTREES_DIR/$name"
  log="$LOGS_DIR/$name.log"
  mkdir -p "$LOGS_DIR"

  if [ "$USE_WORKTREE" -eq 1 ]; then
    if [ ! -d "$wt" ]; then
      if ! git -C "$ROOT_DIR" worktree add -b "$branch" "$wt" >/dev/null 2>&1; then
        # branch já existe? reutiliza o worktree/branch existente
        git -C "$ROOT_DIR" worktree add "$wt" "$branch" >/dev/null 2>&1 || {
          echo "[$name] FALHA ao criar worktree" | tee -a "$LOGS_DIR/status.txt" >&2
          return 1
        }
      fi
      # Config do time não está versionada: copia para o worktree enxergar o time
      cp "$ROOT_DIR/opencode.json" "$wt/" 2>/dev/null || true
      mkdir -p "$wt/.opencode"
      cp -R "$ROOT_DIR/.opencode/." "$wt/.opencode/" 2>/dev/null || true
    fi
    cd "$wt" || return 1
  fi

  attempt=0
  delay=10
  while :; do
    attempt=$((attempt + 1))
    echo "[$name] tentativa $attempt: $task"
    if opencode run "/time $task" >"$log" 2>&1; then
      echo "OK $name" >> "$LOGS_DIR/status.txt"
      echo "[$name] OK -> $log"
      return 0
    fi
    if grep -qiE '429|529|rate.?limit|too many requests' "$log" && [ "$attempt" -lt "$MAX_RETRIES" ]; then
      echo "[$name] rate limit (429/529); aguardando ${delay}s antes de retry"
      sleep "$delay"
      delay=$((delay * 2))
      continue
    fi
    echo "FAIL $name" >> "$LOGS_DIR/status.txt"
    echo "[$name] FALHOU apos $attempt tentativa(s); log: $log" >&2
    return 1
  done
}

rm -f "$LOGS_DIR/status.txt" 2>/dev/null || true
mkdir -p "$LOGS_DIR"

for t in "${tasks[@]}"; do
  while [ "$(jobs -rp | wc -l)" -ge "$MAX_JOBS" ]; do
    sleep 1
  done
  run_task "$t" &
done
wait

echo "--- Resumo ---"
[ -f "$LOGS_DIR/status.txt" ] && sort "$LOGS_DIR/status.txt"
fails=$(grep -c '^FAIL' "$LOGS_DIR/status.txt" 2>/dev/null || true)
echo "Orquestração finalizada. Logs em $LOGS_DIR"
echo "Worktrees: git worktree list ; limpar: git worktree remove <caminho>"
[ "${fails:-0}" -eq 0 ] || exit 1
