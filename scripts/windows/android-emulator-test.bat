@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

cd /d "%~dp0..\.."
echo ============================================
echo   红房间连连看 - 安卓模拟器一键测试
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

where npm >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 npm。
    goto :fail
)

where adb >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 adb。
    echo        请安装 Android Studio 并把 platform-tools 加入 PATH，例如：
    echo        %%LOCALAPPDATA%%\Android\Sdk\platform-tools
    goto :fail
)

where cargo >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Rust/Cargo（构建 APK 需要）。
    echo        安装：https://rustup.rs/
    echo        然后执行：rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
    echo.
    echo        如果你只想快速看手机端 UI（不构建原生 APK），请改用：
    echo        scripts\windows\android-web-preview.bat
    goto :fail
)

where java >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Java（JDK 17）。Android 构建需要 JDK。
    echo        可直接使用 Android Studio 自带的 JBR。
    goto :fail
)

if not defined ANDROID_HOME (
    if defined ANDROID_SDK_ROOT (
        set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
    ) else (
        echo [错误] 未设置 ANDROID_HOME 环境变量。
        echo        请设置为 Android SDK 目录，例如：
        echo        C:\Users\你的用户名\AppData\Local\Android\Sdk
        goto :fail
    )
)

if not defined NDK_HOME (
    echo [警告] 未设置 NDK_HOME。尝试自动查找...
    for /f "delims=" %%D in ('dir /b /ad /o-n "%ANDROID_HOME%\ndk" 2^>nul') do (
        set "NDK_HOME=%ANDROID_HOME%\ndk\%%D"
        goto :ndk_found
    )
    echo [错误] 未找到 NDK。请在 Android Studio SDK Manager 中安装 NDK（Side by side）。
    echo        然后设置 NDK_HOME，例如：%%ANDROID_HOME%%\ndk\27.0.12077973
    goto :fail
)
:ndk_found
echo [信息] ANDROID_HOME=%ANDROID_HOME%
echo [信息] NDK_HOME=%NDK_HOME%

:: ---------- 设备/模拟器 ----------
echo.
echo [1/5] 检查 ADB 设备...
set "DEVICE="
for /f "skip=1 tokens=1,2" %%A in ('adb devices 2^>nul') do (
    if "%%B"=="device" (
        set "DEVICE=%%A"
        goto :device_found
    )
)

echo [信息] 没有已连接的设备/模拟器。
echo [信息] 尝试启动 Android 模拟器...

where emulator >nul 2>&1
if errorlevel 1 (
    if exist "%ANDROID_HOME%\emulator\emulator.exe" (
        set "PATH=%ANDROID_HOME%\emulator;%ANDROID_HOME%\platform-tools;%PATH%"
    ) else (
        echo [错误] 找不到 emulator 命令，也没有已连接的设备。
        echo        请先在 Android Studio Device Manager 里启动一个模拟器，
        echo        或者把 %%ANDROID_HOME%%\emulator 加入 PATH。
        goto :fail
    )
)

set "AVD_NAME="
for /f "delims=" %%A in ('emulator -list-avds 2^>nul') do (
    if not defined AVD_NAME set "AVD_NAME=%%A"
)

if not defined AVD_NAME (
    echo [错误] 没有找到可用的 AVD（安卓虚拟设备）。
    echo        请先在 Android Studio ^> Device Manager 里创建一个模拟器。
    goto :fail
)

echo [信息] 启动模拟器：%AVD_NAME%
start "" emulator -avd "%AVD_NAME%"

echo [信息] 等待模拟器启动（这可能需要 1-3 分钟）...
adb wait-for-device
:wait_boot
timeout /t 3 /nobreak >nul
adb shell getprop sys.boot_completed 2>nul | findstr /r "^1" >nul
if errorlevel 1 (
    echo   ... 仍在启动中
    goto :wait_boot
)
echo [信息] 模拟器已启动。
:: 给系统 UI 一点时间稳定下来
timeout /t 5 /nobreak >nul

:device_found
if not defined DEVICE (
    for /f "skip=1 tokens=1,2" %%A in ('adb devices 2^>nul') do (
        if "%%B"=="device" (
            set "DEVICE=%%A"
            goto :device_ready
        )
    )
)
:device_ready
echo [信息] 使用设备：%DEVICE%

:: ---------- 依赖 ----------
echo.
echo [2/5] 检查项目依赖...
if not exist "node_modules" (
    echo [信息] 安装 npm 依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败。
        goto :fail
    )
) else (
    echo [信息] node_modules 已存在，跳过 npm install。
)

:: ---------- Android 工程 ----------
echo.
echo [3/5] 检查 Android 工程...
if not exist "src-tauri\gen\android" (
    echo [信息] 首次生成 Android 工程（npx tauri android init）...
    call npx tauri android init
    if errorlevel 1 (
        echo [错误] tauri android init 失败。
        goto :fail
    )
) else (
    echo [信息] Android 工程已存在。
)

:: ---------- 构建 APK ----------
echo.
echo [4/5] 构建调试 APK（首次会比较慢，后续增量构建会快很多）...
call npx tauri android build --debug --apk
if errorlevel 1 (
    echo [错误] APK 构建失败。
    echo        常见原因：NDK_HOME 未设置、Rust Android target 未安装、JDK 版本不对。
    echo        可以先运行 scripts\windows\check-env.bat 检查环境。
    goto :fail
)

:: 找 APK
set "APK="
for /r "src-tauri\gen\android" %%F in (*debug*.apk) do (
    set "APK=%%F"
)
if not defined APK (
    echo [错误] 构建完成但没有找到 APK 文件。
    goto :fail
)
echo [信息] APK: %APK%

:: ---------- 安装并启动 ----------
echo.
echo [5/5] 安装并启动游戏...
adb -s %DEVICE% install -r "%APK%"
if errorlevel 1 (
    echo [错误] APK 安装失败。
    goto :fail
)

adb -s %DEVICE% shell am start -n io.github.braineno.redroomlink/.MainActivity >nul 2>&1
if errorlevel 1 (
    echo [信息] am start 未成功，尝试用 monkey 启动...
    adb -s %DEVICE% shell monkey -p io.github.braineno.redroomlink -c android.intent.category.LAUNCHER 1 >nul 2>&1
    if errorlevel 1 (
        echo [警告] 自动启动失败。你可以在模拟器里手动点击“红房间连连看”图标。
    )
)

echo.
echo ============================================
echo   完成：游戏已安装并启动
echo ============================================
echo.
echo 提示：
echo   - 查看实时日志：scripts\windows\android-logcat.bat
echo   - 重新安装（不重新构建）：adb -s %DEVICE% install -r "%APK%"
echo   - 卸载：adb -s %DEVICE% uninstall io.github.braineno.redroomlink
echo.
pause
exit /b 0

:fail
echo.
echo ============================================
echo   失败：请根据上面的提示处理后重试
echo ============================================
echo.
pause
exit /b 1
