param([ValidatePattern('^v[0-9]+\.[0-9]+\.[0-9]+ = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
if (-not $Version) { $Version = "v" + (Get-Content -Raw (Join-Path $root 'package.json') | ConvertFrom-Json).version }
$dist = Join-Path $root 'dist'
if (-not (Test-Path -LiteralPath (Join-Path $dist 'index.html'))) {
    throw 'Run npm test before packaging.'
}
$output = Join-Path $root 'release'
New-Item -ItemType Directory -Path $output -Force | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Write-ReleaseZip($path, $base, $files) {
    $archive = [IO.Compression.ZipFile]::Open($path, 'Create')
    try {
        foreach ($file in $files | Sort-Object FullName) {
            $entry = [IO.Path]::GetRelativePath($base, $file.FullName).Replace('\', '/')
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $entry, 'Optimal') | Out-Null
        }
    } finally {
        $archive.Dispose()
    }
}

$source = foreach ($directory in @('.github', 'src', 'public', 'scripts', 'cms', 'docs')) {
    Get-ChildItem -LiteralPath (Join-Path $root $directory) -File -Recurse -Force
}
$source += foreach ($file in @('.gitignore', 'package.json', 'firebase.json', 'Dockerfile', '.dockerignore', 'README.md', 'CHANGELOG.md', 'DEPLOYMENT_GUIDE.md', 'LICENSE', 'ASSET_PROVENANCE.md')) {
    Get-Item -LiteralPath (Join-Path $root $file) -Force
}
$sitePath = Join-Path $output "portfolio-$Version-website.zip"
$sourcePath = Join-Path $output "portfolio-$Version-source.zip"
foreach ($path in @($sitePath, $sourcePath)) {
    if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path }
}
Write-ReleaseZip $sitePath $dist (Get-ChildItem -LiteralPath $dist -File -Recurse -Force)
Write-ReleaseZip $sourcePath $root $source
Get-FileHash -LiteralPath $sitePath, $sourcePath -Algorithm SHA256 |
    ForEach-Object { "$($_.Hash.ToLowerInvariant())  $(Split-Path $_.Path -Leaf)" } |
    Set-Content -LiteralPath (Join-Path $output 'SHA256SUMS.txt') -Encoding ascii
Get-ChildItem -LiteralPath $output -File | Select-Object Name, Length
)][string]$Version)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $root 'dist'
if (-not (Test-Path -LiteralPath (Join-Path $dist 'index.html'))) {
    throw 'Run npm test before packaging.'
}
$output = Join-Path $root 'release'
New-Item -ItemType Directory -Path $output -Force | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Write-ReleaseZip($path, $base, $files) {
    $archive = [IO.Compression.ZipFile]::Open($path, 'Create')
    try {
        foreach ($file in $files | Sort-Object FullName) {
            $entry = [IO.Path]::GetRelativePath($base, $file.FullName).Replace('\', '/')
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $entry, 'Optimal') | Out-Null
        }
    } finally {
        $archive.Dispose()
    }
}

$source = foreach ($directory in @('.github', 'src', 'public', 'scripts', 'cms')) {
    Get-ChildItem -LiteralPath (Join-Path $root $directory) -File -Recurse -Force
}
$source += foreach ($file in @('.gitignore', 'package.json', 'firebase.json', 'Dockerfile', '.dockerignore', 'README.md', 'CHANGELOG.md', 'DEPLOYMENT_GUIDE.md', 'LICENSE', 'ASSET_PROVENANCE.md', 'docs/PORTFOLIO_LATEST_AUDIT.md')) {
    Get-Item -LiteralPath (Join-Path $root $file) -Force
}
$sitePath = Join-Path $output 'portfolio-v5.0.0-website.zip'
$sourcePath = Join-Path $output 'portfolio-v5.0.0-source.zip'
foreach ($path in @($sitePath, $sourcePath)) {
    if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path }
}
Write-ReleaseZip $sitePath $dist (Get-ChildItem -LiteralPath $dist -File -Recurse -Force)
Write-ReleaseZip $sourcePath $root $source
Get-FileHash -LiteralPath $sitePath, $sourcePath -Algorithm SHA256 |
    ForEach-Object { "$($_.Hash.ToLowerInvariant())  $(Split-Path $_.Path -Leaf)" } |
    Set-Content -LiteralPath (Join-Path $output 'SHA256SUMS.txt') -Encoding ascii
Get-ChildItem -LiteralPath $output -File | Select-Object Name, Length
