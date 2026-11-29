# Cài skill "capcut-bds-vlog" cho Claude Code trên máy này.
# Chạy: bấm đúp CAI-DAT.bat  (hoặc: powershell -ExecutionPolicy Bypass -File setup.ps1)
$ErrorActionPreference = 'Stop'
$Root  = $PSScriptRoot
$Src   = Join-Path $Root 'capcut-bds-vlog'
$Dest  = Join-Path $env:USERPROFILE '.claude\skills\capcut-bds-vlog'
$Model = Join-Path $Root 'models\ggml-large-v3-turbo.bin'
$ModelUrl = 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo.bin'

function Step($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Ok($t)   { Write-Host "   OK  $t" -ForegroundColor Green }
function Bad($t)  { Write-Host "   !!  $t" -ForegroundColor Yellow }
function Ask($q)  { (Read-Host "$q [y/N]") -match '^(y|yes|c|co)$' }
function Has($c)  { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function RefreshPath { $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') }

Step 'Node.js (>= 22)'
$nodeOk = $false
if (Has node) { $v = (node -v) -replace 'v',''; if ([int]($v.Split('.')[0]) -ge 22) { $nodeOk = $true; Ok "node $v" } else { Bad "node $v quá cũ" } }
if (-not $nodeOk) {
  if ((Has winget) -and (Ask 'Cài Node.js LTS bằng winget?')) { winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements; RefreshPath }
  else { Bad 'Hãy cài Node.js >= 22 từ https://nodejs.org rồi chạy lại.'; exit 1 }
}

Step 'ffmpeg (có bộ lọc whisper)'
$ffOk = (Has ffmpeg) -and ((ffmpeg -hide_banner -filters 2>$null) -match 'whisper')
if ($ffOk) { Ok (ffmpeg -version | Select-Object -First 1) }
else {
  if ((Has winget) -and (Ask 'Cài ffmpeg (Gyan full build) bằng winget?')) { winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements; RefreshPath }
  else { Bad 'Cần ffmpeg >= 8 bản full (có whisper): https://www.gyan.dev/ffmpeg/builds/' }
}

Step 'Chép skill vào Claude Code'
New-Item -ItemType Directory -Force (Split-Path $Dest) | Out-Null
robocopy $Src $Dest /MIR /XD node_modules /XF config.json /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { Bad "robocopy lỗi $LASTEXITCODE"; exit 1 }
Ok $Dest
Push-Location (Join-Path $Dest 'scripts'); npm install --silent --no-fund --no-audit; Pop-Location
Ok 'npm install xong'

Step 'Model nhận dạng giọng nói Whisper large-v3-turbo (1,6 GB)'
if (-not (Test-Path $Model)) {
  if (Ask "Chưa có model. Tải từ huggingface về $Model ?") {
    New-Item -ItemType Directory -Force (Split-Path $Model) | Out-Null
    curl.exe -L --fail -o $Model $ModelUrl
  } else { Bad 'Bỏ qua — chỉ cần khi muốn đọc lời thoại trong footage.' }
}
if (Test-Path $Model) { Ok $Model }

Step 'Font SVN (chữ tiêu đề)'
$UserFonts = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
New-Item -ItemType Directory -Force $UserFonts | Out-Null
$reg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
foreach ($f in Get-ChildItem (Join-Path $Src 'assets\fonts')) {
  $dst = Join-Path $UserFonts $f.Name
  if ((Test-Path $dst) -or (Test-Path (Join-Path $env:WINDIR "Fonts\$($f.Name)"))) { Ok "$($f.Name) đã có"; continue }
  Copy-Item $f.FullName $dst
  $kind = if ($f.Extension -eq '.otf') { 'OpenType' } else { 'TrueType' }
  New-ItemProperty -Path $reg -Name "$($f.BaseName) ($kind)" -Value $dst -PropertyType String -Force | Out-Null
  Ok "đã cài $($f.Name)"
}

Step 'CapCut'
$cc = Join-Path $env:LOCALAPPDATA 'CapCut'
if (Test-Path (Join-Path $cc 'Apps')) { Ok ('CapCut ' + ((Get-ChildItem (Join-Path $cc 'Apps') -Directory | Select-Object -Last 1).Name)) }
else { Bad 'Chưa thấy CapCut desktop. Cài CapCut, mở 1 lần, đăng nhập, rồi chạy lại setup.' }

Step 'Ghi cấu hình'
$cfg = @{ whisperModel = ($Model -replace '\\','/'); installedFrom = ($Root -replace '\\','/'); installedAt = (Get-Date -Format s) }
[IO.File]::WriteAllText((Join-Path $Dest 'config.json'), ($cfg | ConvertTo-Json), (New-Object Text.UTF8Encoding $false))
node (Join-Path $Dest 'scripts\lib\env.js')

Step 'Claude Code'
if (Has claude) { Ok 'claude có sẵn' } else { Bad 'Chưa có Claude Code CLI — dùng app Claude desktop (tab Code) hoặc cài: https://claude.com/claude-code' }
Write-Host "`nXong. Mở Claude Code trong thư mục video và nói: 'dựng video CapCut theo skill capcut-bds-vlog'." -ForegroundColor Green
