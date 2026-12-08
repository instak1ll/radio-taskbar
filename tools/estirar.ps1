# Arrastra el raton de verdad desde un punto: sirve para probar que la ventana de
# la nota se puede estirar desde la esquina.
#   powershell -NoProfile -File tools\estirar.ps1 -X 1000 -Y 700 -Dx 40 -Dy 30
param([int]$X = 100, [int]$Y = 100, [int]$Dx = 40, [int]$Dy = 30, [int]$Pasos = 12)
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class Raton {
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint banderas, uint dx, uint dy, uint datos, UIntPtr extra);
  public const uint IZQUIERDA_ABAJO = 0x0002;
  public const uint IZQUIERDA_ARRIBA = 0x0004;
}
'@

[void][Raton]::SetCursorPos($X, $Y)
Start-Sleep -Milliseconds 150
[Raton]::mouse_event([Raton]::IZQUIERDA_ABAJO, 0, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Milliseconds 80
for ($i = 1; $i -le $Pasos; $i++) {
    $x = [int]($X + ($Dx * $i / $Pasos))
    $y = [int]($Y + ($Dy * $i / $Pasos))
    [void][Raton]::SetCursorPos($x, $y)
    Start-Sleep -Milliseconds 25
}
Start-Sleep -Milliseconds 80
[Raton]::mouse_event([Raton]::IZQUIERDA_ARRIBA, 0, 0, 0, [UIntPtr]::Zero)
Write-Output "arrastre de $X,$Y a $($X + $Dx),$($Y + $Dy)"
