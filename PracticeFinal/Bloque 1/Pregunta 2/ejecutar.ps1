# Repite todas las ejecuciones y guarda las salidas en evidencias/.
# Uso: powershell -ExecutionPolicy Bypass -File .\ejecutar.ps1
Set-Location $PSScriptRoot
$env:FORCE_COLOR = '0'

function Invoke-Prueba($archivo, $argumentos) {
    # cmd /c guarda los bytes tal cual (UTF-8); PowerShell 5.1 dañaría las tildes.
    cmd /c "npx playwright test $argumentos > evidencias\$archivo 2>&1"
    Write-Host "$archivo -> exit $LASTEXITCODE"
}

Invoke-Prueba 'a-catalogo.txt' 'tests/original.spec.ts -g "ver cat" --workers=1'
Invoke-Prueba 'b-login.txt'    'tests/original.spec.ts -g "iniciar ses" --workers=1'
Invoke-Prueba 'c-ambos.txt'    'tests/original.spec.ts --workers=1'

# 2.4 sin sincronizar: 5 ejecuciones dejadas al azar
$env:SIN_SINCRONIZAR = '1'
1..5 | ForEach-Object { Invoke-Prueba "d0-sin-sincronizar-$_.txt" 'tests/concurrencia-original.spec.ts --repeat-each=2' }
Remove-Item Env:SIN_SINCRONIZAR

# 2.4 problema y corrección: 5 ejecuciones, cada una con servidor nuevo
1..5 | ForEach-Object { Invoke-Prueba "d-problema-$_.txt" 'tests/concurrencia-original.spec.ts --repeat-each=2' }
1..5 | ForEach-Object { Invoke-Prueba "e-correccion-$_.txt" 'tests/concurrencia-aislada.spec.ts --repeat-each=2' }

# Opcional
Invoke-Prueba 'f-scope-worker.txt' 'tests/scope-worker.spec.ts --workers=1'
