<#
.SYNOPSIS
  Converte os HTMLs do diagnóstico em PDF com Edge ou Chrome headless.
.DESCRIPTION
  Lê executivo.html, tecnico.html e apresentacao.html de -WorkDir, troca cada marcador
  <!--DIAGRAM:arquivo--> pelo conteúdo do arquivo (na mesma pasta), copia o CSS e o logo
  da skill para uma pasta temporária e grava os PDFs em -OutDir com os nomes finais.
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
  'executivo'    = "1 - Parecer executivo - $Asset.pdf"
  'tecnico'      = "2 - Relatorio tecnico - $Asset.pdf"
  'apresentacao' = "3 - Apresentacao - $Asset.pdf"
}

$build = Join-Path $env:TEMP ('diag-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Force $build, $OutDir | Out-Null
$OutDir = (Resolve-Path $OutDir).Path
Copy-Item (Join-Path $assets '*.css'), (Join-Path $assets 'logo-brq.svg') $build
$utf8 = New-Object Text.UTF8Encoding $false

try {
  foreach ($name in $docs.Keys) {
    $src = Join-Path $WorkDir "$name.html"
    if (-not (Test-Path $src)) { "pulado: $name.html não existe"; continue }
    $html = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8)
    $html = [regex]::Replace($html, '<!--DIAGRAM:([^>]+?)-->', {
      param($m)
      $f = Join-Path $WorkDir $m.Groups[1].Value.Trim()
      if (-not (Test-Path $f)) { throw "Diagrama não encontrado: $f" }
      [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8)
    })
    $tmp = Join-Path $build "$name.html"
    [IO.File]::WriteAllText($tmp, $html, $utf8)
    $pdf = Join-Path $OutDir $docs[$name]
    if (Test-Path $pdf) { Remove-Item $pdf }
    $url = 'file:///' + ($tmp -replace '\\', '/')
    $p = Start-Process -FilePath $Browser -Wait -PassThru -NoNewWindow `
      -RedirectStandardError (Join-Path $build "$name.log") `
      -ArgumentList @('--headless=new', '--disable-gpu', '--no-pdf-header-footer',
                      '--virtual-time-budget=15000', "--print-to-pdf=`"$pdf`"", "`"$url`"")
    if (-not (Test-Path $pdf)) { throw "Falha ao gerar $($docs[$name]) (código $($p.ExitCode))." }
    "$($docs[$name]): $([math]::Round((Get-Item $pdf).Length / 1KB)) KB"
  }
} finally {
  Remove-Item -Recurse -Force $build -ErrorAction SilentlyContinue
}
