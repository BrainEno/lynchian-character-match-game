@echo off
chcp 65001 >nul 2>&1
setlocal

cd /d "%~dp0..\.."
echo ============================================
echo   红房间连连看 - 网页开发服务器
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

echo [信息] 启动开发服务器（按 Ctrl+C 停止）...
echo [信息] 启动后在浏览器打开显示的地址（通常是 http://localhost:5173/）
echo.
call npm run dev -- --open
if errorlevel 1 (
    echo.
    echo [错误] 开发服务器启动失败。
    pause
    exit /b 1
)

pause
