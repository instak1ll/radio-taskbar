@echo off
rem Lanza la barra de radio sin ventana de consola.
rem Limpia ELECTRON_RUN_AS_NODE por si algun entorno la trae puesta: con esa
rem variable Electron arranca como Node y la app no abre.
set "ELECTRON_RUN_AS_NODE="
cd /d "%~dp0"
start "" "node_modules\electron\dist\electron.exe" .
exit /b
