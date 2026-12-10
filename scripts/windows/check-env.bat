@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

echo ============================================
echo   红房间连连看 - 环境检查
echo ============================================
echo.

set "MISSING=0"

call :check_cmd node "Node.js" "https://nodejs.org/"
call :check_cmd npm  "npm"     "随 Node.js 一起安装"
call :check_cmd rustc "Rust (rustc)" "https://rustup.rs/"
call :check_cmd cargo "Cargo"   "随 Rust 一起安装"
call :check_cmd java  "Java (JDK 17+)" "Android Studio 自带 JBR，或 https://adoptium.net/"
call :check_cmd adb   "ADB (Android Debug Bridge)" "Android Studio SDK Platform-Tools"
call :check_cmd emulator "Android Emulator" "Android Studio SDK Emulator（可选，用于自动启动模拟器）"

echo.
echo --- 环境变量 ---
call :check_env ANDROID_HOME "Android SDK 目录（例如 C:\Users\你\AppData\Local\Android\Sdk）"
call :check_env ANDROID_SDK_ROOT "Android SDK 目录（通常与 ANDROID_HOME 相同）"
call :check_env NDK_HOME "Android NDK 目录（例如 %%ANDROID_HOME%%\ndk\27.0.12077973）"
call :check_env JAVA_HOME "JDK 目录（可选，但建议设置）"

echo.
echo --- Android 目标（Rust） ---
where rustup >nul 2>&1
if %errorlevel%==0 (
    for %%T in (aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android) do (
        rustup target list --installed 2>nul | findstr /i "%%T" >nul
        if !errorlevel!==0 (
            echo   [OK] %%T
        ) else (
            echo   [缺] %%T   ^(安装: rustup target add %%T^)
            set "MISSING=1"
        )
    )
) else (
    echo   [跳过] 未安装 rustup，无法检查 Android 目标
)

echo.
echo --- ADB 设备 ---
where adb >nul 2>&1
if %errorlevel%==0 (
    adb devices 2>nul
) else (
    echo   [跳过] 未安装 adb
)

echo.
echo --- 项目依赖 ---
if exist "%~dp0..\..\node_modules" (
    echo   [OK] node_modules 存在
) else (
    echo   [缺] node_modules 不存在   ^(运行: npm install^)
    set "MISSING=1"
)
if exist "%~dp0..\..\src-tauri\gen\android" (
    echo   [OK] Android 工程已生成 ^(src-tauri/gen/android^)
) else (
    echo   [提示] Android 工程尚未生成，首次构建时脚本会自动执行 npx tauri android init
)

echo.
if "%MISSING%"=="0" (
    echo 结果：基础环境看起来 OK。
) else (
    echo 结果：有缺失项，请按上面的提示安装。
)
echo.
pause
exit /b 0

:check_cmd
where %~1 >nul 2>&1
if %errorlevel%==0 (
    for /f "delims=" %%V in ('%~1 --version 2^>nul') do (
        echo   [OK] %~2: %%V
        goto :eof
    )
    echo   [OK] %~2: 已找到
) else (
    echo   [缺] %~2   ^(安装: %~3^)
    set "MISSING=1"
)
goto :eof

:check_env
if defined %~1 (
    echo   [OK] %~1=!%~1!
) else (
    echo   [缺] %~1   ^(%~2^)
    set "MISSING=1"
)
goto :eof
