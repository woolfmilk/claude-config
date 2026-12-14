# Installs this Claude config (skills, agents, mods, settings, plugins) on a new Windows computer.
# Run from a fresh clone:
#   gh repo clone <user>/claude-config "$env:TEMP\claude-config"; & "$env:TEMP\claude-config\install.ps1"
$ErrorActionPreference = 'Stop'
$Claude = Join-Path $HOME '.claude'
$Url = (git -C $PSScriptRoot remote get-url origin).Trim()
New-Item -ItemType Directory -Force $Claude | Out-Null

if (Test-Path (Join-Path $Claude '.git')) {
    Write-Host 'Already installed: pulling latest...'
    git -C $Claude pull --ff-only
} else {
    $Backup = Join-Path $Claude ('backup-before-sync-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
    foreach ($f in 'settings.json', 'CLAUDE.md') {
        $p = Join-Path $Claude $f
        if (Test-Path $p) {
            New-Item -ItemType Directory -Force $Backup | Out-Null
            Copy-Item $p $Backup
            Write-Host "Backed up $f to $Backup"
        }
    }
    git -C $Claude init -q
    git -C $Claude remote add origin $Url
    git -C $Claude fetch -q origin
    git -C $Claude checkout -f -B main origin/main
    git -C $Claude branch --set-upstream-to=origin/main main
}

$Img = Join-Path $Claude 'skills\img2threejs'
if (-not (Test-Path $Img)) {
    Write-Host 'Cloning img2threejs skill...'
    git clone -q https://github.com/img2threejs/img2threejs.git $Img
}

Write-Host 'Adding plugin marketplaces and installing plugins...'
$Markets = 'mattpocock/skills', 'mksglu/context-mode', 'anthropics/claude-plugins-official', 'artemnovitckii/claude-animation-skills', 'heygen-com/hyperframes'
foreach ($m in $Markets) { claude plugin marketplace add $m }
$Plugins = 'context-mode@context-mode', 'animation-skills@claude-animation-skills', 'hyperframes@hyperframes'
foreach ($p in $Plugins) { claude plugin install $p }

Write-Host ''
Write-Host 'Done. Restart Claude to load everything.'
