@echo off
setlocal
for /f "delims=" %%G in ('dir /b /s "%LOCALAPPDATA%\Microsoft\WinGet\Packages\GodotEngine.GodotEngine*\Godot_v4*_win64.exe" 2^>nul') do (
    set "GODOT_EXE=%%G"
    goto :launch
)
echo No se encontro el ejecutable de Godot 4 en WinGet. Abre project.godot desde Godot Editor.
pause
exit /b 1

:launch
start "" "%GODOT_EXE%" --path "%~dp0"
