#!/usr/bin/env bash
# Servidor stdio do Browser MCP (pacote local). A extensão Chrome conecta em ws://127.0.0.1:9009.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
MCP_ENTRY="$ROOT/node_modules/@browsermcp/mcp/dist/index.js"

if [[ ! -f "$MCP_ENTRY" ]]; then
  echo "browsermcp: rode npm install em $ROOT" >&2
  exit 1
fi

export PATH="$(dirname "$NODE_BIN"):${PATH:-}"
exec "$NODE_BIN" "$MCP_ENTRY"