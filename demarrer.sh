#!/usr/bin/env bash
# Installe ce qui manque, démarre l'application et l'ouvre dans le navigateur (Linux et Mac).
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null || ! node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 20 || (a === 20 && b >= 19) ? 0 : 1)'; then
  echo "Il faut Node.js 20.19 ou plus récent (24 conseillé) : https://nodejs.org"
  exit 1
fi
# Réinstalle seulement si la liste des outils a changé.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then npm ci; fi
(
  for _ in $(seq 60); do
    if curl -fs -o /dev/null http://localhost:3000/connexion; then
      { command -v xdg-open >/dev/null && xdg-open http://localhost:3000; } || { command -v open >/dev/null && open http://localhost:3000; } || true
      break
    fi
    sleep 1
  done
) >/dev/null 2>&1 &
exec npm run dev -- -p 3000
