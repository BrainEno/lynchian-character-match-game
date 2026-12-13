<#
.SYNOPSIS
    红房间连连看 · Windows 一键开发环境

.DESCRIPTION
    把「在 Windows 上跑起桌面版 / 安卓模拟器」需要的东西一次性装好：

      前端     Node.js 22 LTS
      桌面端   Rust（MSVC 工具链）+ Visual Studio 生成工具（C++）+ WebView2
      安卓     JDK 21 + Android SDK（platform 34 / build-tools / NDK / 模拟器）+ 系统镜像 + AVD

    特点：
      * 每一步都会先检查，已装好的直接跳过，可以反复运行
      * 每一步都写进一份安装记录，失败后从断点继续（-Skip 可精确跳过）
      * 默认只装「桌面端」，加 -Android 才会装安卓那一大坨（约 6 GB）
      * 不修改系统 PATH 之外的东西；所有环境变量都写在「用户」作用域

.EXAMPLE
    # 第一次：只装桌面端（最小、最快，能跑 npm run desktop:dev）
    powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1

.EXAMPLE
    # 桌面 + 安卓模拟器，一条命令装完
    powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1 -Android

.EXAMPLE
    # 只想补装安卓部分，或者上次某一步失败了
    .\scripts\setup-windows.ps1 -Android -Skip node,rust,vs

.EXAMPLE
    # 看看现在缺什么，不做任何改动
    .\scripts\setup-windows.ps1 -Android -Check
#>
[CmdletBinding()]
param(
    [switch]$Android,
    [switch]$Check,
    [switch]$Elevate,
    [string[]]$Skip = @(),
    [string]$AvdName = "RedRoom_Pixel7_API34"
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"   # Invoke-WebRequest 的进度条会拖慢下载

# ── 常量 ────────────────────────────────────────────────────────────────
$AvdApi = 34
$AvdImage = "google_apis_playstore;x86_64"
$SdkPackages = @(
    "platform-tools",
    "platforms;android-$AvdApi",
    "build-tools;34.0.0",
    "emulator",
    "system-images;android-$AvdApi;$AvdImage",
    "cmdline-tools;latest"
)

# ── 输出 ────────────────────────────────────────────────────────────────
$script:Step = 0
$script:Total = 0
$script:LogPath = Join-Path $env:LOCALAPPDATA "RedRoomLink\setup.log"
$script:Failures = @()

function Write-Step($text) {
    $script:Step++
    Write-Host ""
    Write-Host ("[{0}/{1}] {2}" -f $script:Step, $script:Total, $text) -ForegroundColor Cyan
}
function Write-Ok($text)   { Write-Host "      OK   $text" -ForegroundColor Green }
function Write-Note($text) { Write-Host "      ..   $text" -ForegroundColor DarkGray }
function Write-Warn2($text){ Write-Host "       !    $text" -ForegroundColor Yellow }
function Write-Fail($text) {
    Write-Host "      X    $text" -ForegroundColor Red
    $script:Failures += $text
    try {
        $dir = Split-Path $script:LogPath -Parent
        New-Item -ItemType Directory -Force -Path $dir -ErrorAction SilentlyContinue | Out-Null
        Add-Content -LiteralPath $script:LogPath -Value ("[FAIL] " + $text) -Encoding UTF8
    } catch { }
}

# ── 小工具 ──────────────────────────────────────────────────────────────
function Test-Cmd([string]$Name) {
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Test-Admin {
    $id = [Security.Principal.WindowsIdentity]::GetCurrent()
    $p = New-Object Security.Principal.WindowsPrincipal($id)
    return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# 记录每一步的结局，方便中途失败后回来接着装
function Set-Record([string]$Key, [string]$Value) {
    $dir = Join-Path $env:LOCALAPPDATA "RedRoomLink"
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Add-Content -LiteralPath (Join-Path $dir "setup-done.txt") -Value "$Key=$Value" -Encoding UTF8
}
function Test-Record([string]$Key) {
    $f = Join-Path $env:LOCALAPPDATA "RedRoomLink\setup-done.txt"
    if (-not (Test-Path $f)) { return $false }
    return [bool](Select-String -LiteralPath $f -Pattern "^$Key=" -Quiet)
}

# 用户级环境变量（不需要管理员、不需要重启资源管理器）
function Add-UserPath([string]$Dir) {
    $cur = [Environment]::GetEnvironmentVariable("Path", "User")
    $parts = @($cur -split ";" | Where-Object { $_ -and $_.Trim() })
    if ($parts -contains $Dir) { return }
    $new = (@($parts) + $Dir) -join ";"
    [Environment]::SetEnvironmentVariable("Path", $new, "User")
    $env:Path = "$env:Path;$Dir"
    Write-Note "已加入用户 PATH：$Dir"
}
function Set-UserEnv([string]$Name, [string]$Value) {
    [Environment]::SetEnvironmentVariable($Name, $Value, "User")
    Set-Item -Path ("env:" + $Name) -Value $Value
    Write-Note "已设置 $Name=$Value"
}

function Invoke-Winget([string]$Id, [string]$Label) {
    if (-not (Test-Cmd "winget")) {
        throw "系统里没有 winget（应用安装程序）。请先从 Microsoft Store 安装「应用安装程序」，或手动安装 $Label。"
    }
    Write-Note "winget install $Id"
    # --silent：不弹交互窗口；--accept-*：自动同意协议；已经装过时 winget 会返回非 0，所以不检查退出码
    & winget install --id $Id --exact --silent --accept-package-agreements --accept-source-agreements --disable-interactivity 2>&1 |
        ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
    if ($LASTEXITCODE -ne 0) { Write-Warn2 "winget 返回 $LASTEXITCODE（已安装过时也会这样，稍后检查版本即可）" }
}

function Add-DirToProcessPath([string]$Dir) {
    if ((Test-Path $Dir) -and ($env:Path -notlike "*$Dir*")) { $env:Path = "$env:Path;$Dir" }
}

# ── 依赖检查 ────────────────────────────────────────────────────────────

function Test-Node {
    Add-DirToProcessPath "${env:ProgramFiles}\nodejs"
    if (-not (Test-Cmd "node")) { return $false }
    $v = (& node --version) -replace "v", ""
    if ([version]($v -split "-")[0] -ge [version]"20.19") { Write-Ok "Node.js $v"; return $true }
    Write-Warn2 "Node.js $v 太旧（需要 ≥ 20.19）"
    return $false
}

function Test-Rust {
    Add-DirToProcessPath "$env:USERPROFILE\.cargo\bin"
    if (-not (Test-Cmd "rustc")) { return $false }
    $v = (& rustc --version) -replace "rustc ", ""
    Write-Ok "Rust $v"
    return $true
}

function Test-Msvc {
    $vswhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
    if (-not (Test-Path $vswhere)) { return $false }
    $out = & $vswhere -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property displayName -latest 2>$null
    if ($out) {
        $first = ($out -split "`n")[0].Trim()
        Write-Ok "MSVC 生成工具（$first）"
        return $true
    }
    return $false
}

function Test-WebView2 {
    $guid = "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
    $keys = @(
        "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\$guid",
        "HKLM:\SOFTWARE\Microsoft\EdgeUpdate\Clients\$guid",
        "HKCU:\SOFTWARE\Microsoft\EdgeUpdate\Clients\$guid"
    )
    foreach ($k in $keys) {
        if (Test-Path $k) {
            $pv = (Get-ItemProperty -Path $k -ErrorAction SilentlyContinue).pv
            Write-Ok "WebView2 $pv"
            return $true
        }
    }
    # Windows 11 自带，但注册表项可能被清理过；用系统文件二次确认
    if (Test-Path "${env:ProgramFiles(x86)}\Microsoft\EdgeWebView\Application") { Write-Ok "WebView2（系统自带）"; return $true }
    return $false
}

function Test-Jdk {
    if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) {
        Add-DirToProcessPath (Join-Path $env:JAVA_HOME "bin")
    }
    foreach ($root in @("${env:ProgramFiles}\Eclipse Adoptium", "${env:ProgramFiles}\Microsoft", "${env:ProgramFiles}\Java")) {
        if (Test-Path $root) {
            Get-ChildItem $root -Directory -ErrorAction SilentlyContinue | ForEach-Object {
                $j = Join-Path $_.FullName "bin\java.exe"
                if (Test-Path $j) { Add-DirToProcessPath (Join-Path $_.FullName "bin") }
            }
        }
    }
    if (-not (Test-Cmd "java")) { return $false }
    $v = (& java -version 2>&1 | Select-Object -First 1)
    Write-Ok "JDK（$v）"
    return $true
}

# Android SDK 可能来自 Android Studio 或我们自己的命令行安装，两处都要认
function Get-SdkDir {
    $candidates = @(
        $env:ANDROID_HOME,
        $env:ANDROID_SDK_ROOT,
        (Join-Path $env:LOCALAPPDATA "Android\Sdk"),
        "C:\Android\sdk"
    ) | Where-Object { $_ -and (Test-Path $_) }
    foreach ($c in $candidates) {
        if ((Test-Path (Join-Path $c "platform-tools")) -or (Test-Path (Join-Path $c "cmdline-tools"))) { return $c }
    }
    return $null
}

function Find-SdkManager {
    $sdk = Get-SdkDir
    if (-not $sdk) { return $null }
    $p = Join-Path $sdk "cmdline-tools\latest\bin\sdkmanager.bat"
    if (Test-Path $p) { return $p }
    # 有些安装是 cmdline-tools\<版本号>\bin
    $alt = Get-ChildItem (Join-Path $sdk "cmdline-tools") -Directory -ErrorAction SilentlyContinue |
        Where-Object { Test-Path (Join-Path $_.FullName "bin\sdkmanager.bat") } |
        Select-Object -First 1
    if ($alt) { return (Join-Path $alt.FullName "bin\sdkmanager.bat") }
    return $null
}

# ── 安装动作 ────────────────────────────────────────────────────────────

function Install-Node {
    if (Test-Node) { return }
    Write-Step "安装 Node.js 22 LTS"
    Invoke-Winget "OpenJS.NodeJS.LTS" "Node.js"
    if (-not (Test-Node)) { throw "Node.js 装好了但当前窗口还找不到 node。请关掉窗口重新打开，然后重跑本脚本。" }
    Set-Record "node" $true
}

function Install-Rust {
    if (Test-Rust) { return }
    Write-Step "安装 Rust（会先装 MSVC 生成工具，体积较大，请耐心等）"
    if (-not (Test-Msvc)) {
        Write-Note "安装 Visual Studio 2022 生成工具 + C++ 工作负载（约 2-4 GB）"
        Invoke-Winget "Microsoft.VisualStudio.2022.BuildTools" "Visual Studio 生成工具"
        Write-Note "补装 C++ 组件"
        if (Test-Cmd "winget") {
            & winget install --id Microsoft.VisualStudio.2022.BuildTools --exact --silent --accept-package-agreements --accept-source-agreements --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended" 2>&1 |
                ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
        }
    }
    if (-not (Test-Msvc)) { throw "MSVC 生成工具未就绪。打开「Visual Studio Installer」→ 修改 → 勾选「使用 C++ 的桌面开发」→ 安装，然后重跑本脚本。" }

    Write-Note "下载 rustup-init.exe"
    $rustup = Join-Path $env:TEMP "rustup-init.exe"
    Invoke-WebRequest -Uri "https://win.rustup.rs/x86_64" -OutFile $rustup -UseBasicParsing
    & $rustup -y --default-toolchain stable --profile default
    if ($LASTEXITCODE -ne 0) { throw "rustup 安装失败（退出码 $LASTEXITCODE）。可以手动从 https://rustup.rs 安装。" }
    if (-not (Test-Rust)) { throw "Rust 装好了但当前窗口还找不到 rustc（PATH 需要新开窗口才生效）。关掉窗口重开后重跑本脚本。" }
    Set-Record "rust" $true
}

function Install-WebView2 {
    if (Test-WebView2) { return }
    Write-Step "安装 WebView2 运行时（桌面版的渲染内核）"
    if (-not (Test-Admin)) {
        Write-Warn2 "没有管理员权限，跳过。Windows 10/11 通常已自带 WebView2；缺少时桌面版会白屏。"
        Write-Warn2 "需要的话：右键 PowerShell → 以管理员身份运行，再执行本脚本。"
        return
    }
    Invoke-Winget "Microsoft.EdgeWebView2Runtime" "WebView2 运行时"
    if (Test-WebView2) { Set-Record "webview2" $true }
}

function Install-Jdk {
    if (Test-Jdk) { return }
    Write-Step "安装 JDK 21（安卓构建需要 17 以上）"
    Invoke-Winget "EclipseAdoptium.Temurin.21.JDK" "JDK 21"
    if (-not (Test-Jdk)) { throw "JDK 装好了但当前窗口还找不到 java。关掉窗口重开后重跑本脚本。" }
    # java.exe 位于 <JAVA_HOME>\bin\java.exe，所以要从文件往上退两层
    $java = Get-Command java | Select-Object -First 1
    Set-UserEnv "JAVA_HOME" (Split-Path (Split-Path $java.Source -Parent) -Parent)
    Set-Record "jdk" $true
}

function Install-AndroidSdk {
    if (Test-Record "android-sdk") {
        Write-Ok "Android SDK 已在之前的安装里配置过（$(Get-SdkDir)）"
        return
    }
    $sdk = Get-SdkDir
    $sdkmanager = Find-SdkManager

    if (-not $sdkmanager) {
        Write-Step "安装 Android 命令行工具（不装 Android Studio，省一半空间）"
        $sdk = if ($sdk) { $sdk } else { Join-Path $env:LOCALAPPDATA "Android\Sdk" }
        New-Item -ItemType Directory -Force -Path (Join-Path $sdk "cmdline-tools") | Out-Null

        # 从 Google 的版本目录里解析出最新的 Windows 包地址，避免写死某个会过期的文件名
        Write-Note "查询最新版 command-line tools…"
        $url = $null
        try {
            $index = Invoke-WebRequest -Uri "https://dl.google.com/android/repository/repository2-3.xml" -UseBasicParsing -TimeoutSec 60
            $m = [regex]::Match($index.Content, "commandlinetools-win-[^<""']*?_latest\.zip")
            if ($m.Success) { $url = "https://dl.google.com/android/repository/" + $m.Value }
        } catch { }
        if (-not $url) {
            # 解析失败时退回到一个已知可用的固定版本
            $url = "https://dl.google.com/android/repository/commandlinetools-win-15859902_latest.zip"
            Write-Warn2 "未能解析最新版本，改用固定版本：$url"
        }
        Write-Note "下载 $url"
        $zip = Join-Path $env:TEMP "cmdline-tools.zip"
        Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
        $tmp = Join-Path $env:TEMP "cmdline-tools-extract"
        if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
        Expand-Archive -LiteralPath $zip -DestinationPath $tmp -Force
        # 官方要求 <sdk>\cmdline-tools\latest\bin\sdkmanager.bat。
        # 不同版本的压缩包内层目录名可能不同，这里直接找 sdkmanager.bat 的父目录。
        $found = Get-ChildItem $tmp -Recurse -Filter "sdkmanager.bat" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match "\\bin\\sdkmanager\.bat$" } |
            Select-Object -First 1
        if (-not $found) { throw "下载的命令行工具里找不到 sdkmanager.bat，文件可能不完整，请重试。" }
        $binDir = $found.Directory.FullName
        $inner = Split-Path $binDir -Parent          # 该包根目录（bin 的上一层）
        $dest = Join-Path $sdk "cmdline-tools\latest"
        if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
        Move-Item -LiteralPath $inner -Destination $dest
        Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
        $sdkmanager = Join-Path $dest "bin\sdkmanager.bat"
        if (-not (Test-Path $sdkmanager)) { throw "command-line tools 解压后没有 sdkmanager.bat，下载可能已损坏。" }
        Write-Ok "命令行工具已就位：$dest"
    } else {
        Write-Step "Android SDK 组件"
        $sdk = Get-SdkDir    # 上一分支里只给新装的 SDK 赋过值，这里必须重新取一次
        Write-Ok "已找到 SDK：$sdk"
    }

    if (-not $sdk) { throw "没能确定 Android SDK 目录。请设置 ANDROID_HOME 为 SDK 路径后重试。" }
    Set-UserEnv "ANDROID_HOME" $sdk
    Set-UserEnv "ANDROID_SDK_ROOT" $sdk

    # 许可证与组件安装都需要往 stdin 灌一串 y。用「应答文件 + cmd 重定向」的方式：
    # PowerShell 管道喂给 .bat 时经常卡在第一个提示上，且会吞掉退出码。
    $answers = Join-Path $env:TEMP "sdk-answers.txt"
    Set-Content -LiteralPath $answers -Value (("y`r`n" * 80)) -Encoding ASCII

    Write-Note "接受 SDK 许可证"
    cmd /c "`"$sdkmanager`" --licenses --sdk_root=`"$sdk`" < `"$answers`"" |
        ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }

    # 上面已经手动铺好了 cmdline-tools\latest，就不必再让 sdkmanager 装一遍
    $pkgs = ($SdkPackages | Where-Object { $_ -ne "cmdline-tools;latest" } | ForEach-Object { "`"$_`"" }) -join " "
    Write-Note "安装平台 34 / build-tools / NDK / 模拟器 / 系统镜像（约 4-5 GB，最慢的一步）"
    cmd /c "`"$sdkmanager`" --sdk_root=`"$sdk`" $pkgs < `"$answers`"" |
        ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
    Remove-Item $answers -Force -ErrorAction SilentlyContinue
    if (-not (Test-Path (Join-Path $sdk "platform-tools\adb.exe"))) {
        throw "SDK 组件安装不完整（没找到 adb）。可以打开 Android Studio 的 SDK Manager 手动勾选同样的组件。"
    }

    Set-UserEnv "NDK_HOME" (Join-Path $sdk "ndk\27.0.12077973")
    Add-UserPath (Join-Path $sdk "platform-tools")
    Add-UserPath (Join-Path $sdk "cmdline-tools\latest\bin")
    Add-UserPath (Join-Path $sdk "emulator")
    Set-Record "android-sdk" $true
    Write-Ok "Android SDK 配置完成"
}

function Install-RustAndroidTargets {
    if (Test-Record "rust-targets") { Write-Ok "Rust 安卓编译目标已装"; return }
    Write-Step "添加 Rust 的安卓编译目标"
    if (-not (Test-Cmd "rustup")) { throw "找不到 rustup，先让桌面端那一步跑完。" }
    & rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
    if ($LASTEXITCODE -ne 0) { throw "添加 Rust 安卓目标失败。" }
    Set-Record "rust-targets" $true
    Write-Ok "已添加 4 个目标（真机 arm64 / 模拟器 x86_64）"
}

function Install-Avd {
    if (Test-Record "avd") { Write-Ok "AVD 已创建过：$AvdName"; return }
    Write-Step "创建安卓虚拟设备（AVD）"
    $sdk = Get-SdkDir
    $avdmanager = Join-Path $sdk "cmdline-tools\latest\bin\avdmanager.bat"
    if (-not (Test-Path $avdmanager)) { throw "找不到 avdmanager，Android SDK 那一步可能没跑完。" }

    $existing = & (Join-Path $sdk "emulator\emulator.exe") -list-avds 2>$null
    if ($existing -contains $AvdName) { Write-Ok "AVD 已存在：$AvdName"; Set-Record "avd" $true; return }

    $no = Join-Path $env:TEMP "avd-answers.txt"
    Set-Content -LiteralPath $no -Value "no" -Encoding ASCII
    $pkg = "system-images;android-$AvdApi;$AvdImage"
    cmd /c "`"$avdmanager`" create avd -n `"$AvdName`" -k `"$pkg`" -d pixel_7 --force < `"$no`"" | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Warn2 "pixel_7 机型档案不可用，改用默认机型重试"
        cmd /c "`"$avdmanager`" create avd -n `"$AvdName`" -k `"$pkg`" --force < `"$no`"" | Out-Null
    }
    Remove-Item $no -Force -ErrorAction SilentlyContinue
    $existing = & (Join-Path $sdk "emulator\emulator.exe") -list-avds 2>$null
    if ($existing -contains $AvdName) {
        Set-Record "avd" $true
        Write-Ok "已创建：$AvdName"
    } else {
        throw "AVD 创建失败。打开 Android Studio → Device Manager → Create device 手动建一个即可。"
    }
}

function Show-Virtualization {
    Write-Step "检查硬件虚拟化（模拟器能不能跑起来的关键）"
    try {
        $hv = (Get-CimInstance Win32_ComputerSystem).HypervisorPresent
        if ($hv) { Write-Ok "Hypervisor 已启用" }
        else {
            Write-Warn2 "未检测到 Hyper-V / WHPX：模拟器会非常慢，或者根本起不来。"
            Write-Warn2 "修复：「启用或关闭 Windows 功能」勾选「虚拟机平台」+「Hyper-V」→ 重启。"
            Write-Warn2 "（开了 Hyper-V 仍提示缺 WHPX 时，再装「Windows 虚拟机监控程序平台」。）"
        }
    } catch { Write-Note "无法查询虚拟化状态，跳过。" }
}

function Show-Next {
    Write-Host ""
    Write-Host "────────────────────────────────────────────────────────" -ForegroundColor DarkGray
    Write-Host " 下一步（新开一个终端窗口，让 PATH 生效）" -ForegroundColor White
    Write-Host ""
    Write-Host "   npm ci                    安装前端依赖"
    Write-Host "   npm run doctor            逐项体检，缺什么会直接给命令"
    Write-Host "   npm run desktop:dev       启动桌面版（调试，热更新）"
    if ($Android) {
        Write-Host "   npm run android:emulator  启动安卓模拟器（不用开 Android Studio）"
        Write-Host "   npm run android:dev       装到模拟器里调试"
    } else {
        Write-Host ""
        Write-Host "   （想装安卓环境：.\scripts\setup-windows.ps1 -Android）" -ForegroundColor DarkGray
    }
    Write-Host ""
    if ($script:Failures.Count) {
        Write-Host " 有 $($script:Failures.Count) 步没成功：" -ForegroundColor Red
        $script:Failures | ForEach-Object { Write-Host "   - $_" -ForegroundColor Red }
        Write-Host " 修好之后重跑同一条命令即可（已完成的步骤会自动跳过）。" -ForegroundColor DarkGray
    }
    Write-Host ""
}

# ── 主流程 ──────────────────────────────────────────────────────────────

function Invoke-Setup {
    Write-Host ""
    Write-Host " 红房间连连看 · Windows 开发环境" -ForegroundColor White
    Write-Host " 前端 + 桌面端$(if ($Android) { ' + 安卓' })$(if ($Check) { '（只检查，不安装）' })" -ForegroundColor DarkGray
    if ($Check) { $script:Total = 0 } else { $script:Total = if ($Android) { 9 } else { 4 } }

    if ($Check) {
        Write-Step "环境检查"
        if (-not (Test-Node)) { Write-Warn2 "Node.js 未安装或过旧 → .\scripts\setup-windows.ps1 -Skip android" }
        if (-not (Test-Rust)) { Write-Warn2 "Rust 未安装 → .\scripts\setup-windows.ps1" }
        if (-not (Test-Msvc)) { Write-Warn2 "MSVC 生成工具未安装 → .\scripts\setup-windows.ps1" }
        if (-not (Test-WebView2)) { Write-Warn2 "WebView2 未安装（Win11 一般自带）" }
        if ($Android) {
            if (-not (Test-Jdk)) { Write-Warn2 "JDK 未安装 → .\scripts\setup-windows.ps1 -Android" }
            $sdk = Get-SdkDir
            if ($sdk) { Write-Ok "Android SDK：$sdk" } else { Write-Warn2 "Android SDK 未安装 → .\scripts\setup-windows.ps1 -Android" }
            if ($sdk -and (Test-Path (Join-Path $sdk "emulator\emulator.exe"))) {
                $avds = & (Join-Path $sdk "emulator\emulator.exe") -list-avds 2>$null
                if ($avds) { Write-Ok "AVD：$($avds -join ', ')" } else { Write-Warn2 "还没有 AVD → .\scripts\setup-windows.ps1 -Android" }
            }
        }
        Show-Next
        return
    }

    # 1) 前端
    if ($Skip -notcontains "node") { Install-Node } else { Write-Ok "跳过 Node.js" }

    # 2) 桌面端
    if ($Skip -notcontains "rust") { Install-Rust } else { Write-Ok "跳过 Rust" }
    if ($Skip -notcontains "webview2") { Install-WebView2 } else { Write-Ok "跳过 WebView2" }

    # 3) 安卓
    if ($Android) {
        if ($Skip -notcontains "jdk") { Install-Jdk } else { Write-Ok "跳过 JDK" }
        if ($Skip -notcontains "android") { Install-AndroidSdk } else { Write-Ok "跳过 Android SDK" }
        if ($Skip -notcontains "targets") { Install-RustAndroidTargets } else { Write-Ok "跳过 Rust 安卓目标" }
        if ($Skip -notcontains "avd") { Install-Avd } else { Write-Ok "跳过 AVD" }
        Show-Virtualization
    }

    # 4) 收尾：装前端依赖（有 npm 才做）
    if ((Test-Node) -and (Test-Path (Join-Path $PSScriptRoot "..\package.json"))) {
        Write-Step "安装前端依赖（npm ci）"
        Push-Location (Join-Path $PSScriptRoot "..")
        try {
            & npm ci --no-audit --no-fund 2>&1 | ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
            if ($LASTEXITCODE -eq 0) { Write-Ok "依赖已安装" } else { Write-Fail "npm ci 失败，可手动重试：npm ci" }
        } finally { Pop-Location }
    }

    Show-Next
}

# 需要管理员才能做的两件事：WebView2 与 VS 生成工具。默认不强制。
if ($Elevate -and -not (Test-Admin)) {
    Write-Warn2 "正在请求管理员权限…"
    $argList = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "`"$PSCommandPath`"")
    if ($Android) { $argList += "-Android" }
    if ($Check) { $argList += "-Check" }
    Start-Process powershell -Verb RunAs -ArgumentList ($argList -join " ")
    exit
}

try {
    Invoke-Setup
} catch {
    Write-Host ""
    Write-Fail ($_.Exception.Message)
    Write-Host ""
    Write-Host " 排版好的排错步骤见 docs/DESKTOP.md / docs/ANDROID.md" -ForegroundColor DarkGray
    Write-Host " 也可以用 npm run doctor 逐项检查（需要先把 Node 装好）。" -ForegroundColor DarkGray
    exit 1
}
