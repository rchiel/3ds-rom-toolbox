# 3DS ROM 工具箱（3DS ROM Toolbox）

一款基于 **Tauri v2 + Rust + 原生 TypeScript** 构建的跨平台 3DS ROM 转换与解密桌面工具，面向 **Windows / macOS（Apple Silicon ARM64 & Intel）/ Linux**，专为 **Azahar / Citra** 模拟器用户设计。

## 核心特性

- **真正独立桌面应用**：无黑框命令行、无需用户安装 Python，支持系统暗色/亮色主题自适应。
- **原生拖拽与批量队列**：支持直接拖入 `.cia`、`.cci`、`.3ds` 文件或整个文件夹（自动忽略 macOS `._` 残留文件）。
- **自动识别 ROM 元数据**：自动解析并展示 Title ID、真实版本号（如 `v4.8.0 (4224)`）、标题类型（游戏本体 / 更新与汉化补丁 / DLC / 试玩版 / 系统 / TWL）以及加密状态。
- **自动智能处理（推荐模式）**：
  - 游戏本体 `.cia` → 自动解密并转为 `.cci`
  - 汉化补丁 / 更新补丁 / DLC `.cia` → 自动解密并**保留 `.cia` 格式**（精确保留 `TitleVersion` 与 `ContentId`），可直接安装到 Azahar / Citra
  - `.3ds` / `.cci` → 自动解密并输出 `.cci`
- **不破坏原文件**：所有解密与打包均在独立临时目录完成，绝不重命名或覆盖原始文件（完美支持中文与括号文件名）。

## 目录结构

```text
3ds-rom-toolbox/
├── .github/workflows/build.yml      # GitHub Actions 三平台自动构建（Win / macOS ARM / Linux）
├── scripts/
│   ├── prepare-tools.sh             # macOS / Linux 一键从源码编译 ctrtool / makerom / ctrdecrypt
│   └── prepare-tools.ps1            # Windows 工具目录整理脚本
├── index.html                       # 原生 HTML 入口
├── src/                             # 纯原生 TypeScript + CSS 前端（无框架依赖）
└── src-tauri/
    ├── src/                         # Rust 跨平台解密/转换后端
    ├── icons/                       # 三平台应用图标
    └── resources/bin/               # 各平台底层工具与 seeddb.bin
```

## 快速构建指南

### 1. 仅预览前端界面（无需 Rust）

```bash
npm install
npm run dev
```

### 2. macOS（Apple Silicon M1/M2/M3/M4）本地构建 `.dmg` / `.app`

前置环境：Xcode Command Line Tools（`xcode-select --install`）、Node.js 20+、Rust（`https://rustup.rs`）。

```bash
npm install
./scripts/prepare-tools.sh
npm run tauri:build
```

产物位于 `src-tauri/target/release/bundle/dmg/`。

### 3. Windows 10/11 本地构建 `.exe` / `.msi`

前置环境：Node.js 20+、Rust（`https://rustup.rs`）、Visual Studio Build Tools（勾选「使用 C++ 的桌面开发」）。

```powershell
npm install
# 如需同步已有工具目录：
# .\scripts\prepare-tools.ps1 -SourceBinDir "D:\3ds-converters-master\bin"
npm run tauri:build
```

产物位于 `src-tauri/target/release/bundle/nsis/` 与 `msi/`。

### 4. Linux（Ubuntu / Debian）本地构建 `.AppImage` / `.deb`

```bash
sudo apt-get update && sudo apt-get install -y libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf build-essential
npm install
./scripts/prepare-tools.sh
npm run tauri:build
```

### 5. GitHub Actions 三端一键云构建（推荐）

将本仓库推送到你的 GitHub 仓库后：
- 在 GitHub 仓库 **Actions → Build Cross-Platform Releases → Run workflow** 手动触发，或推送 `v1.0.0` 这类版本 Tag；
- 云端会自动同时编译并打包 **Windows x64**、**macOS Apple Silicon (ARM64)**、**Linux x64** 三个平台的安装包。

## 致谢与许可

本项目为全新独立实现的跨平台桌面工具，向以下开源项目与社区作者致谢：

- **3DSGuy / profi200 / jakcron** — [Project_CTR](https://github.com/3DSGuy/Project_CTR)（`ctrtool`、`makerom`）
- **shijimasoft** — [ctrdecrypt](https://github.com/shijimasoft/ctrdecrypt)（Rust 跨平台 3DS 解密器）
- **54634564 / matif / @xxmichibxx / @rohithvishaal** — 原始 Windows 3DS 解密与转换工作流灵感（Batch CIA 3DS Decryptor Redux & 3ds-converters）
