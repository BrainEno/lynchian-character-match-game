# 安卓开发：模拟器与真机

> 目标：回答两个问题——**Windows 上怎么直接启动安卓模拟器？** 以及 **怎么把红房间跑到模拟器里、改动即时生效？**
>
> 桌面端见 [`DESKTOP.md`](./DESKTOP.md)。iOS 见文末。

---

## 0. 先回答：Windows 有没有直开模拟器的办法

**有，而且不需要打开 Android Studio。** 模拟器本体就是 SDK 里一个 exe：

```powershell
# 默认安装路径（Android Studio 装完之后）
%LOCALAPPDATA%\Android\Sdk\emulator\emulator.exe -avd <你的AVD名字>

# 先看有哪些 AVD
%LOCALAPPDATA%\Android\Sdk\emulator\emulator.exe -list-avds
```

三种启动方式，按「省事程度」排序：

| 方式 | 怎么做 | 适合 |
| --- | --- | --- |
| **① 项目的命令（推荐）** | `npm run android:emulator` | 不想记路径和 AVD 名；会自动找 SDK、没有 AVD 就建一个、启动后等开机完成 |
| ② Android Studio → Device Manager → ▶ | 图形界面点两下 | 已经开着 Android Studio |
| ③ 命令行 / 快捷方式 | 上面的 `emulator.exe -avd 名字` | 想自己控制参数（分辨率、GPU、冷启动） |

`npm run android:emulator` 做完之后，模拟器窗口就常驻了；之后每次调试只要 `npm run android:dev`，它会复用这台已经在跑的模拟器。

> 也可以给它做一个桌面快捷方式：右键 `emulator.exe` → 发送到 → 桌面快捷方式 → 属性 → 目标末尾加上 ` -avd <AVD名>`。这样以后双击就能开模拟器，比开 Android Studio 快得多。

### 一键：启动模拟器并直接开始调试

```bash
npm run android:emulator -- --dev     # 启动 → 等开机 → 自动 tauri android dev
# 或先启动，之后反复调试
npm run android:emulator
npm run android:dev
```

---

## 1. 首次配置安卓环境

### 1.1 需要什么

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| JDK | 17 或 21 | Gradle 构建 |
| Android SDK | Platform **34**、Build-Tools **34.0.0** | 编译目标 |
| Android NDK | **27.0.12077973**（CI 用这个版本） | 编译 Rust 原生库 |
| Rust 安卓目标 | `aarch64` / `armv7` / `i686` / `x86_64-linux-android` | —— |
| Android Emulator + 系统镜像 | `system-images;android-34;google_apis_playstore;x86_64` | 模拟器 |

> 本项目 `minSdkVersion` 是 **24**（Android 7.0），日常使用的手机都能装。

### 1.2 Windows 一键（含安卓）

```powershell
npm run android:setup          # = setup-windows.ps1 -Android
```

它会额外完成：

1. **JDK 21**（Temurin）→ 设置 `JAVA_HOME`
2. **Android 命令行工具**：从 Google 的版本目录解析最新下载地址（不写死文件名），解压到 `%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest`
   - 已经用 Android Studio 装过 SDK 的，会**直接复用**，不再下载
3. `sdkmanager` 安装 platform-tools / platform 34 / build-tools / **NDK** / emulator / 系统镜像（约 4–5 GB，最慢的一步）
4. 设置 `ANDROID_HOME`、`ANDROID_SDK_ROOT`、`NDK_HOME`（都是**用户级**环境变量），并把 `platform-tools`、`cmdline-tools\latest\bin`、`emulator` 加入 PATH
5. `rustup target add` 四个安卓目标
6. 用 `avdmanager` 创建 AVD `RedRoom_Pixel7_API34`（Pixel 7 / API 34 / Play Store 镜像）
7. 检查 Hyper-V / 虚拟化并给出提示

> 已经装过 Android Studio 的用户不需要这一步——脚本会检测并复用现有 SDK，只补缺的组件。
> 想跳过某一步：`.\scripts\setup-windows.ps1 -Android -Skip jdk,avd`（可选 `node,rust,webview2,jdk,android,targets,avd`）。

### 1.3 macOS / Linux

```bash
# macOS
brew install --cask android-commandlinetools
export ANDROID_HOME="$HOME/Library/Android/sdk"
sdkmanager "platforms;android-34" "build-tools;34.0.0" "ndk;27.0.12077973" "emulator" \
           "system-images;android-34;google_apis_playstore;arm64-v8a"   # Apple Silicon 用 arm64
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npm run android:emulator        # 没有 AVD 会自动建
```

Linux 上额外要注意 **KVM**：`ls /dev/kvm` 存在才行，否则模拟器会慢到无法使用。`sudo apt install qemu-kvm && sudo usermod -aG kvm $USER`，然后重新登录。

### 1.4 确认配置对不对

```bash
npm run doctor             # 全部检查（含安卓）
npm run doctor:android     # 只看与安卓相关的项
npm run android:devices    # 列出当前连接/在跑的设备与模拟器
npm run android:emulator -- --list    # 列出 SDK 路径、AVD、已连接设备
```

---

## 2. 日常调试流程

```bash
npm run dev                    # 日常改 UI：浏览器最快（不需要任何安卓工具链）
npm run android:emulator       # 需要看原生壳时：开模拟器
npm run android:dev            # 装进模拟器，热更新
```

`npm run android:dev` 是对 `tauri android dev` 的包装，省掉三件麻烦事：

1. **没有设备时自动拉起模拟器**（不想自动开可加 `--no-emulator`）
2. **首次自动执行 `tauri android init`**（生成 `src-tauri/gen/android`，该目录已在 `.gitignore` 中）
3. **设备名按位置参数传**——`tauri android dev` 只接受 `tauri android dev <device>`，写成 `--device` 会报错；包装脚本帮你处理好了
4. 启动前会先检查 Rust / JDK / NDK，缺什么直接说，而不是等 Gradle 报一屏错

### 2.1 命令对照

| 命令 | 说明 |
| --- | --- |
| `npm run android:dev` | 调试模式（Rust 也带热重载），自动选设备 |
| `npm run android:dev -- emulator-5554` | 指定设备（真机序列号从 `npm run android:devices` 里看） |
| `npm run android:dev -- --device` | 只列出设备，不启动 |
| `npm run android:emulator` | 启动模拟器并等开机完成 |
| `npm run android:emulator -- --cold` | 冷启动并清空数据（快照坏了 / 黑屏时用） |
| `npm run android:emulator -- --gpu-sw` | 软件渲染（显卡驱动导致黑屏时用） |
| `npm run android:emulator -- --list` | 看 SDK / AVD / 设备，不做任何改动 |
| `npm run android:build` | 打未签名的 release APK |
| `npm run android:build -- --debug --apk` | 打调试 APK（可直接侧载） |

### 2.2 真机

1. 手机「设置 → 关于手机 → 连点版本号 7 次」打开开发者模式
2. 开发者选项里打开 **USB 调试**
3. USB 连接电脑，手机上弹「允许 USB 调试」→ 允许
4. `npm run android:dev`（会自动选中真机；同时连着模拟器时用序列号指定）

### 2.3 看界面与调试

- **Chrome 远程调试**：电脑上打开 `chrome://inspect`，能看到应用内的 WebView，点 `inspect` 就是完整的 DevTools（元素、控制台、网络、性能）。
- **看日志**：`adb logcat | findstr redroom`（Windows）或 `adb logcat | grep -i redroom`。
- **看崩溃**：`adb logcat -b crash`。

### 2.4 在手机浏览器里快速看 UI（不构建原生壳）

如果只是想验证某种屏幕尺寸下的排版，不必等 Gradle：

```bash
npm run dev -- --host          # 记下终端里的 http://192.168.x.x:5173
# 手机与电脑同 Wi-Fi，浏览器打开该地址
```

或者用现有的 `scripts/windows/android-web-preview.bat`（它会用 `adb reverse` 把 `localhost:5173` 映射到手机）。

---

## 3. 模拟器本身的使用

### 3.1 常用操作

| 想做的事 | 做法 |
| --- | --- |
| 旋转屏幕 | 模拟器工具栏的旋转按钮，`Ctrl+←/→` |
| 改音量 / 震动 | 工具栏 `⋯` → Volume；震动在脚本里已 try/catch，模拟器不震动是正常的 |
| 模拟返回键 | 工具栏 ◁ 键；游戏内是「返回主菜单」 |
| 安装 APK | 直接把 `.apk` 拖进模拟器窗口 |
| 截图 | 工具栏相机按钮 |
| 键盘输入 | 默认可用物理键盘 |
| 清空数据重来 | `npm run android:emulator -- --cold` |

### 3.2 竖屏

游戏是**竖屏**设计。`src-tauri/tauri.android.conf.json` 里把窗口设为不可调整大小；真正的横竖屏锁定由 Android 工程的 `AndroidManifest.xml` 决定（`tauri android init` 生成，默认跟随系统）。如果发现模拟器里变成横屏，用工具栏旋转按钮转回来，或在 `src-tauri/gen/android/app/src/main/AndroidManifest.xml` 的 `<activity>` 上加 `android:screenOrientation="portrait"`。

### 3.3 安全区与刘海

前端已经处理：`index.html` 有 `viewport-fit=cover`，CSS 里 `env(safe-area-inset-*)` 用于底部导航与弹层。**Android 的刘海在 Tauri 里默认会被处理成 padding**；如果某台机器上底部导航被手势条挡住，优先检查 `src/index.css` 里 `.dock` 的 `safe-area-inset-bottom` 是否被覆盖。

---

## 4. 常见故障

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `npm run android:emulator` 报「没找到 Android SDK」 | 没装 SDK，或装在非默认路径 | 设 `ANDROID_HOME`；或 `npm run android:setup` |
| 模拟器窗口一闪而过 / 一直黑屏 | **没开硬件虚拟化** | 任务管理器 → 性能 → CPU 看「虚拟化：已启用」；未启用则「启用或关闭 Windows 功能」勾选「虚拟机平台」+「Hyper-V」后重启 |
| 选了 Hyper-V 仍报 WHPX 不可用 | 缺「Windows 虚拟机监控程序平台」 | 同一界面勾选它，重启 |
| 模拟器极慢 | 无加速（Linux 无 KVM / Windows 无 WHPX） | 同上；或改用真机 |
| `INSTALL_FAILED_INSUFFICIENT_STORAGE` | 模拟器磁盘小 | 编辑 AVD 增大 internal storage，或 `--cold` 重置 |
| `tauri android init` 报 `cargo metadata` | Rust 没装 / PATH 未生效 | 新开终端；`npm run doctor` |
| Gradle 报 `Unsupported class file major version` | JDK 太新或太旧 | 用 JDK 17/21，`JAVA_HOME` 指过去 |
| Gradle 报找不到 NDK | 没装 NDK 或 `NDK_HOME` 不对 | SDK Manager 装 NDK；`npm run doctor` 会显示已装版本 |
| `adb: device unauthorized` | 手机没点「允许 USB 调试」 | 重新插拔，手机上允许；`adb kill-server && adb devices` |
| 装上了但白屏 | 前端资源没构建进 debug 包 | 用 `npm run android:dev`（走 devUrl，不依赖 dist） |
| 中文显示成方框 | 系统缺中文字体（少见，多在精简版模拟器镜像） | 换 Play Store 镜像，或在系统设置里装中文字体 |

---

## 5. 打包 APK

```bash
npm run android:build -- --debug --apk    # 调试版（可直接侧载，用调试证书）
npm run android:build                     # 未签名 release APK
```

产物在 `src-tauri/gen/android/app/build/outputs/apk/`。

CI 也会做：[`.github/workflows/mobile.yml`](../.github/workflows/mobile.yml) 在 Linux runner 上构建**未签名调试 APK**并作为 artifact 上传。手动运行时下载 `red-room-link-debug-apk`，传到手机点安装即可（需要允许「安装未知来源应用」）。

签名发布（上架或长期分发）需要自己生成 keystore，并配置 `src-tauri/gen/android/app/build.gradle.kts` 的 `signingConfigs` 与 `tauri.conf.json` 的 `bundle.android`。个人自用无需这一步。

---

## 6. iOS（简要）

iOS **只能在 macOS 上构建**。Windows 上无法编译 iOS，这是苹果工具链的限制，不是项目配置问题。

```bash
# macOS
需要 Xcode + CocoaPods（brew install cocoapods）
npm run tauri ios init
npm run tauri ios dev          # 模拟器 / 真机（真机需要 Apple ID 签名）
```

- 没有 Mac：用 CI 的 `ios` job（macos runner）做编译检查；真要装到自己 iPhone 上，需要一台 Mac + 你自己的 Apple ID（免费账号签名 7 天有效）。
- 手机端适配（安全区、竖屏、触屏交互）在前端已处理，与 Android 共用同一份代码。

---

## 7. 相关文件

| 文件 | 作用 |
| --- | --- |
| `src-tauri/tauri.android.conf.json` | 仅安卓的覆盖配置（窗口不可缩放、minSdk 24） |
| `scripts/android-emulator.mjs` | 找 SDK / 建 AVD / 启动 / 等开机 |
| `scripts/android-dev.mjs` | `tauri android dev` 的包装（自动开模拟器、init、选设备） |
| `scripts/lib/android.mjs` | SDK 探测、AVD 列表、系统镜像选择、等开机（供上面两个脚本复用） |
| `scripts/setup-windows.ps1` | `-Android` 时安装 JDK/SDK/NDK/AVD |
| `.github/workflows/mobile.yml` | CI 构建调试 APK、iOS 编译检查 |
| `src-tauri/icons/android/` | 各密度图标（已生成） |
