<#
  Synchronizacja sklepu internetowego Grazka z Symplex Small Business (wersja bez platnych modulow).
  Uruchamiany przez Harmonogram zadan Windows co 5 minut (instaluje go zainstaluj.ps1). Za kazdym razem:
   1. pobiera nowe zamowienia ze sklepu do folderu zamowien (CSV + XML do importu w SB) i pokazuje powiadomienie,
   2. jesli plik eksportu towarow z SB jest nowszy niz ostatnio wyslany - wysyla go do sklepu (ceny i stany).
  Ustawienia: grazka-sync.config.json obok tego pliku. Dziennik: grazka-sync.log.
#>
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$configPath = Join-Path $dir 'grazka-sync.config.json'
$statePath = Join-Path $dir 'grazka-sync.state.json'
$logPath = Join-Path $dir 'grazka-sync.log'

function Write-Log([string]$msg) {
  $line = (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  ' + $msg
  Add-Content -Path $logPath -Value $line -Encoding UTF8
  if ((Get-Item $logPath).Length -gt 1MB) {
    $keep = Get-Content $logPath -Encoding UTF8 | Select-Object -Last 2000
    Set-Content -Path $logPath -Value $keep -Encoding UTF8
  }
}

function Show-Notice([string]$title, [string]$text) {
  try {
    Add-Type -AssemblyName System.Windows.Forms, System.Drawing
    $n = New-Object System.Windows.Forms.NotifyIcon
    $n.Icon = [System.Drawing.SystemIcons]::Information
    $n.Visible = $true
    $n.ShowBalloonTip(10000, $title, $text, [System.Windows.Forms.ToolTipIcon]::Info)
    Start-Sleep -Seconds 8
    $n.Dispose()
  } catch { }
}

function Get-ErrorText($err) {
  try {
    $r = $err.Exception.Response
    if ($r) {
      $body = (New-Object System.IO.StreamReader($r.GetResponseStream(), [System.Text.Encoding]::UTF8)).ReadToEnd()
      $j = $body | ConvertFrom-Json
      if ($j.error) { return [string]$j.error }
    }
  } catch { }
  return $err.Exception.Message
}

# Windows PowerShell 5.1 czyta JSON bez charset jako ISO-8859-1 - dekodujemy UTF-8 samodzielnie
function Invoke-Json([string]$uri, [string]$method = "Get", $body = $null) {
  $p = @{ Uri = $uri; Method = $method; Headers = $headers; UseBasicParsing = $true; TimeoutSec = 120 }
  if ($body) { $p.Body = $body; $p.ContentType = "text/csv" }
  $r = Invoke-WebRequest @p
  return [System.Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()) | ConvertFrom-Json
}

$cfg = Get-Content $configPath -Raw -Encoding UTF8 | ConvertFrom-Json
$state = @{ lastOrder = ''; lastExport = '' }
if (Test-Path $statePath) {
  $s = Get-Content $statePath -Raw -Encoding UTF8 | ConvertFrom-Json
  $state.lastOrder = [string]$s.lastOrder
  $state.lastExport = [string]$s.lastExport
}
$base = ([string]$cfg.shopUrl).TrimEnd('/')
$headers = @{ Authorization = 'Bearer ' + $cfg.token }
if (-not (Test-Path $cfg.ordersFolder)) { New-Item -ItemType Directory -Path $cfg.ordersFolder | Out-Null }

# 1. Nowe zamowienia
try {
  $since = [uri]::EscapeDataString($state.lastOrder)
  $res = Invoke-Json "$base/api/symplex/orders?since=$since"
  $new = @($res.orders | Sort-Object createdAt)
  foreach ($o in $new) {
    foreach ($fmt in 'csv', 'xml') {
      $target = Join-Path $cfg.ordersFolder ($o.number + '.' + $fmt)
      Invoke-WebRequest -Uri "$base/api/symplex/orders/$($o.number)?format=$fmt" -Headers $headers -OutFile $target -UseBasicParsing -TimeoutSec 60
    }
    $state.lastOrder = [string]$o.createdAt
    $sum = '{0:N2} zł' -f ($o.total / 100)
    Write-Log "Nowe zamówienie $($o.number): $($o.customer.name), $sum, $($o.shipping.name)"
  }
  if ($new.Count -eq 1) { Show-Notice 'Nowe zamówienie ze sklepu' ("$($new[0].number) – " + ('{0:N2} zł' -f ($new[0].total / 100)) + " – $($new[0].shipping.name)") }
  elseif ($new.Count -gt 1) { Show-Notice 'Nowe zamówienia ze sklepu' "$($new.Count) nowe zamówienia w folderze $($cfg.ordersFolder)" }
} catch {
  Write-Log ('BŁĄD pobierania zamówień: ' + (Get-ErrorText $_))
}

# 2. Ceny i stany z Small Business
if ($cfg.exportFile -and (Test-Path $cfg.exportFile)) {
  $f = Get-Item $cfg.exportFile
  $stamp = $f.LastWriteTimeUtc.ToString('o')
  # plik musi byc zapisany do konca: czekamy, az przez 30 s sie nie zmienia
  if ($stamp -ne $state.lastExport -and ((Get-Date).ToUniversalTime() - $f.LastWriteTimeUtc).TotalSeconds -gt 30) {
    try {
      $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
      $r = Invoke-Json "$base/api/symplex/products" "Post" $bytes
      $state.lastExport = $stamp
      Write-Log "Wysłano stany i ceny: $($r.products) towarów (bez stanu: $($r.outOfStock))."
    } catch {
      $msg = Get-ErrorText $_
      $state.lastExport = $stamp  # ten sam zly plik nie bedzie wysylany w kolko
      Write-Log ('BŁĄD wysyłki stanów: ' + $msg)
      Show-Notice 'Sklep: nie zaktualizowano stanów' $msg
    }
  }
}

$state | ConvertTo-Json | Set-Content -Path $statePath -Encoding UTF8
