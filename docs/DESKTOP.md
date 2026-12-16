# 桌面端开发与打包

> 目标：在一台**没有装过任何开发工具**的 Windows / macOS 电脑上，从零到「窗口里跑起红房间」，并说清楚打包出来的安装包在**用户电脑上**为什么不需要预装依赖。
>
> 安卓（含模拟器启动）见 [`ANDROID.md`](./ANDROID.md)。只想在浏览器里玩：`npm ci && npm run dev`，不需要 Rust。

---

## 0. 30 秒摘要

| 你想做的事 | 一条命令 |
| --- | --- |
| 检查这台机器缺什么（并给出修复命令） | `npm run doctor` |
| Windows：自动装齐前端 + 桌面端环境 | `npm run setup` |
| 启动桌面版（调试，改代码即时刷新） | `npm run desktop:dev` |
| 打安装包 | `npm run desktop:build` |
| 只玩网页版 | `npm run dev` |

`npm run doctor` 是这一轮新增的**体检命令**：它逐项检查 Node、Rust、WebView2、MSVC / Xcode / WebKitGTK、JDK、Android SDK/NDK/AVD，并在每一项后面打印可以直接复制的修复命令。任何一项缺失都不会中断，最后统一给出结论。

---

## 1. 桌面端到底需要哪些东西

### 1.1 开发时（你的电脑）

| 依赖 | 作用 | 装不上会怎样 |
| --- | --- | --- |
| Node.js ≥ 20.19（建议 22 LTS） | 跑 Vite 前端与 Tauri CLI | `npm` 命令不存在 |
| Rust stable ≥ 1.77.2 | 编译原生窗口外壳 | `npm run desktop:dev` 报 `cargo not found` |
| **Windows**：MSVC C++ 生成工具 | Rust 在 Windows 上的链接器 | `link.exe not found` / `error: linker 'link.exe' not found` |
| **Windows**：WebView2 运行时 | 应用内嵌的浏览器内核 | 窗口打开后**白屏**（开发时通常已有，Win11 自带） |
| **macOS**：Xcode Command Line Tools | 编译与签名 | `xcrun: error` |
| **Linux**：WebKitGTK 4.1 等 | 同 WebView2，Linux 上是 WebKitGTK | 编译期报找不到 `webkit2gtk-4.1` |

### 1.2 用户安装时（拿到安装包的人）

**不需要装 Rust、Node、.NET、Visual C++ 运行库。** 具体来说：

- **WebView2**：安装包会处理，详见第 3 节。
- **Visual C++ 运行库**：Tauri 2 默认 `build.windows.staticVCRuntime = true`，即把 VC 运行库**静态链接**进 exe，用户的电脑不需要装 VC++ Redistributable。本项目没有改动这个默认值。
- **.NET**：Tauri 2 的 **NSIS** 安装器不依赖 .NET（旧版的 WiX/MSI 才和 .NET 有关系，而我们已经只用 NSIS）。

---

## 2. 第一次把桌面版跑起来

### 2.1 Windows（推荐：一键）

```powershell
# 在仓库根目录
npm run setup            # 前端 + 桌面端（Node、Rust、MSVC、WebView2）
npm run doctor           # 逐项确认
npm run desktop:dev      # 打开桌面窗口
```

`npm run setup` 实际调用 `scripts/setup-windows.ps1`，它会：

1. 检查并（用 winget）安装 **Node.js 22 LTS**、**Visual Studio 2022 生成工具**（C++ 工作负载）、**Rust**（rustup）、**WebView2**（需要管理员权限时只提示，不强行提权）；
2. 每一项都先检测再安装，**可以反复运行**；失败后重跑会从断点继续（记录在 `%LOCALAPPDATA%\RedRoomLink\setup-done.txt`）；
3. 最后执行 `npm ci` 并打印下一步命令。

执行策略（PowerShell 默认禁止运行 `.ps1`）已经由 `npm run setup` 用 `-ExecutionPolicy Bypass` 处理，不需要改系统设置。想手动运行：

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1
powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1 -Check     # 只看缺什么
```

### 2.2 macOS / Linux

`npm run setup` 在这两个平台**不会**擅自安装系统包，而是打印出对应的一段命令（Rust、Xcode CLT / WebKitGTK、Node、可选的安卓部分）。照着复制即可。

macOS 一段话版：

```bash
xcode-select --install
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh    # 装完重开终端
npm ci && npm run desktop:dev
```

Ubuntu/Debian 一段话版：

```bash
sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
npm ci && npm run desktop:dev
```

### 2.3 第一次启动会发生什么

`npm run desktop:dev` 等价于 `tauri dev`：

1. 自动执行 `beforeDevCommand`（`npm run dev`），Vite 在 **5173** 端口起开发服务器；
2. 编译 Rust（第一次 1–5 分钟，之后增量几秒），打开一个 1280×800 的原生窗口；
3. 窗口加载的就是 `http://localhost:5173`——**改动前端代码即时生效**，改 Rust 代码会自动重编译并重启窗口。

> 端口被占用时：先关掉占用 5173 的进程，或临时 `npx vite --port 5174` 并把 `src-tauri/tauri.conf.json` 里的 `build.devUrl` 改成同端口。

---

## 3. 安装包为什么在别人的电脑上也能直接开（WebView2）

这是「用户电脑没有预装依赖」的核心问题。Tauri 的应用外壳是 exe，界面由系统里的 **WebView2**（Chromium 内核）渲染。Windows 11 自带 WebView2；**Windows 10 不一定**；全新装的系统、精简系统、部分企业镜像可能没有。

项目在 [`src-tauri/tauri.windows.conf.json`](../src-tauri/tauri.windows.conf.json) 里显式指定了策略：

```json
{
  "bundle": {
    "targets": ["nsis"],
    "windows": {
      "webviewInstallMode": { "type": "embedBootstrapper", "silent": true }
    }
  }
}
```

### 3.1 四种策略怎么选

| 策略 | 需要联网 | 安装包多出 | 适用 |
| --- | --- | --- | --- |
| `downloadBootstrapper`（Tauri 默认） | 是 | 0 MB | 体积最小，但**离线电脑装不上** |
| **`embedBootstrapper`（本项目当前选择）** | 是 | ≈ 1.8 MB | 安装包自带引导器，少一次下载步骤，Win10 兼容性更好 |
| `offlineInstaller` | 否 | ≈ 127 MB | 完全离线分发（U 盘、内网、展会） |
| `fixedRuntime` | 否 | ≈ 180 MB | 固定 WebView2 版本，自己负责安全更新 |

选择 `embedBootstrapper` 的理由：它把微软官方的 WebView2 引导器打进了安装包，用户机器上**有** WebView2 时安装器直接跳过，**没有**时自动静默安装——整个过程用户只需要点「下一步」，不会出现「先自己去下载一个运行时」的提示。代价是安装包大约多 1.8 MB。

> ⚠️ 如果你要发给**完全没网**的电脑（比如离线演示机），把它改成 `offlineInstaller` 重新打包即可，安装包会变成约 130 MB，但不再需要任何网络。
>
> 无论哪种策略，应用启动后都**完全离线运行**——游戏资源全部在包内，不请求任何网络。

### 3.2 其他 Windows 安装包设置

| 设置 | 值 | 说明 |
| --- | --- | --- |
| `targets` | `["nsis"]` | 只出 `-setup.exe`。`.msi` 只能在 Windows 上构建且依赖 WiX，对个人分发没有必要 |
| `nsis.installMode` | `currentUser` | **无需管理员权限**，装到用户目录（`%LOCALAPPDATA%`），卸载在「设置 → 应用」里 |
| `nsis.languages` | `SimpChinese`, `English` | 中文系统显示中文界面，其他显示英文 |
| `displayLanguageSelector` | `false` | 不额外弹语言选择框，按系统语言自动选 |
| `compression` | `lzma` | 默认，体积最小 |
| `installerIcon` | `icons/icon.ico` | 安装器与卸载器使用同一枚红房间图标 |

`currentUser` 的意义：普通用户双击就能装，不会弹 UAC 提权框——这是「对用户友好」最直接的一步。

### 3.3 打包与产物位置

```bash
npm run desktop:build
```

产物：

- Windows：`src-tauri/target/release/bundle/nsis/红房间连连看_1.0.0_x64-setup.exe`
- macOS：`src-tauri/target/release/bundle/dmg/`
- Linux：`src-tauri/target/release/bundle/deb/`、`appimage/`

安装包**没有代码签名**。Windows SmartScreen 会提示「未知发布者」，点「更多信息 → 仍要运行」即可。

#### macOS 下载与首次启动

- 发布版 `.dmg` 会附在 [GitHub Releases](https://github.com/BrainEno/lynchian-character-match-game/releases/latest)。打开镜像后把应用拖入「应用程序」。
- 首次启动可能被 Gatekeeper 拦截：在 Finder 对应用点右键（或 Control-点击）→「打开」→ 在确认框中再次选「打开」。因为版本未签名/公证，macOS 不会显示可验证的开发者身份；只从本仓库 Releases 下载。
- 游戏完全离线；存档留在当前 Mac 的本地应用数据目录。跨设备迁移请在游戏内导出 / 导入存档。
- 工作流为两种架构分别构建：Apple Silicon 下载文件名含 `aarch64`，Intel 下载文件名含 `x86_64`。下载与本机芯片匹配的 `.dmg`；Apple Silicon 也可通过 Rosetta 运行 Intel 版，但优先选原生版本。


### 3.4 用 CI 打包（不需要本地环境）

推一个 `v*` 标签（例如 `git tag v1.0.1 && git push origin v1.0.1`），[`.github/workflows/desktop.yml`](../.github/workflows/desktop.yml) 会在 Windows / macOS（Apple Silicon 与 Intel）/ Linux 上构建，并发布**公开 Release**；Actions 手动运行仍只生成草稿 Release。

---

## 4. 常见故障

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `cargo not found` / `rustc not found` | Rust 没装，或 PATH 没生效 | `npm run setup`；装完**新开**终端 |
| `link.exe not found` | 缺 MSVC C++ 工作负载 | Visual Studio Installer → 修改 → 勾选「使用 C++ 的桌面开发」 |
| 窗口打开是**白屏** | WebView2 缺失，或前端没构建 | `npm run doctor` 看 WebView2；`npm run build` 后再试 |
| `failed to run 'cargo metadata'` | 在 `src-tauri/` 里直接跑命令，或 Rust 缺失 | 在**仓库根目录**跑 `npm run desktop:dev` |
| 端口 5173 被占用 | 之前的 dev server 没退 | 关掉旧进程，或改 `devUrl` 与 `vite` 端口 |
| Linux 报 `webkit2gtk-4.1 not found` | 缺系统库 | `sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf` |
| 打包时报 `productName` 含非法字符 | 产品名包含 `/ \ : * ? " < > \|` | 不要改 `productName`；需要区分版本时改 `version` |
| 安装后打不开、无提示 | 被杀毒软件拦截（未签名 exe） | 加白名单；正式分发建议购买代码签名证书 |

---

## 5. 相关文件

| 文件 | 作用 |
| --- | --- |
| `src-tauri/tauri.conf.json` | 主配置：窗口、`frontendDist`、`devUrl`、图标 |
| `src-tauri/tauri.windows.conf.json` | **仅 Windows** 的覆盖配置（NSIS、WebView2 策略、安装语言） |
| `src-tauri/src/lib.rs` | 桌面与移动端共用的 `run()` 入口 |
| `src-tauri/src/main.rs` | 桌面可执行文件入口，发布版不弹控制台 |
| `src-tauri/capabilities/default.json` | 权限：仅 `core:default`（游戏不联网、不读写文件） |
| `scripts/setup-windows.ps1` | Windows 一键安装脚本 |
| `scripts/doctor.mjs` | 跨平台环境体检 |
| `scripts/verify-config.mjs` | 校验 Tauri 配置（CI 里跑，防止覆盖文件写错字段） |

Tauri 的平台覆盖机制：`tauri.windows.conf.json` 会**与主配置深合并**，所以覆盖文件里只需要写和主配置不同的部分（这也是 CI 里那份校验会跳过 `identifier` 等必填项的原因）。
