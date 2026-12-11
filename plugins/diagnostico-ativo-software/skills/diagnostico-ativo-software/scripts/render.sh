#!/usr/bin/env bash
# Gera os três entregáveis do diagnóstico (macOS e Linux): relatório técnico e relatório executivo
# e de transição em Word (.docx, via render-docx.js) e apresentação em PowerPoint (.pptx, via
# render-pptx.js). Precisa de Node.js e de Chrome/Chromium/Edge.
# Uso: bash scripts/render.sh <pasta-de-trabalho> <pasta-de-saida> "<nome do ativo>"
# Na saída ficam só o .docx e o .pptx; os PDFs de conferência vão para a pasta de trabalho.
set -euo pipefail

WORK="$(cd "$1" && pwd)"; OUT="$2"; ASSET="$3"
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
BROWSER_PATH="$(command -v "$BROWSER" || echo "$BROWSER")"

command -v node >/dev/null 2>&1 || { echo "Node.js não encontrado: é necessário para gerar os .docx e o .pptx." >&2; exit 1; }
{ [ -d "$HERE/scripts/node_modules/docx" ] && [ -d "$HERE/scripts/node_modules/pptxgenjs" ]; } || (cd "$HERE/scripts" && npm install --no-audit --no-fund --silent >/dev/null)

BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
cp "$ASSETS"/*.css "$ASSETS/logo-brq.svg" "$BUILD/"

gerar() {
  local name="$1" final="$2" conv="$3"
  [ -f "$WORK/$name.html" ] || { echo "pulado: $name.html não existe"; return; }
  rm -f "$OUT/$final"
  node "$HERE/scripts/$conv" "$WORK/$name.html" "$OUT/$final" --assets "$ASSETS" --browser "$BROWSER_PATH" >/dev/null
  [ -f "$OUT/$final" ] || { echo "Falha ao gerar $final" >&2; exit 1; }
  echo "$final"
  # PDF de conferência na pasta de trabalho (não é entregável)
  node -e '
    const fs = require("fs"), path = require("path");
    const [work, name, dst] = process.argv.slice(1);
    const html = fs.readFileSync(path.join(work, name + ".html"), "utf8")
      .replace(/<!--DIAGRAM:([^>]+?)-->/g, (_, f) => fs.readFileSync(path.join(work, f.trim()), "utf8"));
    fs.writeFileSync(dst, html);' "$WORK" "$name" "$BUILD/$name.html"
  rm -f "$WORK/conferencia-$name.pdf"
  "$BROWSER" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 \
    --print-to-pdf="$WORK/conferencia-$name.pdf" "file://$BUILD/$name.html" 2>/dev/null || true
}

gerar tecnico             "1 - Relatorio tecnico - $ASSET.docx"                   render-docx.js
gerar executivo-transicao "2 - Relatorio executivo e de transicao - $ASSET.docx" render-docx.js
gerar apresentacao        "3 - Apresentacao - $ASSET.pptx"                        render-pptx.js
