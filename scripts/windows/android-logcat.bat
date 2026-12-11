@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

echo ============================================
echo   红房间连连看 - Android 日志查看
echo ============================================
echo.

where adb >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 adb。请把 Android SDK platform-tools 加入 PATH。
    pause
    exit /b 1
)

set "DEVICE="
for /f "skip=1 tokens=1,2" %%A in ('adb devices 2^>nul') do (
    if "%%B"=="device" (
        set "DEVICE=%%A"
        goto :device_found
    )
)
echo [错误] 没有已连接的设备/模拟器。
pause
exit /b 1

:device_found
echo [信息] 使用设备：%DEVICE%
echo.

:: 尝试按 PID 过滤（需要应用正在运行）
for /f "delims=" %%P in ('adb -s %DEVICE% shell pidof -s io.github.braineno.redroomlink 2^>nul') do set "PID=%%P"
:: 去掉 CR
set "PID=%PID: =%"

if defined PID (
    echo [信息] 找到游戏进程 PID=%PID%，只显示该进程日志。
    echo [信息] 按 Ctrl+C 停止。
    echo.
    adb -s %DEVICE% logcat --pid=%PID%
) else (
    echo [信息] 游戏当前未运行，显示包含 redroom / tauri / RustStdoutStderr 的日志。
    echo [信息] 你也可以先启动游戏，再重新运行本脚本按 PID 过滤。
    echo [信息] 按 Ctrl+C 停止。
    echo.
    adb -s %DEVICE% logcat -v time | findstr /i "redroom tauri RustStdoutStderr chromium Console"
)

pause
