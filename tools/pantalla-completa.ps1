# Abre una ventana a pantalla completa de verdad: sin bordes, encima de todo y
# cubriendo el monitor entero. Sirve para probar el detector de pantalla completa
# sin tener que abrir un juego.
#
# Es el MISMO script que usan Pomodoro Taskbar y Notas Taskbar: la unica forma
# honesta de probar el detector es poner delante una ventana que ocupe todo el
# monitor y tenga el foco, que es lo que hace un juego.
#
# Uso: powershell -NoProfile -File tools\pantalla-completa.ps1 -Segundos 8
param([int]$Segundos = 8, [int]$Ancho = 0, [int]$Alto = 0)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$pantalla = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
if ($Ancho -le 0) { $Ancho = $pantalla.Width }
if ($Alto -le 0) { $Alto = $pantalla.Height }

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class Foco {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr h, bool altTab);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
'@

$formulario = New-Object System.Windows.Forms.Form
$formulario.FormBorderStyle = 'None'
$formulario.StartPosition = 'Manual'
$formulario.Bounds = New-Object System.Drawing.Rectangle 0, 0, $Ancho, $Alto
$formulario.TopMost = $true
$formulario.ShowInTaskbar = $false
$formulario.BackColor = [System.Drawing.Color]::FromArgb(18, 18, 22)
$formulario.Add_Shown({
    # Sin foco no hay "foco exclusivo" que detectar, y Windows no deja que un
    # proceso de fondo se lo quite a la ventana de delante con SetForegroundWindow.
    # SwitchToThisWindow ignora ese cerrojo.
    [void][Foco]::SetForegroundWindow($formulario.Handle)
    [Foco]::SwitchToThisWindow($formulario.Handle, $true)
    $formulario.Activate()
    Start-Sleep -Milliseconds 150
    Write-Output ("primer plano: " + [Foco]::GetForegroundWindow())
})

$reloj = New-Object System.Windows.Forms.Timer
$reloj.Interval = [Math]::Max(500, $Segundos * 1000)
$reloj.Add_Tick({
    $reloj.Stop()
    $formulario.Close()
})
$reloj.Start()

Write-Output ("pantalla completa {0}x{1} durante {2} s" -f $Ancho, $Alto, $Segundos)
[System.Windows.Forms.Application]::Run($formulario)
Write-Output 'pantalla completa cerrada'
