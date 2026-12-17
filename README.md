# 3DS ROM Toolbox

English | [简体中文](README.zh-CN.md)

A desktop utility for decrypting and converting Nintendo 3DS ROM files (`.cia`, `.cci`, `.3ds`) on Windows, macOS (Apple Silicon / Intel), and Linux. Output files are ready for use with Azahar and Citra.

## Features

- Convert between CIA and CCI formats
- Decrypt CIA files while keeping the `.cia` format (for updates, translation patches, DLCs, and base games)
- Decrypt base game CIA files and convert them to `.cci`
- Decrypt `.cci` / `.3ds` cartridge dumps to `.cci`
- Inspect Title ID, version, title type (Game, Patch/Update, DLC, Demo, System, TWL), and encryption status
- Single-file and folder batch processing with drag-and-drop support
- Custom output directory; original files are never modified or renamed
- Real-time log output and progress indicator
- Built-in UI language switcher (English, Simplified Chinese, Traditional Chinese, Japanese, German, French, Spanish, Portuguese, Russian)

## Processing Modes

- **Smart Auto**: Converts base game `.cia` files to decrypted `.cci`, decrypts update/patch/DLC `.cia` files while keeping `.cia`, and decrypts `.cci` / `.3ds` to `.cci`.
- **Decrypt CIA (Keep CIA)**: Decrypts without changing format, preserving the original `TitleVersion` and `ContentId`. Intended for installing updates, translation patches, and DLCs in emulators.
- **CIA to Decrypted CCI**: For base games only. Updates and DLCs in the queue are automatically skipped.
- **CIA to CCI / CCI to CIA**: Automatically decrypts first if the source file is encrypted.
- **Decrypt CCI / 3DS**: Decrypts `.cci` or `.3ds` images and writes a decrypted `.cci`.

## Download & Run (Portable)

Download the `.zip` archive for your platform from Releases or Actions artifacts:

- **Windows**: Extract `3ds-rom-toolbox-windows-x64.zip` and run `3DS ROM Toolbox.exe` (keep the `bin` folder in the same directory).
- **macOS (Apple Silicon)**: Extract `3ds-rom-toolbox-macos-arm64.zip` and move `3DS ROM Toolbox.app` to Applications. Because the app is not notarized with an Apple Developer account, if macOS blocks the first launch, click **Open Anyway** in **System Settings → Privacy & Security**, or run once in Terminal:
  ```bash
  xattr -cr "/Applications/3DS ROM Toolbox.app"
  ```
- **Linux**: Extract `3ds-rom-toolbox-linux-x64.zip`, mark the `.AppImage` executable, and run it directly:
  ```bash
  chmod +x 3DS-ROM-Toolbox-x86_64.AppImage
  ./3DS-ROM-Toolbox-x86_64.AppImage
  ```

## Usage

1. Launch the app and click **Add Files…** or **Add Folder…**, or drag `.cia` / `.cci` / `.3ds` files directly into the window.
2. Check each file's detected type and encryption status in the table.
3. Choose a processing mode from the dropdown (use **Smart Auto** when mixing base games and patches).
4. Optionally pick an output directory; leave blank to write next to each source file.
5. Click **Start** and monitor progress in the log panel.

## Helper Binaries

The app invokes the following command-line tools (bundled inside release archives):

- `ctrtool` (from Project_CTR)
- `makerom` (from Project_CTR)
- `ctrdecrypt` or `decrypt`
- `seeddb.bin` (optional, only required for certain 9.6+ seed-encrypted titles)

The app looks for tools under `bin/<platform>/`:

- Windows: `windows-x64`
- macOS: `macos-arm64` / `macos-x64`
- Linux: `linux-x64` / `linux-arm64`

## File Layout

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

## Building from Source

### Requirements

- Node.js 20 or higher
- Rust toolchain (`rustc` / `cargo`)
- Windows: Visual Studio Build Tools (Desktop development with C++)
- macOS: Xcode Command Line Tools (`xcode-select --install`)
- Linux (Ubuntu / Debian): `libwebkit2gtk-4.1-dev`, `libappindicator3-dev`, `librsvg2-dev`, `patchelf`, `build-essential`

### Preview UI Only (No Rust Required)

```bash
npm install
npm run dev
```

### macOS / Linux Build

```bash
npm install
./scripts/prepare-tools.sh
npm run tauri:build
```

### Windows Build

Place `ctrtool.exe`, `makerom.exe`, and `ctrdecrypt.exe` (or `decrypt.exe`) in `src-tauri/resources/bin/windows-x64/`, or copy them with the helper script:

```powershell
npm install
.\scripts\prepare-tools.ps1 -SourceBinDir "path\to\bin"
npm run tauri:build
```

### GitHub Actions Build & Release

The repository includes `.github/workflows/build.yml`. From the **Actions** tab, click **Run workflow** to:

- Enter a version tag (e.g. `v1.0.0`) to create a release, or leave blank for a test build
- Select any combination of Windows, macOS (ARM64), and Linux targets
- Save as a draft release for review or publish immediately

Pushing a `v*` tag (such as `git tag v1.0.0 && git push origin v1.0.0`) also triggers a full release build.

## Troubleshooting

### Status bar reports missing tools
Verify that `ctrtool`, `makerom`, and `ctrdecrypt` (with `.exe` on Windows) exist under `bin/<platform>/`. On macOS and Linux, run `./scripts/prepare-tools.sh` to compile them from source.

### Updates or DLCs cannot be converted to CCI
3DS updates (`0004000e`) and DLCs (`0004008c`) must be installed as `.cia` files in emulators and cannot be converted to `.cci`. Use **Decrypt CIA (Keep CIA)** or **Smart Auto** instead.

### Large ROMs take a while
Decrypting and repacking titles over 1 GB can take a few minutes. The UI remains responsive and logs progress in real time.

## Credits

- 3DSGuy / profi200 / jakcron - [Project_CTR](https://github.com/3DSGuy/Project_CTR) (`ctrtool`, `makerom`)
- shijimasoft - [ctrdecrypt](https://github.com/shijimasoft/ctrdecrypt)
- 54634564 - `decrypt.exe`
- matif / @xxmichibxx - Batch CIA 3DS Decryptor Redux
- @rohithvishaal - [3ds-converters](https://github.com/rohithvishaal/3ds-converters)
