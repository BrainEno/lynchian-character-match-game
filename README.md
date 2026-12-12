# 红房间连连看 · The Red Room Link

一款以大卫·林奇作品氛围为灵感的角色主题小游戏合集。以红房间 / Twin Peaks 等作品的视觉与声音元素为底色，在同一个应用里收纳多种小游戏模式。

- **连连看（主线）**：连接两张相同的角色卡片清空棋盘，在 **40 个关卡**中体验不同的棋盘形状与机制，并逐步收集 **70 位角色**。
- **今日梦境（每日挑战）**：每天一张固定梦境棋盘（全员同日同盘），完成后记录连续挑战天数；指认、翻牌、案卷也有各自的每日挑战，四种都完成即「四重梦境」。
- **档案指认（面孔测验）**：根据角色肖像、台词或作品信息辨认梦中人，连对加分、失误扣命。共 5 种模式：经典、闪电、深渊、**静默俱乐部**（全程看不见脸）、马拉松。
- **红房间翻牌（记忆）**：翻开红幕配对同一张面孔，按步数拿星，支持 7 种牌桌（4×3 至 6×6，最多 18 对）。
- **一桩命案（推理）**：每轮三张同作品的档案卡 + 一句线索，把对的卡推给库珀。有「一桩命案」（8 轮 60 秒）与「长夜马拉松」（每轮 12 秒、3 次失误）两种规则，另有每日案卷。
- **案件总览（成就）**：汇总关卡、每日、测验、翻牌、案卷与收藏进度，并展示成就徽章。

- 🌐 **网页端**：可在浏览器中游玩，首次联网访问后即可**完全离线**使用（可“添加到主屏幕”像应用一样打开）。
- 🖥️ **桌面端**：基于 [Tauri 2](https://tauri.app) 打包，Windows / macOS / Linux 安装包，**无需网络**。
- 📱 **移动端**：同一套 Tauri 工程，可构建 Android 调试版 APK，以及可在自己 iPhone 上侧载的 iOS 版本，**完全离线**，并针对竖屏手机做了适配（安全区、触屏角色名、棋盘尺寸）。

---

## 目录

1. [玩法](#玩法)
2. [道具与结转](#道具与结转)
3. [关卡与机制](#关卡与机制)
4. [本地运行（网页端）](#本地运行网页端)
5. [离线使用](#离线使用)
6. [桌面端（Tauri）](#桌面端tauri)
   - [移动端（Android / iOS）](#移动端android--ios)
7. [调试脚本（一键）](#调试脚本一键)
8. [测试](#测试)
9. [项目结构](#项目结构)
10. [技术栈](#技术栈)

---

## 玩法

- **连接**：点击两张相同的角色卡片进行配对。两张牌之间的连线最多拐**两次弯**，并且路径不能穿过其他牌、立柱或未揭开的红幕。
- **限时**：每关有时限（由牌数和关卡的“每对时间预算”决定）。在倒计时结束前清空棋盘即可过关。
- **时间回补**：每次成功配对会回补时间。连击（间隔 6 秒内连续配对）越高，回补越多，但回补上限会随关卡难度收紧，后段关卡无法单靠连击刷时间。
- **错误连接扣时**：点击两张相同角色、但无法连通的牌，会扣除 **1 秒** 并打断连击。点击不同角色只会切换选中，不扣时。
- **连击与计分**：连击倍率最高 ×8（计分、结算显示统一使用此上限）。
- **星级**：通关时剩余时间占比越高，星级越高（≥40% 三星，≥15% 二星，其余一星）。
- **无路可走**：若棋盘上已没有可连的牌，游戏会自动洗牌。洗牌只重新分配角色类型，不会打乱你已经看到的牌位。
- **暂停**：按 `Esc` 或点击 ❚❚ 暂停；切换到其他标签页会自动暂停。

**操作小贴士**：悬停卡片可在底部查看角色名称（触屏设备上暂不显示名称，可通过收藏馆查看全部角色）。在设置中可以调整卡片大小、开关自适应、切换背景音乐，并单独控制**画面**：

- **电视滤镜**：扫描线 + 胶片颗粒，默认关闭；喜欢老电视质感可以打开，觉得条纹晃眼就保持关闭。
- **屏幕安全区**：默认开启，自动避开 iPhone 刘海、灵动岛与底部小白条（`viewport-fit=cover` + `env(safe-area-inset-*)`）。
- **降低动态效果**：关闭漂浮、闪烁等动画；系统开启「减弱动态效果」时也会自动生效。

## 道具与结转

每关开始时拥有提示、洗牌、咖啡三种道具（数量因关卡而异）。

| 道具 | 效果 |
| --- | --- |
| 提示 | 高亮一对**走完之后棋盘仍然可解**的牌。若找不到，则选择走完后剩余可连对数最多的一对。 |
| 洗牌 | 重新分配所有牌的角色类型（位置与红幕状态不变），新的棋盘保证可解。 |
| 咖啡 | 时间 +20 秒。 |

**道具结转**：通关后，剩余道具会结转到下一关（每种最多结转 2 件），下一关开局自动带入。失败时不会消耗结转库。

## 关卡与机制

**所有棋盘都保证可以清空。** 生成棋盘时，游戏会在排布牌位的同时构造一条完整的消除序列，再据此为每一对分配角色。因此你不会遇到“只能靠洗牌才能解开”的死局。

关卡说明中会标注机制标签：

| 机制 | 说明 |
| --- | --- |
| 重力 ↓ ↑ ← → | 消除后其余牌向某个方向坠落 |
| 左右 / 上下合拢 | 两侧（或上下）的牌向中线聚拢 |
| 红幕迷雾 | 被红幕遮住的牌，需要相邻格子空出来才会现身 |
| 立柱 | 不可通行、不可消除的障碍物 |
| 分身换位 | 每隔一段时间，两张不同角色的牌会互换位置（换位前会有闪烁预警） |
| 突然停电 | 周期性地熄灯，短暂隐藏所有牌的画面 |

**跨宇宙客串**：有些关卡的主题宇宙角色不足以铺满棋盘，于是会加入其他宇宙的角色。这些关卡在介绍面板和关卡选择页会标注“跨宇宙客串”，并列出实际出现的宇宙。

### 关卡一览

| 关 | 名称 | 尺寸 | 主要机制 |
| --- | --- | --- | --- |
| 1 | 双峰镇的清晨 | 6×4 | 热身 |
| 2 | 猫头鹰洞穴 | 8×5 | — |
| 3 | 红房间 | 8×6 | 重力 ↓ |
| 4 | 蓝丝绒 | 9×7 | 菱形 |
| 5 | 公路尽头 | 10×6 | 重力 ←（含客串） |
| 6 | 沉默俱乐部 | 10×7 | 回字形（含客串） |
| 7 | 天堂里一切都好 | 10×6 | 重力 ↑（含客串） |
| 8 | 松林迷雾 | 10×6 | 红幕 |
| 9 | 我心狂野 | 11×7 | 十字 + 左右合拢 |
| 10 | 象人 | 10×7 | 立柱 + 重力 ↓（含客串） |
| 11 | 沙丘 | 11×7 | 沙漏 + 上下合拢（含客串） |
| 12 | 停电 | 10×6 | 突然停电 |
| 13 | 分身 | 10×7 | 分身换位 |
| 14 | 内陆帝国 | 11×7 | 窗洞 + 重力 →（含客串） |
| 15 | 穆赫兰道 | 12×7 | 红幕 + 重力 ↓（含客串） |
| 16 | 黑暗之屋 | 12×7 | 双岛 + 左右合拢 + 分身换位 |
| 17 | 与火同行 | 12×8 | 立柱 + 重力 ← |
| 18 | 工业交响曲 | 12×8 | 边框 + 停电 + 重力 ↓（含客串） |
| 19 | 第八章 | 12×8 | 红幕 + 立柱 + 上下合拢（全角色池） |
| 20 | 红幕之后 | 13×8 | 阶梯 + 重力 ↑ + 分身 + 停电 |
| 21 | 朱迪 | 13×8 | 红幕 + 立柱 + 左右合拢 |
| 22 | 梦中之梦 | 14×8 | 窗洞 + 分身 + 停电 + 重力 ↓ |
| 23 | 无尽的循环 | 14×8 | 菱形 + 红幕 + 立柱 + 分身 + 重力 ← |
| 24 | 现在是什么年份？ | 14×8 | 所有机制同时生效 |
| 25 | 蓝色的回声 | 11×7 | 菱形 + 红幕 + 上下合拢 |
| 26 | 午夜之后 | 13×8 | 窗洞 + 立柱 + 停电 + 重力 ← |
| 27 | 最后一杯好咖啡 | 14×8 | 边框 + 红幕 + 分身 + 停电 + 重力 ↑ |
| 28 | 兔子 | 12×7 | 阶梯 + 红幕 + 换位 + 重力 → |
| 29 | 字母表 | 13×8 | 双岛 + 立柱 + 重力 ↓（含客串） |
| 30 | 祖母 | 14×8 | 菱形 + 红幕 + 立柱 + 停电 + 换位 + 重力 ↑（终章，咖啡更充足） |

> 第 25–27 关为后期追加，第 28–30 关为后日谈，第 31–40 关为第三辑（沿穆赫兰道 / 蓝丝绒 / 沙丘 / 橡皮头 / 象人 / 内陆帝国等作品线延展）。所有追加关卡都不改变已有的编号，老存档的进度不受影响。

---

## 本地运行（网页端）

需要 Node.js 22 或更新版本。

```bash
npm ci
npm run dev        # 开发服务器，默认 http://localhost:5173
```

生产构建与预览：

```bash
npm run build      # 输出到 dist/（单个 index.html + sw.js + 图标）
npm run preview    # 在 http://localhost:4173 预览生产构建（会启用离线缓存）
```

其他脚本：

| 命令 | 说明 |
| --- | --- |
| `npm test` | 运行单元测试（求解器、构造解、洗牌、提示、道具结转、关卡等） |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm run icon` | 重新生成应用图标 `public/icon-512.png`（由 `scripts/make-icon.mjs` 绘制） |

### Windows 一键脚本

`scripts/windows/` 里提供了双击即可运行的 `.bat` 脚本，适合日常开发/测试：

| 脚本 | 用途 |
| --- | --- |
| `start-web-dev.bat` | 启动网页开发服务器 |
| `start-desktop-dev.bat` | 启动桌面端开发版（Tauri） |
| `build-desktop-release.bat` | 构建桌面端安装包 |
| `android-emulator-test.bat` | **一键在安卓模拟器上构建 / 安装 / 启动**（ADB） |
| `android-web-preview.bat` | 在安卓设备浏览器里快速预览本地开发版（免 Android 构建链） |
| `android-build-install-apk.bat` | 构建调试 APK 并安装到已连接设备 |
| `android-logcat.bat` | 查看安卓日志 |
| `check-env.bat` | 检查本机环境 |

详细说明见 [`scripts/windows/README.md`](./scripts/windows/README.md)。

## 离线使用

- **网页端**：生产版本会注册 Service Worker（`public/sw.js`）。第一次联网打开后，游戏资源会被缓存到浏览器中，之后即使断网也能正常游玩。在 Chrome / Edge 中可以通过地址栏的“安装”按钮，把它当作独立应用使用。
- 游戏本身不依赖任何外部资源：字体、图片、音乐全部在包内，音乐由 Web Audio 实时合成。
- 存档（进度、星级、收藏、设置、棋盘、道具结转）保存在浏览器的 `localStorage` 中，**不会上传**到任何服务器。在设置中可以“清除存档”。

## 桌面端（Tauri）

桌面端把同一份前端打包进原生窗口，完全离线运行。

### 前置条件

- **Rust**（stable）：<https://rustup.rs>
- **系统依赖**（见 [Tauri 官方文档](https://v2.tauri.app/start/prerequisites/)）：
  - Windows：Microsoft C++ Build Tools，以及 WebView2（Windows 10/11 通常已内置）。
  - macOS：Xcode Command Line Tools。
  - Linux（Debian/Ubuntu）：`sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`

### 开发与构建

```bash
npm ci
npm run desktop:dev      # 启动桌面窗口（热更新）
npm run desktop:build    # 生成发行版安装包
```

安装包位于 `src-tauri/target/release/bundle/`（Windows 为 `.msi` / `.exe`，macOS 为 `.dmg` / `.app`，Linux 为 `.deb` / `.AppImage`）。

### 持续集成打包

仓库提供了 `.github/workflows/desktop.yml`。推送 `v*` 标签（例如 `v1.0.0`）或在 Actions 页面手动运行时，会在三个平台上构建安装包，并创建一个**草稿 Release**，附上各平台的安装包。

### 目录说明

```
src-tauri/
├── Cargo.toml              Rust 依赖（tauri 2）
├── tauri.conf.json         窗口、打包、图标配置（frontendDist 指向 ../dist）
├── capabilities/default.json   权限（仅核心 API，无网络与文件插件）
├── src/lib.rs              共享入口（桌面端与移动端，移动端以 mobile_entry_point 启动）
├── src/main.rs             桌面端可执行文件入口，调用 lib.rs
└── icons/                  由 `npx tauri icon` 从 app-icon.png 生成
```

> 注意：如果只想在网页上玩，不需要安装 Rust，直接使用 `npm run dev` 或 `npm run build` 即可。

---

## 移动端（Android / iOS）

移动端与桌面端共用 `src-tauri/` 工程与同一份前端。本项目**不上架应用商店**，只提供侧载安装的方式，供自己在手机上游玩。

### 手机端的适配

- **安全区**：使用 `viewport-fit=cover`，界面用 `env(safe-area-inset-*)` 避开刘海、灵动岛与 Home 指示条。
- **视口高度**：使用 `dvh`，Safari 地址栏收起或展开时布局不跳动。
- **棋盘尺寸**：竖屏手机上自适应卡片的下限为 18px，14 列的关卡也能完整放进屏幕（旧版本会超出屏幕边缘）。卡片仍然较小，请尽量放大手指点击。
- **触屏角色名**：触屏没有悬停，按下一张牌会短暂显示它的角色名（约 1.8 秒）。鼠标悬停的行为不变。
- **悬停效果**：卡片放大等悬停效果只在支持悬停的设备上启用，避免点击后残留。
- **触控目标**：在触控设备上，按钮的最小点击区域为 44 × 44 CSS 像素。
- **离线**：移动端内置前端资源，不注册 Service Worker，也不需要网络。存档保存在 WebView 的本地存储中。

### Android：调试版 APK

调试版 APK 使用 Android 调试证书签名，可以直接侧载到手机上（需要在手机设置中允许“安装未知来源应用”）。

前置条件：

- Rust（stable），并添加 Android 目标：`rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android`
- JDK 17（Android Studio 自带的 JBR 即可），以及 Android SDK（Platform、Build-Tools、Command-line Tools）和 NDK（Side by side）
- 环境变量 `ANDROID_HOME`、`NDK_HOME`（指向 NDK 目录）

```bash
npm ci
npx tauri android init                    # 首次生成 src-tauri/gen/android
npx tauri android build --debug --apk     # 生成调试版 APK
```

APK 位于 `src-tauri/gen/android/app/build/outputs/apk/` 下的 `debug` 目录中。

也可以直接在 GitHub 的 Actions 页面运行 **移动端构建**（`mobile.yml`），在 `red-room-link-debug-apk` 中下载 APK。

### iOS：个人 Apple ID 侧载（7 天有效）

没有 Apple Developer 付费账号时，可以使用**免费的个人 Apple ID**，通过 Xcode 把应用安装到**自己的** iPhone 上。注意：

- 通过免费账号签名的应用**7 天后失效**，到期后需要在 Mac 上重新用 Xcode 安装一次。是否能保留到期前的本地存档，取决于 iOS 的行为，未经验证；建议不要依赖它。
- 免费账号同一台设备上同时侧载的应用数量有限。
- 本项目不做 App Store 或 TestFlight 分发。

前置条件（必须在 **macOS** 上完成，并安装 Xcode）：

- Rust（stable），并添加 iOS 目标：`rustup target add aarch64-apple-ios aarch64-apple-ios-sim`
- CocoaPods：`brew install cocoapods`
- 在 Xcode 的 Settings → Accounts 中登录你的 Apple ID

```bash
npm ci
npx tauri ios init        # 首次生成 src-tauri/gen/apple
npx tauri ios build --open   # 打开 Xcode 工程
```

在 Xcode 中：

1. 选中 App 目标 → **Signing & Capabilities**，勾选 *Automatically manage signing*，Team 选择你的 **Personal Team**。
2. 如果提示 Bundle Identifier 已被占用，把它改成你自己的唯一值（例如 `io.github.你的名字.redroomlink`）。
3. iPhone 上开启**开发者模式**（设置 → 隐私与安全性 → 开发者模式），用数据线连接 Mac 并信任这台电脑。
4. 在顶部选择你的 iPhone 作为运行目标，点击 **Run**。

> 说明：CI 中的 iOS 任务只做**模拟器编译检查**（不签名），因为真机签名需要你本人的 Apple ID，不应放入仓库或 CI。真机上的表现（例如 iOS 的音频播放）无法在开发环境中自动验证，需要你亲自试玩。

---

## 调试脚本（一键）

`scripts/` 下提供了一组一键调试脚本，完整说明见 [scripts/README.md](scripts/README.md)。常用命令：

```bash
npm run doctor       # 环境体检（缺什么、怎么装）
npm run setup        # 安装依赖、添加 Rust 目标、生成移动端工程
npm run dev:web      # 网页端热更新调试
npm run dev:web:prod # 生产构建预览（验证离线）
npm run check        # 提交前的一键检查（与 CI 相同）
npm run build:apk    # 构建 Android 调试版 APK → release/android/
npm run dev:ios      # iOS 调试（仅 macOS）
```

## 测试

```bash
npm test
```

测试覆盖：

- **构造解**：全部 40 关的每一盘棋都能生成，并且生成时采用的消除序列可以逐步回放（每一步两张牌同类型、可连通、未被遮挡，最终清空）。
- **求解器**：随机抽样的棋盘不会被判定为无解。
- **洗牌**：不改变每种角色的数量、牌的位置与红幕状态，且仍有合法走法。
- **提示**：给出的配对合法且可连通。
- **规则数值**：时间回补的上限、道具结转的数量限制。
- **客串**：客串数量与棋盘上实际出现的角色一致。

## 项目结构

```
src/
├── game.ts          核心规则：寻路、重力、红幕、构造解生成、可解性求解、洗牌、提示
├── levels.ts        40 个关卡的配置
├── Game.tsx         对局界面、计时、机制（分身换位、停电）、结算
├── Screens.tsx      标题、关卡选择、收藏馆
├── storage.ts       存档（localStorage）
├── audio.ts         Web Audio 实时合成的配乐与音效
├── art/             角色肖像（SVG）
├── data/characters.ts  70 位角色数据
└── __tests__/       单元测试
public/
├── sw.js            离线缓存（Service Worker）
├── manifest.webmanifest
└── icon-*.png, icon.svg
src-tauri/           桌面端与移动端（Tauri 2）
scripts/make-icon.mjs  图标生成脚本
```

## 技术栈

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Tauri 2 · Vitest
