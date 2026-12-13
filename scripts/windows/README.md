# Windows 一键脚本

这些脚本是给 Windows 用户准备的，方便本地开发和测试。双击对应的 `.bat` 文件即可运行（也可以在 PowerShell / CMD 里执行）。

> 所有脚本都会自动切换到仓库根目录，不需要你手动 `cd`。

## 先看这里：优先用 npm 脚本

`.bat` 面向「双击党」，但在终端里更推荐 npm 脚本——它们跨平台、会给出可复制的修复命令，并且可以在 CI 里被检查：

| 想做的事 | 推荐命令 | 对应 `.bat` |
| --- | --- | --- |
| **一次性装好开发环境** | `npm run setup` / `npm run android:setup` | —（`.bat` 不装东西） |
| 检查环境缺什么 | `npm run doctor` | `check-env.bat` |
| 网页开发 | `npm run dev` | `start-web-dev.bat` |
| 桌面端开发 | `npm run desktop:dev` | `start-desktop-dev.bat` |
| 桌面端打包 | `npm run desktop:build` | `build-desktop-release.bat` |
| **启动安卓模拟器** | `npm run android:emulator` | `android-emulator-test.bat`（顺带构建安装） |
| 安卓调试（热更新） | `npm run android:dev` | — |
| 看安卓日志 | `adb logcat` | `android-logcat.bat` |

两套入口的关系：`.bat` 负责「双击就好」，npm 脚本负责「可自动安装 + 可被 CI 校验」。二者做的事一致，冲突时以 npm 脚本为准。

完整文档：[`docs/DESKTOP.md`](../../docs/DESKTOP.md)（桌面端）、[`docs/ANDROID.md`](../../docs/ANDROID.md)（安卓）。

## 脚本一览

| 脚本 | 用途 | 需要的环境 |
| --- | --- | --- |
| `start-web-dev.bat` | 启动网页开发服务器（带热更新），默认打开 <http://localhost:5173> | Node.js 22+ |
| `start-desktop-dev.bat` | 启动 Tauri 桌面开发版（原生窗口，带热更新） | Node.js 22+、Rust、[Tauri 系统依赖](https://v2.tauri.app/start/prerequisites/) |
| `build-desktop-release.bat` | 构建桌面端发行版安装包（输出到 `src-tauri/target/release/bundle/`） | 同上 |
| `android-emulator-test.bat` | **一键在安卓模拟器上测试**：自动检测设备/模拟器 → 构建并安装 APK → 启动游戏 | 见下方“安卓测试” |
| `android-web-preview.bat` | 在安卓模拟器的浏览器里打开本地开发服务器（不需要 Android 构建工具链，适合快速看 UI） | Node.js 22+、ADB、已启动的模拟器 |
| `android-build-install-apk.bat` | 只做“构建调试 APK + 安装到已连接设备”这一步 | Android 构建工具链 |
| `android-logcat.bat` | 查看游戏的 Android 日志（排查闪退/黑屏时用） | ADB |
| `check-env.bat` | 检查本机环境（Node/Rust/Java/ADB/Android SDK/NDK）是否就绪 | 无 |

## 安卓测试（推荐流程）

### 方案 A：原生 APK（最接近真实安装效果）

这是 `android-emulator-test.bat` 做的事。

1. 安装前置工具：
   - [Node.js 22+](https://nodejs.org/)
   - [Rust](https://rustup.rs/)（安装后执行 `rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android`）
   - [Android Studio](https://developer.android.com/studio)（安装 Android SDK、SDK Platform、Build-Tools、NDK）
   - JDK 17（Android Studio 自带 JBR 即可）
2. 设置环境变量（按你的实际安装路径调整）：
   - `ANDROID_HOME` = 你的 Android SDK 目录（例如 `C:\Users\你\AppData\Local\Android\Sdk`）
   - `NDK_HOME` = `%ANDROID_HOME%\ndk\<版本号>`（例如 `...\ndk\27.0.12077973`）
   - 把 `%ANDROID_HOME%\platform-tools` 和 `%ANDROID_HOME%\emulator` 加到 `PATH`
3. 启动一个 Android 模拟器（Android Studio 的 Device Manager 里创建并启动），或者用 USB 连接真机并开启 USB 调试。
4. 双击 `android-emulator-test.bat`。

脚本会自动：
- 检查 `adb` 是否能找到设备；如果没有设备，会尝试列出本机 AVD 并启动第一个（需要 `emulator` 在 PATH 里）。
- 如果 `src-tauri/gen/android` 还没生成，会先执行 `npx tauri android init`。
- 构建调试版 APK（`npx tauri android build --debug --apk`）。
- 通过 `adb install -r` 安装 APK。
- 启动游戏（包名 `io.github.braineno.redroomlink`）。

> 首次构建会下载 Rust/Gradle 依赖，耗时较长（取决于网络和机器）。后续构建会快很多。

### 方案 B：浏览器快速预览（不需要 Android 构建工具链）

如果你只是想快速看 UI 在手机尺寸下的效果，用这个：

1. 启动安卓模拟器。
2. 双击 `android-web-preview.bat`。
3. 脚本会启动本地开发服务器，并用 `adb shell am start` 在模拟器浏览器里打开 `http://10.0.2.2:5173`。

`10.0.2.2` 是 Android 模拟器访问宿主机 `localhost` 的固定地址。

> 注意：这只是浏览器预览，不是 Tauri 原生壳。原生壳的行为（状态栏、安全区、WebView 差异）以方案 A 为准。

## 常见问题

- **`adb` 不是内部命令**：把 Android SDK 的 `platform-tools` 目录加入系统 PATH，然后重新打开终端。
- **找不到设备**：先在 Android Studio Device Manager 里启动模拟器，或执行 `adb devices` 确认设备在线。
- **`tauri android build` 失败**：先跑一遍 `check-env.bat` 看缺什么；常见原因是 `NDK_HOME` 没设、Rust Android target 没装、或者 JDK 版本不对。
- **Gradle 下载慢/失败**：给 Gradle 配置镜像或代理（在 `%USERPROFILE%\.gradle\gradle.properties` 里设置）。
- **游戏装上了但黑屏**：运行 `android-logcat.bat` 看日志；也可以先用方案 B 确认前端本身没问题。
- **想看真机效果**：真机走 USB 调试即可，脚本同样适用（`adb` 能看到设备就行）。
