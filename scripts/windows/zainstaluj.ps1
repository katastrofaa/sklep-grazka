<#
  Instalacja synchronizacji sklepu Grazka na komputerze z Symplex Small Business.
  Uruchom: prawy przycisk na pliku -> "Uruchom za pomocą programu PowerShell".
  Tworzy plik ustawien i zadanie w Harmonogramie zadan, ktore co 5 minut uruchamia grazka-sync.ps1.
#>
$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$script = Join-Path $dir 'grazka-sync.ps1'
$configPath = Join-Path $dir 'grazka-sync.config.json'

Write-Host ''
Write-Host 'Synchronizacja sklepu Grażka z Symplex Small Business' -ForegroundColor Cyan
Write-Host ''
$url = Read-Host 'Adres sklepu [https://www.sklepgrazka-wroclaw.pl]'
if (-not $url) { $url = 'https://www.sklepgrazka-wroclaw.pl' }
$token = Read-Host 'Klucz synchronizacji (SYMPLEX_TOKEN z serwera sklepu)'
if ($token.Length -lt 24) { Write-Host 'Klucz jest za krótki (min. 24 znaki).' -ForegroundColor Red; Read-Host 'Enter, aby zamknąć'; exit 1 }
$orders = Read-Host 'Folder na zamówienia [C:\Grazka\zamowienia]'
if (-not $orders) { $orders = 'C:\Grazka\zamowienia' }
$export = Read-Host 'Plik eksportu towarów z Small Business [C:\Grazka\eksport\towary.csv]'
if (-not $export) { $export = 'C:\Grazka\eksport\towary.csv' }

foreach ($d in $orders, (Split-Path -Parent $export)) { if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d | Out-Null } }
@{ shopUrl = $url; token = $token; ordersFolder = $orders; exportFile = $export } | ConvertTo-Json | Set-Content -Path $configPath -Encoding UTF8

$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 4)
Register-ScheduledTask -TaskName 'Grazka - synchronizacja sklepu' -Action $action -Trigger $trigger -Settings $settings -Description 'Zamówienia ze sklepu internetowego do folderu i stany z Small Business do sklepu' -Force | Out-Null

Write-Host ''
Write-Host 'Sprawdzam połączenie...' -ForegroundColor Cyan
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $script
Write-Host ''
Get-Content (Join-Path $dir 'grazka-sync.log') -Encoding UTF8 -ErrorAction SilentlyContinue | Select-Object -Last 5
Write-Host ''
Write-Host "Gotowe. Zamówienia będą pojawiać się w: $orders" -ForegroundColor Green
Write-Host "Eksport towarów z Small Business zapisuj jako: $export" -ForegroundColor Green
Read-Host 'Enter, aby zamknąć'
