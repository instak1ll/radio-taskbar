' Lanza la barra de radio sin consola visible.
' El trabajo de verdad lo hace Lanzar.cmd, que limpia ELECTRON_RUN_AS_NODE.
Set fso = CreateObject("Scripting.FileSystemObject")
base = fso.GetParentFolderName(WScript.ScriptFullName)
Set shell = CreateObject("WScript.Shell")
shell.CurrentDirectory = base
shell.Run "cmd /c """ & base & "\Lanzar.cmd""", 0, False
