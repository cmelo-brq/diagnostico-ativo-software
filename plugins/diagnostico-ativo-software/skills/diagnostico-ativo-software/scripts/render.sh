#!/usr/bin/env bash
# Gera os entregáveis do diagnóstico (macOS e Linux): relatórios em Word (.docx, via
# render-docx.js e Node.js) e apresentação em PowerPoint (.pptx, via render-pptx.js) e PDF
# (Chrome/Chromium/Edge headless).
# Uso: bash scripts/render.sh <pasta-de-trabalho> <pasta-de-saida> "<nome do ativo>"
# Troca <!--DIAGRAM:arquivo--> pelo conteúdo do arquivo e grava só os entregáveis na saída.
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

render_docx() {
  local name="$1" final="$2"
  [ -f "$WORK/$name.html" ] || { echo "pulado: $name.html não existe"; return; }
  rm -f "$OUT/$final"
  node "$HERE/scripts/render-docx.js" "$WORK/$name.html" "$OUT/$final" --assets "$ASSETS" --browser "$(command -v "$BROWSER" || echo "$BROWSER")" >/dev/null
  [ -f "$OUT/$final" ] || { echo "Falha ao gerar $final" >&2; exit 1; }
  echo "$final"
}

# Relatórios em Word precisam de Node.js; dependências instaladas na primeira execução.
command -v node >/dev/null 2>&1 || { echo "Node.js não encontrado: é necessário para gerar os .docx e o .pptx." >&2; exit 1; }
{ [ -d "$HERE/scripts/node_modules/docx" ] && [ -d "$HERE/scripts/node_modules/pptxgenjs" ]; } || (cd "$HERE/scripts" && npm install --no-audit --no-fund --silent >/dev/null)

render_docx executivo "1 - Parecer executivo - $ASSET.docx"
render_docx tecnico   "2 - Relatorio tecnico - $ASSET.docx"
render_docx transicao "4 - Relatorio de transicao - $ASSET.docx"
render apresentacao   "3 - Apresentacao - $ASSET.pdf"
if [ -f "$WORK/apresentacao.html" ]; then
  rm -f "$OUT/3 - Apresentacao - $ASSET.pptx"
  node "$HERE/scripts/render-pptx.js" "$WORK/apresentacao.html" "$OUT/3 - Apresentacao - $ASSET.pptx" --assets "$ASSETS" --browser "$(command -v "$BROWSER" || echo "$BROWSER")" >/dev/null
  [ -f "$OUT/3 - Apresentacao - $ASSET.pptx" ] || { echo "Falha ao gerar a apresentação em .pptx" >&2; exit 1; }
  echo "3 - Apresentacao - $ASSET.pptx"
fi
