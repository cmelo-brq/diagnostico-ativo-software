#!/usr/bin/env bash
# Converte os HTMLs do diagnóstico em PDF com Chrome/Chromium/Edge headless (macOS e Linux).
# Uso: bash scripts/render.sh <pasta-de-trabalho> <pasta-de-saida> "<nome do ativo>"
# Troca <!--DIAGRAM:arquivo--> pelo conteúdo do arquivo e grava só os PDFs na saída.
set -euo pipefail

WORK="$1"; OUT="$2"; ASSET="$3"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
ASSETS="$HERE/assets"

BROWSER="${BROWSER_BIN:-}"
if [ -z "$BROWSER" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
           "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
           "/Applications/Chromium.app/Contents/MacOS/Chromium" \
           google-chrome google-chrome-stable chromium chromium-browser microsoft-edge; do
    if [ -x "$c" ] || command -v "$c" >/dev/null 2>&1; then BROWSER="$c"; break; fi
  done
fi
[ -n "$BROWSER" ] || { echo "Chrome/Chromium/Edge não encontrado; defina BROWSER_BIN." >&2; exit 1; }

BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
cp "$ASSETS"/*.css "$ASSETS/logo-brq.svg" "$BUILD/"

render() {
  local name="$1" final="$2"
  [ -f "$WORK/$name.html" ] || { echo "pulado: $name.html não existe"; return; }
  python3 - "$WORK" "$name" "$BUILD/$name.html" <<'PY'
import re, sys, pathlib
work, name, dst = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3]
html = (work / f"{name}.html").read_text(encoding="utf-8")
html = re.sub(r"<!--DIAGRAM:([^>]+?)-->", lambda m: (work / m.group(1).strip()).read_text(encoding="utf-8"), html)
pathlib.Path(dst).write_text(html, encoding="utf-8")
PY
  rm -f "$OUT/$final"
  "$BROWSER" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 \
    --print-to-pdf="$OUT/$final" "file://$BUILD/$name.html" 2>/dev/null
  [ -f "$OUT/$final" ] || { echo "Falha ao gerar $final" >&2; exit 1; }
  echo "$final"
}

render executivo    "1 - Parecer executivo - $ASSET.pdf"
render tecnico      "2 - Relatorio tecnico - $ASSET.pdf"
render apresentacao "3 - Apresentacao - $ASSET.pdf"
