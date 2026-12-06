
$repo = $PSScriptRoot
$delay = 30

Write-Host "Lokou Studios Auto-Sync is running..."
Write-Host "Watching for file changes..."

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $repo
$watcher.IncludeSubdirectories = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]'FileName, LastWrite, DirectoryName'
$watcher.EnableRaisingEvents = $true

$lastChange = Get-Date

$handler = {
    $global:lastChange = Get-Date
}

Register-ObjectEvent $watcher Changed -Action $handler | Out-Null
Register-ObjectEvent $watcher Created -Action $handler | Out-Null
Register-ObjectEvent $watcher Deleted -Action $handler | Out-Null
Register-ObjectEvent $watcher Renamed -Action $handler | Out-Null

$global:lastChange = Get-Date

while ($true) {
    Start-Sleep -Seconds 2

    if ((Get-Date) - $global:lastChange -gt [TimeSpan]::FromSeconds($delay)) {
        $global:lastChange = Get-Date

        git -C $repo add .
        git -C $repo commit -m "Auto-update website"
        git -C $repo push

        Write-Host "Sync attempted at $(Get-Date)"
    }
}
