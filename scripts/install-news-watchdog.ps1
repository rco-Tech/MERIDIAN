#Requires -Version 5.1
<#
    Register the Meridian newswire watchdog as a Windows Scheduled Task.

    It runs every 5 minutes while you are logged on. The watchdog only
    dispatches the Pages workflow when the published edition is older than
    20 minutes and no deploy is already running. It uses the existing `gh`
    login; no token is stored in the task.

    Remove it with:
      Unregister-ScheduledTask -TaskName "Meridian News Watchdog" -Confirm:$false
#>

$ErrorActionPreference = "Stop"

$taskName = "Meridian News Watchdog"
$repo = Split-Path -Parent $PSScriptRoot
$script = Join-Path $PSScriptRoot "news-watchdog.mjs"
$node = (Get-Command node -ErrorAction Stop).Source

if (-not (Test-Path -LiteralPath $script)) {
    throw "Watchdog script not found: $script"
}

$action = New-ScheduledTaskAction `
    -Execute $node `
    -Argument ('"{0}"' -f $script) `
    -WorkingDirectory $repo

$trigger = New-ScheduledTaskTrigger `
    -Once `
    -At (Get-Date).AddMinutes(1) `
    -RepetitionInterval (New-TimeSpan -Minutes 5)

$settings = New-ScheduledTaskSettingsSet `
    -StartWhenAvailable `
    -MultipleInstances IgnoreNew `
    -ExecutionTimeLimit (New-TimeSpan -Minutes 4) `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries

$principal = New-ScheduledTaskPrincipal `
    -UserId "$env:USERDOMAIN\$env:USERNAME" `
    -LogonType Interactive `
    -RunLevel Limited

Register-ScheduledTask `
    -TaskName $taskName `
    -Action $action `
    -Trigger $trigger `
    -Settings $settings `
    -Principal $principal `
    -Force | Out-Null

Write-Host "Registered '$taskName'."
Write-Host "It runs every 5 minutes while $env:USERNAME is logged on."
Write-Host "Log: $env:LOCALAPPDATA\Meridian\news-watchdog.log"
