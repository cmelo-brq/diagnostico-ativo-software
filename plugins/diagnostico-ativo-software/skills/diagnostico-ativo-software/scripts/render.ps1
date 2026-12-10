<#
.SYNOPSIS
  Gera os entregáveis do diagnóstico: relatórios em Word (.docx) e apresentação em PowerPoint (.pptx) e PDF.
.DESCRIPTION
  Lê executivo.html, tecnico.html, transicao.html e apresentacao.html de -WorkDir e troca cada marcador
  <!--DIAGRAM:arquivo--> pelo conteúdo do arquivo (na mesma pasta).
  executivo, tecnico e transicao viram .docx com render-docx.js (Node.js; o navegador rasteriza capa
  e diagramas). apresentacao vira .pptx editável (render-pptx.js) e PDF de slides (Edge ou Chrome headless).
  Nenhum HTML é escrito em -OutDir.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/render.ps1 -WorkDir C:\t\diag -OutDir C:\entrega -Asset "meu-sistema"
#>
param(
  [Parameter(Mandatory)][string]$WorkDir,
  [Parameter(Mandatory)][string]$OutDir,
  [Parameter(Mandatory)][string]$Asset,
  [string]$Browser
)
$ErrorActionPreference = 'Stop'
$assets = Join-Path (Split-Path $PSScriptRoot -Parent) 'assets'

if (-not $Browser) {
  $cands = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
  )
  $Browser = $cands | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if (-not $Browser) { throw 'Edge ou Chrome não encontrado. Informe o executável com -Browser.' }
}

$docs = [ordered]@{
  'executivo'    = "1 - Parecer executivo - $Asset.docx"
  'tecnico'      = "2 - Relatorio tecnico - $Asset.docx"
  'transicao'    = "4 - Relatorio de transicao - $Asset.docx"
  'apresentacao' = "3 - Apresentacao - $Asset.pdf"
}

$build = Join-Path $env:TEMP ('diag-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Force $build, $OutDir | Out-Null
$OutDir = (Resolve-Path $OutDir).Path

# Word e PowerPoint: render-docx.js e render-pptx.js (Node). Instala as dependências na primeira execução.
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js não encontrado: é necessário para gerar os .docx e o .pptx.' }
if (-not ((Test-Path (Join-Path $PSScriptRoot 'node_modules\docx')) -and (Test-Path (Join-Path $PSScriptRoot 'node_modules\pptxgenjs')))) {
  Push-Location $PSScriptRoot; try { npm install --no-audit --no-fund --silent | Out-Null } finally { Pop-Location }
}
Copy-Item (Join-Path $assets '*.css'), (Join-Path $assets 'logo-brq.svg') $build
$utf8 = New-Object Text.UTF8Encoding $false

try {
  foreach ($name in $docs.Keys) {
    $src = Join-Path $WorkDir "$name.html"
    if (-not (Test-Path $src)) { "pulado: $name.html não existe"; continue }
    if ($docs[$name].EndsWith('.docx')) {
      $out = Join-Path $OutDir $docs[$name]
      if (Test-Path $out) { Remove-Item $out }
      & node (Join-Path $PSScriptRoot 'render-docx.js') $src $out --assets $assets --browser $Browser | Out-Null
      if ($LASTEXITCODE -ne 0 -or -not (Test-Path $out)) { throw "Falha ao gerar $($docs[$name])." }
      "$($docs[$name]): $([math]::Round((Get-Item $out).Length / 1KB)) KB"
    }
    $html = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8)
    $html = [regex]::Replace($html, '<!--DIAGRAM:([^>]+?)-->', {
      param($m)
      $f = Join-Path $WorkDir $m.Groups[1].Value.Trim()
      if (-not (Test-Path $f)) { throw "Diagrama não encontrado: $f" }
      [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8)
    })
    $tmp = Join-Path $build "$name.html"
    [IO.File]::WriteAllText($tmp, $html, $utf8)
    # .docx: também imprime o HTML em PDF na pasta de trabalho, só para conferência visual
    $pdf = if ($docs[$name].EndsWith('.docx')) { Join-Path (Resolve-Path $WorkDir) "conferencia-$name.pdf" } else { Join-Path $OutDir $docs[$name] }
    if (Test-Path $pdf) { Remove-Item $pdf }
    $url = 'file:///' + ($tmp -replace '\\', '/')
    $p = Start-Process -FilePath $Browser -Wait -PassThru -NoNewWindow `
      -RedirectStandardError (Join-Path $build "$name.log") `
      -ArgumentList @('--headless=new', '--disable-gpu', '--no-pdf-header-footer',
                      '--virtual-time-budget=15000', "--print-to-pdf=`"$pdf`"", "`"$url`"")
    if (-not (Test-Path $pdf)) { throw "Falha ao gerar $(Split-Path $pdf -Leaf) (código $($p.ExitCode))." }
    if (-not $docs[$name].EndsWith('.docx')) { "$($docs[$name]): $([math]::Round((Get-Item $pdf).Length / 1KB)) KB" }
    if ($name -eq 'apresentacao') {
      $pptx = Join-Path $OutDir "3 - Apresentacao - $Asset.pptx"
      if (Test-Path $pptx) { Remove-Item $pptx }
      & node (Join-Path $PSScriptRoot 'render-pptx.js') $src $pptx --assets $assets --browser $Browser | Out-Null
      if ($LASTEXITCODE -ne 0 -or -not (Test-Path $pptx)) { throw 'Falha ao gerar a apresentação em .pptx.' }
      "3 - Apresentacao - $Asset.pptx: $([math]::Round((Get-Item $pptx).Length / 1KB)) KB"
    }
  }
} finally {
  Remove-Item -Recurse -Force $build -ErrorAction SilentlyContinue
}
