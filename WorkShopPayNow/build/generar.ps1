#Requires -Version 7
<#
.SYNOPSIS
    Genera el DOCX y el PDF del taller a partir de Taller_PagosYa_Pruebas.md.

.DESCRIPTION
    1. Renderiza los diagramas Mermaid de build/diagramas a figuras/*.png (mmdc).
    2. Crea la plantilla de estilos build/plantilla.docx.
    3. Convierte el Markdown a DOCX con pandoc, la plantilla y el filtro de portada.
    4. Aplica el posproceso (estilo de tablas y propiedades del archivo).
    5. Abre el DOCX en Word para actualizar el índice y exportar el PDF.

.EXAMPLE
    ./build/generar.ps1
    ./build/generar.ps1 -SinDiagramas   # reutiliza las figuras existentes
#>
param(
    [switch]$SinDiagramas,
    [switch]$SinPdf
)

$ErrorActionPreference = 'Stop'
$build = $PSScriptRoot
$raiz = Split-Path -Parent $build
$nombre = 'Taller_PagosYa_Pruebas'
$md = Join-Path $raiz "$nombre.md"
$docx = Join-Path $raiz "$nombre.docx"
$pdf = Join-Path $raiz "$nombre.pdf"

function Invoke-Paso([string]$Descripcion, [scriptblock]$Accion) {
    Write-Host "==> $Descripcion" -ForegroundColor Cyan
    & $Accion
    if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "Falló: $Descripcion (código $LASTEXITCODE)" }
}

foreach ($herramienta in 'pandoc', 'python') {
    if (-not (Get-Command $herramienta -ErrorAction SilentlyContinue)) { throw "Falta $herramienta en el PATH." }
}

if (-not $SinDiagramas) {
    Invoke-Paso 'Diagramas Mermaid' {
        $config = Join-Path $build 'diagramas/mermaid.json'
        Get-ChildItem (Join-Path $build 'diagramas') -Filter '*.mmd' | ForEach-Object {
            $png = Join-Path $raiz "figuras/$($_.BaseName).png"
            mmdc -q -i $_.FullName -o $png -c $config -b white -s 3
            if ($LASTEXITCODE -ne 0) { throw "mmdc falló con $($_.Name)" }
            Write-Host "    $($_.BaseName).png"
        }
    }
}

Invoke-Paso 'Plantilla de estilos' {
    python (Join-Path $build 'plantilla.py') (Join-Path $build 'plantilla.docx')
}

Invoke-Paso 'Markdown a DOCX (pandoc)' {
    Push-Location $raiz
    try {
        pandoc "$nombre.md" `
            --from markdown-tex_math_dollars-subscript-superscript `
            --to docx `
            --reference-doc build/plantilla.docx `
            --lua-filter build/portada.lua `
            --resource-path . `
            --columns 20 `
            --syntax-highlighting tango `
            --output "$nombre.docx"
    }
    finally { Pop-Location }
}

Invoke-Paso 'Posproceso del DOCX' {
    python (Join-Path $build 'postproceso.py') $docx $md
}

if ($SinPdf) { return }

Invoke-Paso 'Índice y PDF (Microsoft Word)' {
    $word = New-Object -ComObject Word.Application
    try {
        $word.Visible = $false
        $word.DisplayAlerts = 0
        $doc = $word.Documents.Open($docx, $false, $false, $false)
        foreach ($toc in $doc.TablesOfContents) { $null = $toc.Update() }
        $null = $doc.Fields.Update()
        $doc.Save()
        # 17 = PDF, 0 = optimizado para impresión, 1 = marcadores desde los títulos
        $doc.ExportAsFixedFormat($pdf, 17, $false, 0, 0, 1, 1, 0, $true, $true, 1, $true, $true, $false)
        $doc.Close($false)
    }
    finally {
        $word.Quit()
        $null = [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
    }
}

Write-Host "Listo:`n  $docx`n  $pdf" -ForegroundColor Green
