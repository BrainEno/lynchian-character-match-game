@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

cd /d "%~dp0..\.."
echo ============================================
echo   红房间连连看 - 构建 APK 并安装到设备
echo ============================================
echo.
echo 工作目录: %cd%
echo.

:: ---------- 基础检查 ----------
where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Node.js。请先安装 Node.js 22+：https://nodejs.org/
    goto :fail
)
where adb >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 adb。请把 Android SDK platform-tools 加入 PATH。
    goto :fail
)
where cargo >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Rust/Cargo。请先安装：https://rustup.rs/
    goto :fail
)
where java >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Java（JDK 17）。
    goto :fail
)

if not defined ANDROID_HOME (
    if defined ANDROID_SDK_ROOT (
        set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
    ) else (
        echo [错误] 未设置 ANDROID_HOME 环境变量。
        goto :fail
    )
)
if not defined NDK_HOME (
    for /f "delims=" %%D in ('dir /b /ad /o-n "%ANDROID_HOME%\ndk" 2^>nul') do (
        set "NDK_HOME=%ANDROID_HOME%\ndk\%%D"
        goto :ndk_found
    )
    echo [错误] 未找到 NDK。请在 Android Studio SDK Manager 中安装 NDK（Side by side）。
    goto :fail
)
:ndk_found
echo [信息] ANDROID_HOME=%ANDROID_HOME%
echo [信息] NDK_HOME=%NDK_HOME%

:: ---------- 设备 ----------
echo.
echo [1/4] 检查设备...
set "DEVICE="
for /f "skip=1 tokens=1,2" %%A in ('adb devices 2^>nul') do (
    if "%%B"=="device" (
        set "DEVICE=%%A"
        goto :device_found
    )
)
echo [错误] 没有已连接的设备/模拟器。请先连接设备或启动模拟器。
echo        当前 adb devices 输出：
adb devices
goto :fail

:device_found
echo [信息] 使用设备：%DEVICE%

:: ---------- 依赖 ----------
echo.
echo [2/4] 检查项目依赖...
if not exist "node_modules" (
    echo [信息] 安装 npm 依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败。
        goto :fail
    )
)

:: ---------- Android 工程 ----------
echo.
echo [3/4] 检查 Android 工程...
if not exist "src-tauri\gen\android" (
    echo [信息] 首次生成 Android 工程...
    call npx tauri android init
    if errorlevel 1 (
        echo [错误] tauri android init 失败。
        goto :fail
    )
)

:: ---------- 构建 ----------
echo.
echo [4/4] 构建调试 APK...
call npx tauri android build --debug --apk
if errorlevel 1 (
    echo [错误] APK 构建失败。
    goto :fail
)

set "APK="
for /r "src-tauri\gen\android" %%F in (*debug*.apk) do (
    set "APK=%%F"
)
if not defined APK (
    echo [错误] 未找到构建产物 APK。
    goto :fail
)
echo [信息] APK: %APK%

echo.
echo 安装中...
adb -s %DEVICE% install -r "%APK%"
if errorlevel 1 (
    echo [错误] 安装失败。
    goto :fail
)

echo 启动游戏...
adb -s %DEVICE% shell am start -n io.github.braineno.redroomlink/.MainActivity >nul 2>&1
if errorlevel 1 (
    adb -s %DEVICE% shell monkey -p io.github.braineno.redroomlink -c android.intent.category.LAUNCHER 1 >nul 2>&1
)

echo.
echo ============================================
echo   完成
echo ============================================
echo APK: %APK%
echo.
pause
exit /b 0

:fail
echo.
echo 失败。请根据上面的提示处理后重试。
pause
exit /b 1
