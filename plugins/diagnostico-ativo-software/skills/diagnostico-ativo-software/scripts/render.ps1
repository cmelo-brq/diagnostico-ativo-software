<#
.SYNOPSIS
  Gera os três entregáveis do diagnóstico: dois relatórios em Word (.docx) e a apresentação em PowerPoint (.pptx).
.DESCRIPTION
  Lê tecnico.html, executivo-transicao.html e apresentacao.html de -WorkDir. Os marcadores
  <!--DIAGRAM:arquivo--> são trocados pelo conteúdo do arquivo (na mesma pasta).
  tecnico e executivo-transicao viram .docx com render-docx.js (Node.js; o navegador rasteriza capa
  e diagramas). apresentacao vira .pptx editável com render-pptx.js.
  Em -OutDir ficam só o .docx e o .pptx. Para conferência visual, cada HTML também é impresso em
  PDF na pasta de trabalho (conferencia-<nome>.pdf), nunca na entrega.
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

# nome do HTML na pasta de trabalho -> arquivo entregue e conversor
$docs = [ordered]@{
  'tecnico'             = @{ out = "1 - Relatorio tecnico - $Asset.docx";                   conv = 'render-docx.js' }
  'executivo-transicao' = @{ out = "2 - Relatorio executivo e de transicao - $Asset.docx"; conv = 'render-docx.js' }
  'apresentacao'        = @{ out = "3 - Apresentacao - $Asset.pptx";                        conv = 'render-pptx.js' }
}

$build = Join-Path $env:TEMP ('diag-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Force $build, $OutDir | Out-Null
$OutDir = (Resolve-Path $OutDir).Path
$WorkDir = (Resolve-Path $WorkDir).Path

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
    $out = Join-Path $OutDir $docs[$name].out
    if (Test-Path $out) { Remove-Item $out }
    & node (Join-Path $PSScriptRoot $docs[$name].conv) $src $out --assets $assets --browser $Browser | Out-Null
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $out)) { throw "Falha ao gerar $($docs[$name].out)." }
    "$($docs[$name].out): $([math]::Round((Get-Item $out).Length / 1KB)) KB"

    # PDF de conferência na pasta de trabalho (não é entregável)
    $html = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8)
    $html = [regex]::Replace($html, '<!--DIAGRAM:([^>]+?)-->', {
      param($m)
      $f = Join-Path $WorkDir $m.Groups[1].Value.Trim()
      if (-not (Test-Path $f)) { throw "Diagrama não encontrado: $f" }
      [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8)
    })
    $tmp = Join-Path $build "$name.html"
    [IO.File]::WriteAllText($tmp, $html, $utf8)
    $pdf = Join-Path $WorkDir "conferencia-$name.pdf"
    if (Test-Path $pdf) { Remove-Item $pdf }
    $url = 'file:///' + ($tmp -replace '\\', '/')
    $null = Start-Process -FilePath $Browser -Wait -PassThru -NoNewWindow `
      -RedirectStandardError (Join-Path $build "$name.log") `
      -ArgumentList @('--headless=new', '--disable-gpu', '--no-pdf-header-footer',
                      '--virtual-time-budget=15000', "--print-to-pdf=`"$pdf`"", "`"$url`"")
    if (-not (Test-Path $pdf)) { "aviso: PDF de conferência de $name não foi gerado" }
  }
} finally {
  Remove-Item -Recurse -Force $build -ErrorAction SilentlyContinue
}
