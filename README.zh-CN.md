# 3DS ROM Toolbox

[English](README.md) | 简体中文

用于 3DS ROM（`.cia`、`.cci`、`.3ds`）解密与格式转换的桌面工具，支持 Windows、macOS（Apple Silicon / Intel）和 Linux，生成的解密文件可直接用于 Azahar 和 Citra 模拟器。

## 功能

- CIA 与 CCI 格式互转
- CIA 解密并保留 `.cia` 格式（适用于更新补丁、汉化补丁、DLC 和游戏本体）
- 游戏本体 CIA 解密并转为 `.cci`
- `.cci` / `.3ds` 解密为 `.cci`
- 自动识别文件类型（游戏本体、更新补丁、DLC、试玩版、系统标题、TWL）、Title ID、版本号和加密状态
- 支持单个文件和文件夹批量处理，支持直接拖入窗口
- 自定义输出目录，不修改或重命名源文件
- 实时日志与进度显示
- 内置界面语言切换（英文、简体中文、繁体中文、日文、德语、法语、西班牙语、葡萄牙语、俄语）

## 处理模式说明

- **自动智能处理**：游戏本体 `.cia` 转为解密后的 `.cci`；更新补丁与 DLC 保持 `.cia` 格式并解密；`.cci` / `.3ds` 解密为 `.cci`。
- **CIA 解密（保留 CIA）**：只解密不转格式，保留原版版本号（`TitleVersion`）与 `ContentId`，适用于在模拟器中安装更新补丁、汉化补丁和 DLC。
- **CIA 转解密后的 CCI**：仅处理游戏本体；队列中如有补丁或 DLC 会自动跳过。
- **CIA 转 CCI / CCI 转 CIA**：若源文件处于加密状态，会先解密再转换。
- **CCI / 3DS 解密**：解密卡带镜像并输出 `.cci`。

## 使用方式

### 下载运行（免安装）

在 Releases 或 Actions 产物中下载对应平台的 `.zip` 压缩包：

- **Windows**：解压 `3ds-rom-toolbox-windows-x64.zip`，直接双击 `3DS ROM Toolbox.exe` 运行（需保留同目录下的 `bin` 文件夹）。
- **macOS（Apple Silicon）**：解压 `3ds-rom-toolbox-macos-arm64.zip`，将 `3DS ROM Toolbox.app` 拖入「应用程序」打开。因未经过苹果开发者公证，首次打开如提示“无法验证开发者”，在「系统设置 → 隐私与安全性」底部点击「仍要打开」，或在终端执行一次：
  ```bash
  xattr -cr "/Applications/3DS ROM Toolbox.app"
  ```
- **Linux**：解压 `3ds-rom-toolbox-linux-x64.zip`，赋予执行权限后直接运行 `.AppImage`：
  ```bash
  chmod +x 3DS-ROM-Toolbox-x86_64.AppImage
  ./3DS-ROM-Toolbox-x86_64.AppImage
  ```

### 操作步骤

1. 启动程序后，点击「添加文件…」或「添加文件夹…」，也可以直接把 `.cia` / `.cci` / `.3ds` 拖入窗口。
2. 在文件列表中确认各文件的类型与加密状态。
3. 在「处理模式」下拉框中选择需要的操作（混合放了本体和补丁时，直接用默认的「自动智能处理」即可）。
4. 如需统一存放结果，点击「浏览…」指定输出目录；留空则输出到各源文件所在目录。
5. 点击「开始处理」，等待进度条与日志提示完成。

## 依赖工具

程序运行时会调用以下底层命令行工具（打包后的压缩包已内置）：

- `ctrtool`（来自 Project_CTR）
- `makerom`（来自 Project_CTR）
- `ctrdecrypt` 或 `decrypt`
- `seeddb.bin`（可选，仅部分需要 Seed 的 9.6+ 游戏解密时需要）

程序按当前系统从 `bin/<platform>/` 目录查找工具，目录命名如下：

- Windows：`windows-x64`
- macOS：`macos-arm64` / `macos-x64`
- Linux：`linux-x64` / `linux-arm64`

## 目录结构

```text
3ds-rom-toolbox/
├── .github/workflows/build.yml
├── index.html
├── package.json
├── README.md
├── README.zh-CN.md
├── scripts/
│   ├── prepare-tools.sh
│   └── prepare-tools.ps1
├── src/
│   ├── main.ts
│   ├── styles.css
│   ├── tauri-api.ts
│   └── types.ts
└── src-tauri/
    ├── Cargo.toml
    ├── tauri.conf.json
    ├── icons/
    ├── resources/bin/
    └── src/
        ├── converter.rs
        ├── lib.rs
        ├── main.rs
        ├── models.rs
        └── tools.rs
```

## 从源码构建

### 环境要求

- Node.js 20 或更高版本
- Rust 工具链（`rustc` / `cargo`）
- Windows：Visual Studio Build Tools（勾选「使用 C++ 的桌面开发」）
- macOS：Xcode Command Line Tools（`xcode-select --install`）
- Linux（Ubuntu / Debian）：`libwebkit2gtk-4.1-dev`、`libappindicator3-dev`、`librsvg2-dev`、`patchelf`、`build-essential`

### 仅预览界面（不需要 Rust）

```bash
npm install
npm run dev
```

### macOS / Linux 构建

```bash
npm install
./scripts/prepare-tools.sh
npm run tauri:build
```

### Windows 构建

将 `ctrtool.exe`、`makerom.exe`、`ctrdecrypt.exe`（或 `decrypt.exe`）放入 `src-tauri/resources/bin/windows-x64/`，或使用脚本复制：

```powershell
npm install
.\scripts\prepare-tools.ps1 -SourceBinDir "D:\3ds-converters-master\bin"
npm run tauri:build
```

### GitHub Actions 构建与发布

仓库包含 `.github/workflows/build.yml`，支持在 GitHub Actions 页面手动运行工作流：

- 填写版本号（例如 `v1.0.0`）即可自动创建对应标签与 Release，留空则只测试构建；
- 可按需自由勾选构建 Windows、macOS（ARM64）、Linux 中的任意组合；
- 可选择先保存为草稿 Release 审核后再发布，或直接公开正式发布。

也可以通过本地推送 `v*` 标签（如 `git tag v1.0.0 && git push origin v1.0.0`）自动触发全平台构建。

## 常见问题

### 状态栏提示缺少工具
检查 `bin/<platform>/` 下是否包含 `ctrtool`、`makerom` 和 `ctrdecrypt`（Windows 为 `.exe`）。macOS 与 Linux 可运行 `./scripts/prepare-tools.sh` 编译生成。

### 更新补丁或 DLC 无法转为 CCI
3DS 的更新补丁（`0004000e`）和 DLC（`0004008c`）只能以 `.cia` 形式安装到模拟器，不能转为 `.cci`。处理这类文件请使用「CIA 解密（保留 CIA）」或「自动智能处理」。

### 转换大文件耗时较长
体积在 1GB 以上的游戏解密与重新打包通常需要数分钟，处理期间界面保持响应，可在底部日志查看进度。

## 致谢

- 3DSGuy / profi200 / jakcron - [Project_CTR](https://github.com/3DSGuy/Project_CTR)（`ctrtool`、`makerom`）
- shijimasoft - [ctrdecrypt](https://github.com/shijimasoft/ctrdecrypt)
- 54634564 - `decrypt.exe`
- matif / @xxmichibxx - Batch CIA 3DS Decryptor Redux
- @rohithvishaal - [3ds-converters](https://github.com/rohithvishaal/3ds-converters)
