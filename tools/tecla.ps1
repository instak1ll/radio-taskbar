# Pulsa una tecla del sistema, para las pruebas del widget.
# Va con keybd_event y no con SendKeys porque SendKeys no sabe pulsar la tecla
# de Windows.
# Uso: powershell -NoProfile -File tools\tecla.ps1 -Tecla inicio
#      powershell -NoProfile -File tools\tecla.ps1 -Tecla escape
param([ValidateSet('inicio', 'escape')][string]$Tecla = 'inicio')
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class Teclas {
  [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
}
'@

$codigo = if ($Tecla -eq 'escape') { 0x1B } else { 0x5B }
[Teclas]::keybd_event($codigo, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Milliseconds 60
[Teclas]::keybd_event($codigo, 0, 2, [UIntPtr]::Zero)
Write-Output ("tecla {0} pulsada" -f $Tecla)
