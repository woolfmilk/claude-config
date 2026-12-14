# Uploads new/changed skills and settings from this computer, and pulls changes made on other computers.
# Run:  & "$HOME\.claude\sync.ps1"
$Claude = Join-Path $HOME '.claude'
git -C $Claude add -A
git -C $Claude diff --cached --quiet
if (-not $?) { git -C $Claude commit -q -m ('Sync from ' + $env:COMPUTERNAME + ' ' + (Get-Date -Format 'yyyy-MM-dd HH:mm')) }
git -C $Claude pull --rebase -q
git -C $Claude push -q
git -C $Claude log -1 --format='Synced: %h %s'
