#!/usr/bin/env bash
# Limpa processos Browser MCP e portas antigas (9009 = 0.1.x) e atuais (9010–9012).
pkill -9 -f 'mcp-server-browsermcp' 2>/dev/null || true
pkill -9 -f '@browsermcp/mcp/dist/index.js' 2>/dev/null || true
pkill -9 -f 'browser-mcp-daemon' 2>/dev/null || true

for port in 9009 9010 9011 9012; do
  if command -v lsof >/dev/null 2>&1; then
  pids=$(lsof -ti:"$port" 2>/dev/null || true)
    if [[ -n "$pids" ]]; then
      kill -9 $pids 2>/dev/null || true
    fi
  fi
done

if command -v cmd.exe >/dev/null 2>&1; then
  for port in 9009 9010 9011 9012; do
    cmd.exe /c "for /f \"tokens=5\" %a in ('netstat -ano ^| findstr :${port} ^| findstr LISTENING') do taskkill /F /PID %a" 2>/dev/null || true
  done
fi
echo "browsermcp cleanup done"