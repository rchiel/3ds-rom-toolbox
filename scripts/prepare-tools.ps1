Param(
    [string]$SourceBinDir = ""
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$OutDir = Join-Path $ProjectRoot "src-tauri\resources\bin\windows-x64"
$BinRoot = Join-Path $ProjectRoot "src-tauri\resources\bin"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

if ($SourceBinDir -and (Test-Path $SourceBinDir)) {
    foreach ($f in @("ctrtool.exe", "makerom.exe", "decrypt.exe", "ctrdecrypt.exe")) {
        $src = Join-Path $SourceBinDir $f
        if (Test-Path $src) {
            Copy-Item $src (Join-Path $OutDir $f) -Force
            Write-Host "已复制 $f -> $OutDir"
        }
    }
    $seed = Join-Path $SourceBinDir "seeddb.bin"
    if (Test-Path $seed) {
        Copy-Item $seed (Join-Path $BinRoot "seeddb.bin") -Force
        Write-Host "已复制 seeddb.bin -> $BinRoot"
    }
}

Write-Host "`n当前 windows-x64 工具目录内容："
Get-ChildItem -Path $OutDir -ErrorAction SilentlyContinue | Select-Object Name, Length
