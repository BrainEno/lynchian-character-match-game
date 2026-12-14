# 调试脚本

所有脚本都在仓库根目录之外也能直接调用（脚本会自动切换到仓库根目录）。每个脚本都支持 `--help`。

> **`npm run doctor` 与 `npm run setup` 目前由 Node 实现**（`scripts/doctor.mjs` / `scripts/setup.mjs`），
> 因为 Windows 上需要**真正执行安装**（winget / rustup / sdkmanager），而 shell 版本只能给出提示。
> 两者的平台参数保持一致（`web | desktop | android | ios | all`），用法可以直接迁移。
> 想用原来的 shell 版本：`npm run doctor:sh` / `npm run setup:sh`。

> 参考了 [lyric-forge-ktv/scripts](https://github.com/BrainEno/lyric-forge-ktv/tree/main/scripts) 的组织方式：
> 统一的环境体检、`--mode` 式的构建入口、产物输出到 `release/` 并生成 SHA-256 校验文件。

## 快速开始

```bash
npm run doctor        # 1. 体检：检查各平台工具链，并给出修复命令
npm run setup         # 2. 准备：安装依赖、添加 Rust 目标、生成移动端工程（需要对应平台）
npm run dev:web       # 3. 调试网页端（热更新，手机可用同一 Wi-Fi 访问）
npm run check         # 4. 提交前的一键质量检查（与 CI 相同）
```

也可以直接运行 `bash scripts/<脚本名>.sh`。

## 脚本一览

| 脚本 | npm 别名 | 用途 | 平台 |
| --- | --- | --- | --- |
| `doctor.sh [web\|desktop\|android\|ios\|all]` | `npm run doctor:sh`（主入口是 `doctor.mjs`） | 环境体检，缺失项会给出修复命令，缺失时退出码为 1 | 全部 |
| `setup.sh [--android] [--ios] [--desktop] [--all] [--install]` | `npm run setup:sh`（主入口是 `setup.mjs`） | 安装 npm 依赖，添加 Rust 目标，生成 `src-tauri/gen` 移动端工程 | 全部 |
| `dev_web.sh [--prod] [--port N]` | `dev:web` / `dev:web:prod` | 网页端：Vite 开发服务器；`--prod` 用生产构建做离线验证 | 全部 |
| `dev_desktop.sh [--build]` | — | 桌面端：`tauri dev` 调试窗口；`--build` 生成安装包 | 全部 |
| `dev_android.sh [--run\|--build\|--install\|--logs] [--host]` | `dev:android` / `install:apk` | Android：在真机运行、安装 APK、查看日志 | 全部（需要 adb 与设备） |
| `build_android_apk.sh [--abi aarch64] [--clean] [--install]` | `build:apk` | 构建 Android 调试版 APK，输出到 `release/android/` | 全部 |
| `dev_ios.sh [--xcode] [-- 参数]` | `dev:ios` | iOS：在模拟器或 iPhone 上运行并热更新；`--xcode` 只打开 Xcode | 仅 macOS |
| `build_ios.sh [--simulator\|--device]` | `build:ios` | iOS：模拟器编译检查（不签名）；`--device` 打开 Xcode 用于真机安装 | 仅 macOS |
| `check_all.sh [--skip-rust] [--skip-shell]` | `npm run check` | 类型检查、单元测试、生产构建、shellcheck、cargo check、标识检查 | 全部 |
| `test.sh [--watch] [关键字]` | `test:watch` | 运行 Vitest，可按文件名关键字过滤 | 全部 |
| `check_identifiers.sh` | — | 检查应用标识格式，以及已生成的 Android / iOS 工程是否一致 | 全部 |
| `clean.sh [--rust] [--android] [--deps] [--generated] [--all]` | `npm run clean` | 清理产物与缓存 | 全部 |

内部使用的文件：`_common.sh`（公共函数，由其他脚本 `source`，不要直接运行）。

## 常见流程

### 网页端：验证离线可玩

```bash
npm run dev:web:prod   # 生产构建 + vite preview，监听 0.0.0.0
```

打开浏览器访问，加载一次后在开发者工具里切换为 Offline，刷新仍应可以游玩（网页端通过 Service Worker 缓存）。

### 桌面端

```bash
bash scripts/doctor.sh desktop     # Linux 需要 WebKitGTK；Windows 需要 WebView2
bash scripts/dev_desktop.sh        # 打开桌面窗口，前端与 Rust 改动都会自动重载/重编译
```

### Android：调试版 APK 与真机

```bash
bash scripts/setup.sh --android        # 首次：添加 Rust 目标并生成 src-tauri/gen/android
bash scripts/build_android_apk.sh      # 输出 release/android/red-room-link-<版本>-debug.apk 与 .sha256
bash scripts/dev_android.sh --install  # 构建并安装到已连接的手机（需要 USB 调试）
bash scripts/dev_android.sh --logs     # 另开终端查看日志
bash scripts/dev_android.sh --host     # 真机热更新：手机需与电脑在同一网络，并能访问电脑的 5173 端口
```

APK 默认包含 4 个 CPU 架构（体积大）。只为自己的手机构建可以加 `--abi aarch64`，速度更快。

提示：`build_android_apk.sh` 使用**调试证书**签名，只用于自己侧载测试，不用于上架。

### iOS：个人 Apple ID 侧载（仅 macOS）

```bash
bash scripts/setup.sh --ios     # 首次：添加 Rust 目标并生成 src-tauri/gen/apple
bash scripts/build_ios.sh       # 模拟器编译检查（不签名，与 CI 相同）
bash scripts/build_ios.sh --device   # 打开 Xcode：选择 Personal Team，连接 iPhone，点击 Run
bash scripts/dev_ios.sh         # 或直接用 tauri 在模拟器/真机上热更新
```

注意：

- 真机安装前需要在 Xcode 的 Settings → Accounts 中登录 Apple ID，并在 iPhone 上开启开发者模式。
- 个人免费账号签名的应用 **7 天后失效**，到期后重新运行 `build_ios.sh --device` 即可。
- Xcode 中设置的签名 Team 保存在 `src-tauri/gen/apple` 里；`clean.sh --generated` 会删除它，请谨慎使用。

### 提交前检查

```bash
npm run check                   # 全部检查
npm run check -- --skip-rust    # 没有安装 Rust 时使用
```

`check_all.sh` 与 CI 的检查项一致，任何一项失败都会以退出码 1 结束。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `DRY_RUN=1` | 只打印将要执行的命令，不真正执行；缺少工具链时也会继续演练流程。例如 `DRY_RUN=1 bash scripts/build_android_apk.sh` |
| `ANDROID_HOME` | Android SDK 路径（macOS 通常为 `~/Library/Android/sdk`） |
| `NDK_HOME` | Android NDK 路径，例如 `$ANDROID_HOME/ndk/<版本号>` |
| `JAVA_HOME` | JDK 17 路径（可使用 Android Studio 自带的 JBR） |
| `RUST_BACKTRACE` | 默认设为 1，Rust 出错时打印完整回溯 |

## 注意事项

- **Windows**：脚本使用 bash。请使用 Git Bash 或 WSL 运行（`npm run ...` 别名在装有 Git Bash 的 PowerShell 中同样可用）。iOS 脚本只能在 macOS 上运行。
- **shellcheck**：CI 会运行 `shellcheck -x scripts/*.sh`。本地可以用 `brew install shellcheck` 安装。
- **产物位置**：`release/` 已加入 `.gitignore`，不会提交到仓库。
- **已验证范围**：在 Linux 环境中验证了 `doctor`、`setup`、`dev_web`（含 `--prod` 的 DRY_RUN）、`check_all`、`test`、`clean`、`check_identifiers`，以及在错误系统上的报错。Android 与 iOS 的实际构建、安装与真机运行，需要在对应的开发机上运行。
