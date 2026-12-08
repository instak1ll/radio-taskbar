# Clic de raton de verdad en una coordenada de pantalla.
# Sirve para probar cosas que dependen del foco real de Windows, que un clic
# sintetico dentro de la pagina no reproduce.
#   powershell -NoProfile -File tools\clic.ps1 -X 1500 -Y 1410
param([int]$X = 100, [int]$Y = 100, [switch]$Derecho)
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class Clic {
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint banderas, uint dx, uint dy, uint datos, UIntPtr extra);
}
'@

$abajo = if ($Derecho) { 0x0008 } else { 0x0002 }
$arriba = if ($Derecho) { 0x0010 } else { 0x0004 }

[void][Clic]::SetCursorPos($X, $Y)
Start-Sleep -Milliseconds 140
[Clic]::mouse_event($abajo, 0, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Milliseconds 70
[Clic]::mouse_event($arriba, 0, 0, 0, [UIntPtr]::Zero)
Write-Output "clic $(if ($Derecho) { 'derecho' } else { 'izquierdo' }) en $X,$Y"
