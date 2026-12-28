@echo off
setlocal
cd /d "%~dp0"
if not exist "public\Inicio.html" goto erro
set "DEST=%LOCALAPPDATA%\ExtratorQualitativoYT"
if not exist "%DEST%" mkdir "%DEST%" || goto erro
copy /y "public\Inicio.html" "%DEST%\Inicio.html" >nul || goto erro
for %%i in (LICENSE MIT-extrator.txt MIT-pesquisa.txt README.md) do copy /y "%%i" "%DEST%\" >nul || goto erro
powershell.exe -NoProfile -Command "$ws=New-Object -ComObject WScript.Shell; $s=$ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Extrator Qualitativo YouTube.lnk')); $s.TargetPath=Join-Path $env:DEST 'Inicio.html'; $s.Save()" || goto erro
echo Instalado. Abra o atalho Extrator Qualitativo YouTube na area de trabalho.
pause
exit /b 0
:erro
echo Falha ao instalar. Extraia todo o ZIP ou abra public\Inicio.html.
pause
exit /b 1
