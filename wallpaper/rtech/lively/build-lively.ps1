param(
    [string]$Destination = (Join-Path $env:LOCALAPPDATA "Lively Wallpaper\Library\wallpapers\meridian-rtech")
)

$ErrorActionPreference = "Stop"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = (Resolve-Path (Join-Path $here "..\..\..")).Path
$sourceHtml = Join-Path $repoRoot "index.html"

if (-not (Test-Path $sourceHtml)) {
    throw "Could not find the Meridian site at $sourceHtml"
}

New-Item -ItemType Directory -Force -Path $Destination | Out-Null

$html = [System.IO.File]::ReadAllText($sourceHtml)
$html = $html -replace '\s*<link rel="manifest" href="site\.webmanifest">', ''
if ($html -notmatch "wallpaper\.css") {
    $html = $html -replace "</head>", "  <link rel=`"stylesheet`" href=`"wallpaper.css`">`r`n</head>"
}

$assetDir = Join-Path $Destination "assets"
New-Item -ItemType Directory -Force -Path $assetDir | Out-Null
Copy-Item (Join-Path $repoRoot "assets\favicon.svg") -Destination (Join-Path $assetDir "favicon.svg") -Force

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText((Join-Path $Destination "index.html"), $html, $utf8NoBom)

Copy-Item (Join-Path $here "wallpaper.css") -Destination (Join-Path $Destination "wallpaper.css") -Force
Copy-Item (Join-Path $here "LivelyInfo.json") -Destination (Join-Path $Destination "LivelyInfo.json") -Force

Write-Host "Lively project written to: $Destination"
Write-Host "Open Lively -> Add Wallpaper -> select that folder, or run:"
Write-Host "  Lively.exe setwp --file `"$Destination`""
