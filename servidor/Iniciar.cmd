@echo off
setlocal
cd /d "%~dp0"
if not exist node.exe goto falta
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop';$dir=Join-Path $env:LOCALAPPDATA 'VozesServidor';New-Item -Type Directory -Path $dir -Force | Out-Null;$file=Join-Path $dir 'chave.dpapi';if((Test-Path $file) -and $env:VOZES_RESET -ne '1'){$s=Get-Content -LiteralPath $file | ConvertTo-SecureString}else{$s=Read-Host 'Cole a chave do YouTube (oculta) e pressione Enter' -AsSecureString;if($s.Length -lt 20){throw 'Chave incompleta'};$s | ConvertFrom-SecureString | Set-Content -LiteralPath $file};try{$env:YOUTUBE_API_KEY=([System.Net.NetworkCredential]::new('',$s)).Password.Trim(); & .\node.exe --disable-warning=ExperimentalWarning .\voz.cjs;exit $LASTEXITCODE}finally{Remove-Item Env:YOUTUBE_API_KEY -ErrorAction SilentlyContinue}"
if errorlevel 1 pause
exit /b
:falta
echo Extraia o ZIP inteiro antes de iniciar.
pause
