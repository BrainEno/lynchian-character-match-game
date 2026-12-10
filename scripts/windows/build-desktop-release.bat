@echo off
chcp 65001 >nul 2>&1
setlocal

cd /d "%~dp0..\.."
echo ============================================
echo   红房间连连看 - 构建桌面端发行版
echo ============================================
echo.
echo 工作目录: %cd%
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Node.js。请先安装 Node.js 22+：https://nodejs.org/
    pause
    exit /b 1
)

where cargo >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Rust/Cargo。请先安装：https://rustup.rs/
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

echo [信息] 开始构建发行版（首次会比较慢）...
echo.
call npm run desktop:build
if errorlevel 1 (
    echo.
    echo [错误] 构建失败。请确认已安装 Tauri 系统依赖：
    echo        https://v2.tauri.app/start/prerequisites/
    pause
    exit /b 1
)

echo.
echo ============================================
echo   构建完成
echo ============================================
echo 安装包位置：src-tauri\target\release\bundle\
echo.
if exist "src-tauri\target\release\bundle\" (
    echo 目录内容：
    dir /s /b "src-tauri\target\release\bundle\*.msi" "src-tauri\target\release\bundle\*.exe" "src-tauri\target\release\bundle\*.nsis.zip" 2>nul
)
echo.
pause
