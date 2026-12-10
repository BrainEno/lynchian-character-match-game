@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

cd /d "%~dp0..\.."
echo ============================================
echo   红房间连连看 - 安卓浏览器快速预览
echo ============================================
echo.
echo 说明：
echo   这个脚本会启动本地网页开发服务器，然后在安卓设备/模拟器的浏览器里打开。
echo   适合快速看 UI 效果，不需要 Android 构建工具链。
echo   （不是 Tauri 原生壳，最终效果以 APK 为准。）
echo.
echo 工作目录: %cd%
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Node.js。请先安装 Node.js 22+：https://nodejs.org/
    goto :fail
)
where adb >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 adb。请安装 Android SDK Platform-Tools 并加入 PATH。
    goto :fail
)

if not exist "node_modules" (
    echo [信息] 安装 npm 依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败。
        goto :fail
    )
)

:: 选择设备
set "DEVICE="
for /f "skip=1 tokens=1,2" %%A in ('adb devices 2^>nul') do (
    if "%%B"=="device" (
        set "DEVICE=%%A"
        goto :device_found
    )
)
echo [错误] 没有已连接的安卓设备/模拟器。
echo        请先启动模拟器或连接真机（USB 调试）。
goto :fail

:device_found
echo [信息] 使用设备：%DEVICE%

:: 用 adb reverse 让设备上的 localhost:5173 指向宿主机（真机 USB 也适用）
echo [信息] 设置 adb reverse tcp:5173 -^> tcp:5173 ...
adb -s %DEVICE% reverse tcp:5173 tcp:5173 >nul 2>&1

:: 启动开发服务器（新窗口）
echo [信息] 在新窗口启动 Vite 开发服务器...
start "红房间连连看 - Dev Server" cmd /k "cd /d "%cd%" && npm run dev -- --host 0.0.0.0 --port 5173"

:: 等服务器起来
echo [信息] 等待开发服务器启动...
set /a TRIES=0
:wait_server
timeout /t 2 /nobreak >nul
set /a TRIES+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:5173' -TimeoutSec 2; exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
    if !TRIES! GEQ 30 (
        echo [警告] 等待服务器超时，但仍尝试打开浏览器。
        goto :open_browser
    )
    goto :wait_server
)

:open_browser
echo [信息] 在设备浏览器中打开 http://localhost:5173/ ...
adb -s %DEVICE% shell am start -a android.intent.action.VIEW -d "http://localhost:5173/" >nul 2>&1

echo.
echo ============================================
echo   已打开。开发服务器在另一个窗口运行。
echo ============================================
echo.
echo 提示：
echo   - 修改代码后浏览器会自动刷新（热更新）
echo   - 如果页面打不开，确认开发服务器窗口里没有报错
echo   - 关闭开发服务器窗口即可停止
echo.
pause
exit /b 0

:fail
echo.
pause
exit /b 1
