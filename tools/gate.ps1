param(
    [ValidateSet('lint', 'typecheck', 'format-check', 'all')]
    [string]$Mode = 'all'
)

$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

$steps = @()
if ($Mode -eq 'all' -or $Mode -eq 'lint') {
    $steps += @{ Name = 'lint'; Args = @('run', 'lint') }
}
if ($Mode -eq 'all' -or $Mode -eq 'typecheck') {
    $steps += @{ Name = 'typecheck'; Args = @('run', 'typecheck') }
}
if ($Mode -eq 'all' -or $Mode -eq 'format-check') {
    $steps += @{ Name = 'format-check'; Args = @('run', 'format:check') }
}

$failed = 0
foreach ($step in $steps) {
    Write-Host "=== $($step.Name) ==="
    $stepArgs = $step.Args
    $npm = Get-Command npm -ErrorAction SilentlyContinue
    if ($null -eq $npm) {
        Write-Host 'npm not found; failing step'
        $failed++
        continue
    }
    & npm @stepArgs
    $code = $LASTEXITCODE
    Write-Host "exit=$code"
    if ($code -ne 0) {
        $failed++
    }
}

Write-Host "gates failed: $failed"
if ($failed -ne 0) {
    exit 1
}
exit 0
