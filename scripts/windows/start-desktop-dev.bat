@echo off
chcp 65001 >nul 2>&1
setlocal

cd /d "%~dp0..\.."
echo ============================================
echo   红房间连连看 - 桌面端开发版 (Tauri)
echo ============================================
echo.
echo 工作目录: %cd%
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Node.js。请先安装 Node.js 22+：https://nodejs.org/
    echo.
    pause
    exit /b 1
)

where cargo >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Rust/Cargo。桌面端开发需要 Rust。
    echo        安装地址：https://rustup.rs/
    echo        Windows 还需要安装 Visual Studio C++ Build Tools。
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [信息] 未找到 node_modules，正在执行 npm install ...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败。
        pause
        exit /b 1
    )
    echo.
)

echo [信息] 启动 Tauri 桌面开发窗口（首次会编译 Rust 依赖，比较慢）...
echo [信息] 关闭窗口或按 Ctrl+C 可停止。
echo.
call npm run desktop:dev
if errorlevel 1 (
    echo.
    echo [错误] 桌面端启动失败。请确认已安装 Tauri 的系统依赖：
    echo        https://v2.tauri.app/start/prerequisites/
    pause
    exit /b 1
)

pause
