# Crea (o rehace) el acceso directo del Escritorio de Notas Taskbar.
# Tambien sirve para activar el arranque con Windows copiando ese mismo acceso a
# la carpeta de Inicio.
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\instalar.ps1
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\instalar.ps1 -ArranqueConWindows
param([switch]$ArranqueConWindows)
$ErrorActionPreference = 'Stop'

$proyecto = Split-Path -Parent $PSScriptRoot
$escritorio = [Environment]::GetFolderPath('Desktop')
$destino = Join-Path $escritorio 'Notas Taskbar.lnk'

$shell = New-Object -ComObject WScript.Shell
$acceso = $shell.CreateShortcut($destino)
$acceso.TargetPath = 'C:\Windows\System32\wscript.exe'
$acceso.Arguments = '"' + (Join-Path $proyecto 'Notas Taskbar.vbs') + '"'
$acceso.WorkingDirectory = $proyecto
$acceso.IconLocation = (Join-Path $proyecto 'build\icono.ico') + ',0'
$acceso.Description = 'Notas rapidas ancladas a la barra de tareas'
$acceso.Save()
Write-Output "acceso creado: $destino"

if ($ArranqueConWindows) {
    $inicio = Join-Path ([Environment]::GetFolderPath('Startup')) 'Notas Taskbar.lnk'
    Copy-Item $destino $inicio -Force
    Write-Output "arranque con Windows activado: $inicio"
}
