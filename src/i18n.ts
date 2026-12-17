import type { JobMode, LogEventPayload, RomKind } from "./types";

export type LocaleCode =
  | "en"
  | "zh-CN"
  | "zh-TW"
  | "ja"
  | "de"
  | "fr"
  | "es"
  | "pt"
  | "ru";

export interface LocaleOption {
  code: LocaleCode;
  nativeName: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: "en", nativeName: "English" },
  { code: "zh-CN", nativeName: "简体中文" },
  { code: "zh-TW", nativeName: "繁體中文" },
  { code: "ja", nativeName: "日本語" },
  { code: "de", nativeName: "Deutsch" },
  { code: "fr", nativeName: "Français" },
  { code: "es", nativeName: "Español" },
  { code: "pt", nativeName: "Português" },
  { code: "ru", nativeName: "Русский" },
];

export interface Messages {
  docTitle: string;
  appTitle: string;
  checkTools: string;
  previewNotice: string;
  queueGroupTitle: string;
  addFiles: string;
  addFolder: string;
  clearList: string;
  queueEmpty: string;
  queueCountZero: string;
  queueSummary: (total: number, encrypted: number) => string;
  colName: string;
  colKind: string;
  colIdVer: string;
  colState: string;
  colSize: string;
  colAction: string;
  remove: string;
  stateEncrypted: string;
  stateDecrypted: string;
  stateInvalid: string;
  parseErrorFallback: string;
  optionsGroupTitle: string;
  modeLabel: string;
  outputDirLabel: string;
  outputDirPlaceholder: string;
  browse: string;
  sameDir: string;
  startBtn: string;
  openOutputBtn: string;
  logGroupTitle: string;
  logHint: string;
  clearLog: string;
  statusReady: string;
  statusScanning: string;
  statusAdded: (count: number) => string;
  statusNoNewFiles: string;
  statusParseFailed: string;
  statusPreparing: (total: number) => string;
  statusProgress: (stage: string, cur: number, total: number, fileName: string) => string;
  statusFinished: (ok: number, skip: number, fail: number) => string;
  statusRunError: string;
  toolsChecking: string;
  toolsReady: (platform: string) => string;
  toolsMissing: (missing: string) => string;
  toolsFoundFallback: string;
  seeddbMissing: string;
  dialogPickFilesTitle: string;
  dialogFilterRom: string;
  dialogPickFolderTitle: string;
  dialogPickOutputTitle: string;
  logLevel: Record<LogEventPayload["level"], string>;
  logStartupReady: string;
  logScanningPaths: (count: number) => string;
  logAddedToQueue: (count: number) => string;
  logNoNewRoms: string;
  logParseFailed: (err: string) => string;
  logToolsMissing: (hint: string) => string;
  logToolsCheckFailed: (err: string) => string;
  logBatchStart: (total: number, modeText: string) => string;
  logBatchDone: (ok: number, skip: number, fail: number) => string;
  logBatchError: (err: string) => string;
  stageProcessing: string;
  stageDone: string;
  modes: Record<JobMode, { label: string; hint: string }>;
  kinds: Record<RomKind, string>;
  backend: {
    itemStart: (idx: string, total: string, name: string) => string;
    decryptingCia: (kindLabel: string) => string;
    repackingCia: (verStr: string, verInt: string) => string;
    decryptingTwl: string;
    decryptingNcsd: string;
    packingCci: string;
    convertingCiaToCci: string;
    convertingCciToCia: string;
    onlyCiaSkipped: string;
    onlyCciSkipped: string;
    ciaAlreadyDecrypted: string;
    cciAlreadyDecrypted: string;
    unsupportedCciKind: (kindLabel: string, titleId: string) => string;
    outputDecryptedCia: (path: string) => string;
    outputCci: (path: string) => string;
    outputDecryptedCci: (path: string) => string;
    outputCia: (path: string) => string;
  };
}

export const TRANSLATIONS: Record<LocaleCode, Messages> = {
  en: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "ROM Converter & Decryptor",
    checkTools: "Check Tools",
    previewNotice: "Preview mode: running outside Tauri desktop container with sample items.",
    queueGroupTitle: "File Queue (drop .cia / .cci / .3ds files or folders here)",
    addFiles: "Add Files…",
    addFolder: "Add Folder…",
    clearList: "Clear List",
    queueEmpty: "No files added. Click a button above or drag ROM files into this window.",
    queueCountZero: "0 files",
    queueSummary: (t, e) => `${t} files (${e} encrypted)`,
    colName: "File Name",
    colKind: "Type",
    colIdVer: "Title ID / Version",
    colState: "Status",
    colSize: "Size",
    colAction: "Action",
    remove: "Remove",
    stateEncrypted: "Encrypted",
    stateDecrypted: "Decrypted",
    stateInvalid: "Invalid",
    parseErrorFallback: "Failed to parse file",
    optionsGroupTitle: "Conversion & Output",
    modeLabel: "Mode:",
    outputDirLabel: "Output Dir:",
    outputDirPlaceholder: "Leave blank to save next to each source file (originals stay untouched)",
    browse: "Browse…",
    sameDir: "Source Dir",
    startBtn: "Start",
    openOutputBtn: "Open Output",
    logGroupTitle: "Log",
    logHint: "All decryption runs in temporary folders; source files are never modified or renamed.",
    clearLog: "Clear Log",
    statusReady: "Ready",
    statusScanning: "Scanning files…",
    statusAdded: (n) => `Added ${n} file(s), ready`,
    statusNoNewFiles: "No new files found",
    statusParseFailed: "Inspection failed",
    statusPreparing: (t) => `Preparing ${t} file(s)…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t}): ${f}`,
    statusFinished: (ok, sk, fl) => `Done: ${ok} succeeded, ${sk} skipped, ${fl} failed`,
    statusRunError: "Execution error",
    toolsChecking: "Tools: checking…",
    toolsReady: (p) => `Tools ready (${p})`,
    toolsMissing: (m) => `Missing tools: ${m}`,
    toolsFoundFallback: "Found",
    seeddbMissing: "Not found (optional)",
    dialogPickFilesTitle: "Select 3DS ROM / Patch Files",
    dialogFilterRom: "3DS ROM Files",
    dialogPickFolderTitle: "Select Folder Containing 3DS ROMs",
    dialogPickOutputTitle: "Select Output Directory",
    logLevel: { info: "INFO", warn: "WARN", error: "ERROR", success: "DONE" },
    logStartupReady: "Ready. Drop .cia / .cci / .3ds files or folders to begin.",
    logScanningPaths: (n) => `Scanning and inspecting ${n} path(s)…`,
    logAddedToQueue: (n) => `Added ${n} ROM file(s) to queue.`,
    logNoNewRoms: "No new .cia / .cci / .3ds files found.",
    logParseFailed: (e) => `Failed to inspect files: ${e}`,
    logToolsMissing: (h) => `Missing helper tools. ${h}`,
    logToolsCheckFailed: (e) => `Failed to check tools: ${e}`,
    logBatchStart: (t, m) => `Starting batch (${t} item(s), mode: ${m})`,
    logBatchDone: (ok, sk, fl) => `Finished — ${ok} succeeded / ${sk} skipped / ${fl} failed`,
    logBatchError: (e) => `Batch execution error: ${e}`,
    stageProcessing: "Processing",
    stageDone: "Completed",
    modes: {
      smart_auto: {
        label: "Smart Auto (Game CIA → Decrypted CCI; Patch/DLC → Keep Decrypted CIA)",
        hint: "Auto-routes each file: base game CIA → decrypted CCI; update/patch/DLC → decrypted CIA; .3ds/.cci → decrypted CCI.",
      },
      cia_decrypt: {
        label: "Decrypt CIA (Keep CIA — for Updates / Patches / DLC / Games)",
        hint: "Decrypts while keeping .cia format and exact TitleVersion/ContentId. Ideal for installing updates, translations, and DLC in Azahar/Citra.",
      },
      cia_to_decrypted_cci: {
        label: "CIA to Decrypted CCI (Base Games Only)",
        hint: "For base game CIAs only. Updates and DLCs in the queue are safely skipped.",
      },
      cia_to_cci: {
        label: "CIA to CCI (Auto-decrypt if encrypted)",
        hint: "Converts CIA to CCI, automatically decrypting first when needed.",
      },
      cci_to_cia: {
        label: "CCI to CIA (Auto-decrypt if encrypted)",
        hint: "Converts CCI/3DS to CIA, automatically decrypting first when needed.",
      },
      cci_decrypt: {
        label: "Decrypt CCI / 3DS (Output Decrypted CCI)",
        hint: "Decrypts encrypted .cci or .3ds cartridge dumps into decrypted .cci files.",
      },
    },
    kinds: {
      game: "Base Game",
      patch: "Update / Patch",
      dlc: "DLC",
      demo: "Demo",
      system: "System",
      twl: "TWL / DSi",
      unknown: "3DS ROM",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) Processing: ${n}`,
      decryptingCia: (k) => `Decrypting NCCH partitions for ${k} (source untouched)…`,
      repackingCia: (vs, vi) => `Repacking decrypted CIA (keeping v${vs} / ${vi})…`,
      decryptingTwl: "Extracting TWL/DSi content and repacking decrypted CIA…",
      decryptingNcsd: "Decrypting 3DS/CCI partitions (source untouched)…",
      packingCci: "Packing decrypted CCI…",
      convertingCiaToCci: "Converting decrypted base CIA to CCI…",
      convertingCciToCia: "Converting decrypted CCI to CIA…",
      onlyCiaSkipped: "This mode applies to .cia files only, skipped.",
      onlyCciSkipped: "This mode applies to .cci / .3ds files only, skipped.",
      ciaAlreadyDecrypted: "CIA is already decrypted and ready to install, skipped.",
      cciAlreadyDecrypted: "CCI/3DS is already decrypted, skipped.",
      unsupportedCciKind: (k, tid) =>
        `Detected ${k} (${tid}); this title type cannot be converted to CCI. Use "Decrypt CIA (Keep CIA)" or "Smart Auto".`,
      outputDecryptedCia: (p) => `Saved decrypted CIA: ${p}`,
      outputCci: (p) => `Converted to CCI: ${p}`,
      outputDecryptedCci: (p) => `Saved decrypted CCI: ${p}`,
      outputCia: (p) => `Saved CIA: ${p}`,
    },
  },

  "zh-CN": {
    docTitle: "3DS ROM 工具箱",
    appTitle: "ROM 转换与解密工具",
    checkTools: "检查底层工具",
    previewNotice: "预览模式：当前未运行在 Tauri 桌面容器内，以下为示例数据。",
    queueGroupTitle: "待处理文件（可直接拖入 .cia / .cci / .3ds 文件或文件夹）",
    addFiles: "添加文件…",
    addFolder: "添加文件夹…",
    clearList: "清空列表",
    queueEmpty: "暂无文件，点击上方按钮或直接将文件拖到此窗口中。",
    queueCountZero: "共 0 个文件",
    queueSummary: (t, e) => `共 ${t} 个文件（其中 ${e} 个已加密）`,
    colName: "文件名",
    colKind: "类型",
    colIdVer: "Title ID / 版本",
    colState: "状态",
    colSize: "大小",
    colAction: "操作",
    remove: "移除",
    stateEncrypted: "已加密",
    stateDecrypted: "已解密",
    stateInvalid: "无效",
    parseErrorFallback: "无法解析",
    optionsGroupTitle: "转换与输出设置",
    modeLabel: "处理模式：",
    outputDirLabel: "输出目录：",
    outputDirPlaceholder: "留空则输出到各源文件所在目录（不修改原文件）",
    browse: "浏览…",
    sameDir: "同级目录",
    startBtn: "开始处理",
    openOutputBtn: "打开输出目录",
    logGroupTitle: "运行日志",
    logHint: "所有解密均在临时目录完成，原始文件不会被改名或覆盖。",
    clearLog: "清空日志",
    statusReady: "就绪",
    statusScanning: "正在扫描文件…",
    statusAdded: (n) => `已添加 ${n} 个文件，就绪`,
    statusNoNewFiles: "未发现新文件",
    statusParseFailed: "解析失败",
    statusPreparing: (t) => `准备处理 ${t} 个文件…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t})：${f}`,
    statusFinished: (ok, sk, fl) => `处理完成：成功 ${ok}，跳过 ${sk}，失败 ${fl}`,
    statusRunError: "执行发生错误",
    toolsChecking: "工具状态：正在检测…",
    toolsReady: (p) => `工具已就绪 (${p})`,
    toolsMissing: (m) => `缺少工具: ${m}`,
    toolsFoundFallback: "已找到",
    seeddbMissing: "未找到（可选）",
    dialogPickFilesTitle: "选择 3DS ROM / 补丁文件",
    dialogFilterRom: "3DS ROM 文件",
    dialogPickFolderTitle: "选择包含 3DS ROM 的文件夹",
    dialogPickOutputTitle: "选择输出目录",
    logLevel: { info: "信息", warn: "警告", error: "错误", success: "完成" },
    logStartupReady: "就绪。拖入 .cia / .cci / .3ds 文件或文件夹即可开始处理。",
    logScanningPaths: (n) => `正在扫描并解析 ${n} 个路径…`,
    logAddedToQueue: (n) => `已加入队列 ${n} 个 ROM 文件。`,
    logNoNewRoms: "未发现新的 .cia / .cci / .3ds 文件。",
    logParseFailed: (e) => `解析文件失败：${e}`,
    logToolsMissing: (h) => `缺少底层工具，请检查：${h}`,
    logToolsCheckFailed: (e) => `检测工具失败：${e}`,
    logBatchStart: (t, m) => `开始执行任务（共 ${t} 项，模式：${m}）`,
    logBatchDone: (ok, sk, fl) => `全部结束 — 成功 ${ok} / 跳过 ${sk} / 失败 ${fl}`,
    logBatchError: (e) => `批量执行异常：${e}`,
    stageProcessing: "正在处理",
    stageDone: "已完成",
    modes: {
      smart_auto: {
        label: "自动智能处理（本体 CIA→解密 CCI，补丁/DLC→保留解密 CIA）",
        hint: "自动分流：游戏本体 CIA → 解密 CCI；更新/汉化补丁与 DLC → 解密并保留 CIA；.3ds/.cci → 解密 CCI。",
      },
      cia_decrypt: {
        label: "CIA 解密（保留 CIA，适用于更新补丁 / 汉化补丁 / DLC / 游戏）",
        hint: "仅解密并保留 .cia 格式（完整保留版本号与 ContentId），适用于 Azahar / Citra 安装汉化补丁、升级补丁和 DLC。",
      },
      cia_to_decrypted_cci: {
        label: "CIA 转解密后的 CCI（仅游戏本体）",
        hint: "仅适用于游戏本体 CIA；如队列中包含补丁或 DLC，会自动跳过并提示。",
      },
      cia_to_cci: {
        label: "CIA 转 CCI（若已加密则自动先解密）",
        hint: "直接将 CIA 转为 CCI；若原文件已加密则自动先解密再转换。",
      },
      cci_to_cia: {
        label: "CCI 转 CIA（若已加密则自动先解密）",
        hint: "直接将 CCI 转为 CIA；若原文件已加密则自动先解密再转换。",
      },
      cci_decrypt: {
        label: "CCI / 3DS 解密（输出已解密的 CCI）",
        hint: "解密加密状态的 .cci / .3ds 镜像，输出已解密的 .cci。",
      },
    },
    kinds: {
      game: "游戏本体",
      patch: "更新/汉化补丁",
      dlc: "DLC 追加内容",
      demo: "试玩版",
      system: "系统标题",
      twl: "TWL / DSi 标题",
      unknown: "3DS ROM",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) 开始处理：${n}`,
      decryptingCia: (k) => `正在解密 ${k} 的 NCCH 分区（不修改源文件）…`,
      repackingCia: (vs, vi) => `正在重打包为已解密 CIA（保留版本 v${vs} / ${vi}）…`,
      decryptingTwl: "正在提取 TWL/DSi 内容并重打包为已解密 CIA…",
      decryptingNcsd: "正在解密 3DS/CCI 分区（不修改源文件）…",
      packingCci: "正在打包已解密 CCI…",
      convertingCiaToCci: "正在将解密后的本体 CIA 转换为 CCI…",
      convertingCciToCia: "正在将解密后的 CCI 转换为 CIA…",
      onlyCiaSkipped: "当前模式仅适用于 .cia 文件，已跳过",
      onlyCciSkipped: "当前模式仅适用于 .cci / .3ds 文件，已跳过",
      ciaAlreadyDecrypted: "该 CIA 已处于解密状态，可直接安装，已跳过",
      cciAlreadyDecrypted: "该 CCI/3DS 已处于解密状态，无需再次解密，已跳过",
      unsupportedCciKind: (k, tid) =>
        `检测到 ${k}（${tid}），此类 CIA 不可转为 CCI，请改用「CIA 解密（保留 CIA）」或「自动智能处理」`,
      outputDecryptedCia: (p) => `已生成解密 CIA：${p}`,
      outputCci: (p) => `已转换为 CCI：${p}`,
      outputDecryptedCci: (p) => `已生成解密 CCI：${p}`,
      outputCia: (p) => `已生成 CIA：${p}`,
    },
  },

  "zh-TW": {
    docTitle: "3DS ROM 工具箱",
    appTitle: "ROM 轉換與解密工具",
    checkTools: "檢查底層工具",
    previewNotice: "預覽模式：目前未執行於 Tauri 桌面容器內，以下為範例資料。",
    queueGroupTitle: "待處理檔案（可直接拖入 .cia / .cci / .3ds 檔案或資料夾）",
    addFiles: "新增檔案…",
    addFolder: "新增資料夾…",
    clearList: "清空清單",
    queueEmpty: "尚無檔案，請點擊上方按鈕或直接將檔案拖曳到此視窗。",
    queueCountZero: "共 0 個檔案",
    queueSummary: (t, e) => `共 ${t} 個檔案（其中 ${e} 個已加密）`,
    colName: "檔案名稱",
    colKind: "類型",
    colIdVer: "Title ID / 版本",
    colState: "狀態",
    colSize: "大小",
    colAction: "操作",
    remove: "移除",
    stateEncrypted: "已加密",
    stateDecrypted: "已解密",
    stateInvalid: "無效",
    parseErrorFallback: "無法解析",
    optionsGroupTitle: "轉換與輸出設定",
    modeLabel: "處理模式：",
    outputDirLabel: "輸出目錄：",
    outputDirPlaceholder: "留空則輸出至各來源檔案所在目錄（不修改原檔）",
    browse: "瀏覽…",
    sameDir: "同級目錄",
    startBtn: "開始處理",
    openOutputBtn: "開啟輸出目錄",
    logGroupTitle: "執行日誌",
    logHint: "所有解密均於暫存目錄完成，原始檔案不會被改名或覆寫。",
    clearLog: "清空日誌",
    statusReady: "就緒",
    statusScanning: "正在掃描檔案…",
    statusAdded: (n) => `已新增 ${n} 個檔案，就緒`,
    statusNoNewFiles: "未發現新檔案",
    statusParseFailed: "解析失敗",
    statusPreparing: (t) => `準備處理 ${t} 個檔案…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t})：${f}`,
    statusFinished: (ok, sk, fl) => `處理完成：成功 ${ok}，略過 ${sk}，失敗 ${fl}`,
    statusRunError: "執行發生錯誤",
    toolsChecking: "工具狀態：正在偵測…",
    toolsReady: (p) => `工具已就緒 (${p})`,
    toolsMissing: (m) => `缺少工具: ${m}`,
    toolsFoundFallback: "已找到",
    seeddbMissing: "未找到（選用）",
    dialogPickFilesTitle: "選擇 3DS ROM / 補丁檔案",
    dialogFilterRom: "3DS ROM 檔案",
    dialogPickFolderTitle: "選擇包含 3DS ROM 的資料夾",
    dialogPickOutputTitle: "選擇輸出目錄",
    logLevel: { info: "資訊", warn: "警告", error: "錯誤", success: "完成" },
    logStartupReady: "就緒。拖入 .cia / .cci / .3ds 檔案或資料夾即可開始處理。",
    logScanningPaths: (n) => `正在掃描並解析 ${n} 個路徑…`,
    logAddedToQueue: (n) => `已加入佇列 ${n} 個 ROM 檔案。`,
    logNoNewRoms: "未發現新的 .cia / .cci / .3ds 檔案。",
    logParseFailed: (e) => `解析檔案失敗：${e}`,
    logToolsMissing: (h) => `缺少底層工具，請檢查：${h}`,
    logToolsCheckFailed: (e) => `偵測工具失敗：${e}`,
    logBatchStart: (t, m) => `開始執行任務（共 ${t} 項，模式：${m}）`,
    logBatchDone: (ok, sk, fl) => `全部結束 — 成功 ${ok} / 略過 ${sk} / 失敗 ${fl}`,
    logBatchError: (e) => `批次執行異常：${e}`,
    stageProcessing: "處理中",
    stageDone: "已完成",
    modes: {
      smart_auto: {
        label: "自動智慧處理（本體 CIA→解密 CCI，補丁/DLC→保留解密 CIA）",
        hint: "自動分流：遊戲本體 CIA → 解密 CCI；更新/漢化補丁與 DLC → 解密並保留 CIA；.3ds/.cci → 解密 CCI。",
      },
      cia_decrypt: {
        label: "CIA 解密（保留 CIA，適用於更新補丁 / 漢化補丁 / DLC / 遊戲）",
        hint: "僅解密並保留 .cia 格式（完整保留版本號與 ContentId），適用於 Azahar / Citra 安裝漢化補丁、更新與 DLC。",
      },
      cia_to_decrypted_cci: {
        label: "CIA 轉解密後的 CCI（僅遊戲本體）",
        hint: "僅適用於遊戲本體 CIA；若佇列中包含補丁或 DLC，將自動略過並提示。",
      },
      cia_to_cci: {
        label: "CIA 轉 CCI（若已加密則自動先解密）",
        hint: "直接將 CIA 轉為 CCI；若原檔已加密則自動先解密再轉換。",
      },
      cci_to_cia: {
        label: "CCI 轉 CIA（若已加密則自動先解密）",
        hint: "直接將 CCI 轉為 CIA；若原檔已加密則自動先解密再轉換。",
      },
      cci_decrypt: {
        label: "CCI / 3DS 解密（輸出已解密的 CCI）",
        hint: "解密加密狀態的 .cci / .3ds 映像，輸出已解密的 .cci。",
      },
    },
    kinds: {
      game: "遊戲本體",
      patch: "更新/漢化補丁",
      dlc: "DLC 追加內容",
      demo: "試玩版",
      system: "系統標題",
      twl: "TWL / DSi 標題",
      unknown: "3DS ROM",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) 開始處理：${n}`,
      decryptingCia: (k) => `正在解密 ${k} 的 NCCH 分區（不修改來源檔）…`,
      repackingCia: (vs, vi) => `正在重打包為已解密 CIA（保留版本 v${vs} / ${vi}）…`,
      decryptingTwl: "正在擷取 TWL/DSi 內容並重打包為已解密 CIA…",
      decryptingNcsd: "正在解密 3DS/CCI 分區（不修改來源檔）…",
      packingCci: "正在打包已解密 CCI…",
      convertingCiaToCci: "正在將解密後的本體 CIA 轉換為 CCI…",
      convertingCciToCia: "正在將解密後的 CCI 轉換為 CIA…",
      onlyCiaSkipped: "目前模式僅適用於 .cia 檔案，已略過",
      onlyCciSkipped: "目前模式僅適用於 .cci / .3ds 檔案，已略過",
      ciaAlreadyDecrypted: "該 CIA 已處於解密狀態，可直接安裝，已略過",
      cciAlreadyDecrypted: "該 CCI/3DS 已處於解密狀態，無需再次解密，已略過",
      unsupportedCciKind: (k, tid) =>
        `偵測到 ${k}（${tid}），此類 CIA 不可轉為 CCI，請改用「CIA 解密（保留 CIA）」或「自動智慧處理」`,
      outputDecryptedCia: (p) => `已產生解密 CIA：${p}`,
      outputCci: (p) => `已轉換為 CCI：${p}`,
      outputDecryptedCci: (p) => `已產生解密 CCI：${p}`,
      outputCia: (p) => `已產生 CIA：${p}`,
    },
  },

  ja: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "ROM 変換・復号ツール",
    checkTools: "ツール確認",
    previewNotice: "プレビューモード：Tauri デスクトップ外で実行中のためサンプルデータを表示しています。",
    queueGroupTitle: "処理キュー（.cia / .cci / .3ds ファイルまたはフォルダをドロップ）",
    addFiles: "ファイル追加…",
    addFolder: "フォルダ追加…",
    clearList: "リスト消去",
    queueEmpty: "ファイルがありません。上のボタンまたはドラッグ＆ドロップで追加してください。",
    queueCountZero: "0 件",
    queueSummary: (t, e) => `計 ${t} 件（暗号化 ${e} 件）`,
    colName: "ファイル名",
    colKind: "種別",
    colIdVer: "Title ID / バージョン",
    colState: "状態",
    colSize: "サイズ",
    colAction: "操作",
    remove: "削除",
    stateEncrypted: "暗号化",
    stateDecrypted: "復号済",
    stateInvalid: "無効",
    parseErrorFallback: "解析できません",
    optionsGroupTitle: "変換・出力設定",
    modeLabel: "処理モード：",
    outputDirLabel: "出力先：",
    outputDirPlaceholder: "空欄の場合は各元ファイルと同じフォルダに出力（元ファイルは変更しません）",
    browse: "参照…",
    sameDir: "元と同じ",
    startBtn: "処理開始",
    openOutputBtn: "出力先を開く",
    logGroupTitle: "実行ログ",
    logHint: "復号処理はすべて一時フォルダで行われ、元ファイルは変更・改名されません。",
    clearLog: "ログ消去",
    statusReady: "準備完了",
    statusScanning: "ファイルをスキャン中…",
    statusAdded: (n) => `${n} 件を追加しました（準備完了）`,
    statusNoNewFiles: "新しいファイルは見つかりませんでした",
    statusParseFailed: "解析に失敗しました",
    statusPreparing: (t) => `${t} 件の処理を準備中…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t})：${f}`,
    statusFinished: (ok, sk, fl) => `完了：成功 ${ok} / スキップ ${sk} / 失敗 ${fl}`,
    statusRunError: "実行エラー",
    toolsChecking: "ツール確認中…",
    toolsReady: (p) => `ツール準備完了 (${p})`,
    toolsMissing: (m) => `ツール不足: ${m}`,
    toolsFoundFallback: "検出済",
    seeddbMissing: "未検出（任意）",
    dialogPickFilesTitle: "3DS ROM / パッチファイルを選択",
    dialogFilterRom: "3DS ROM ファイル",
    dialogPickFolderTitle: "3DS ROM フォルダを選択",
    dialogPickOutputTitle: "出力フォルダを選択",
    logLevel: { info: "情報", warn: "警告", error: "エラー", success: "完了" },
    logStartupReady: "準備完了。.cia / .cci / .3ds ファイルまたはフォルダをドロップしてください。",
    logScanningPaths: (n) => `${n} 件のパスをスキャン・解析中…`,
    logAddedToQueue: (n) => `${n} 件の ROM をキューに追加しました。`,
    logNoNewRoms: "新しい .cia / .cci / .3ds ファイルは見つかりませんでした。",
    logParseFailed: (e) => `ファイル解析エラー：${e}`,
    logToolsMissing: (h) => `必要な外部ツールが見つかりません：${h}`,
    logToolsCheckFailed: (e) => `ツール確認に失敗しました：${e}`,
    logBatchStart: (t, m) => `処理を開始します（計 ${t} 件、モード：${m}）`,
    logBatchDone: (ok, sk, fl) => `すべて完了 — 成功 ${ok} / スキップ ${sk} / 失敗 ${fl}`,
    logBatchError: (e) => `バッチ実行エラー：${e}`,
    stageProcessing: "処理中",
    stageDone: "完了",
    modes: {
      smart_auto: {
        label: "自動判別（ゲーム本体 CIA→復号 CCI、更新/DLC→復号 CIA のまま）",
        hint: "自動振り分け：ゲーム本体 CIA → 復号 CCI、更新パッチ/DLC → 復号 CIA を維持、.3ds/.cci → 復号 CCI。",
      },
      cia_decrypt: {
        label: "CIA 復号（CIA 形式を維持 — 更新・パッチ・DLC・本体向け）",
        hint: "TitleVersion と ContentId を保持したまま .cia 形式で復号します。Azahar / Citra への更新・DLC 導入に最適です。",
      },
      cia_to_decrypted_cci: {
        label: "CIA → 復号済 CCI（ゲーム本体のみ）",
        hint: "ゲーム本体 CIA 専用。更新パッチや DLC は自動的にスキップされます。",
      },
      cia_to_cci: {
        label: "CIA → CCI（暗号化済なら自動で先に復号）",
        hint: "CIA を CCI に変換します。暗号化されている場合は先に復号してから変換します。",
      },
      cci_to_cia: {
        label: "CCI → CIA（暗号化済なら自動で先に復号）",
        hint: "CCI / 3DS を CIA に変換します。暗号化されている場合は先に復号します。",
      },
      cci_decrypt: {
        label: "CCI / 3DS 復号（復号済 CCI を出力）",
        hint: "暗号化された .cci / .3ds イメージを復号して .cci を出力します。",
      },
    },
    kinds: {
      game: "ゲーム本体",
      patch: "更新/パッチ",
      dlc: "DLC",
      demo: "体験版",
      system: "システム",
      twl: "TWL / DSi",
      unknown: "3DS ROM",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) 処理開始：${n}`,
      decryptingCia: (k) => `${k} の NCCH パーティションを復号中（元ファイルは変更しません）…`,
      repackingCia: (vs, vi) => `復号済 CIA を再パック中（v${vs} / ${vi} を保持）…`,
      decryptingTwl: "TWL/DSi コンテンツを展開し復号済 CIA を作成中…",
      decryptingNcsd: "3DS/CCI パーティションを復号中（元ファイルは変更しません）…",
      packingCci: "復号済 CCI をパック中…",
      convertingCiaToCci: "復号済本体 CIA を CCI に変換中…",
      convertingCciToCia: "復号済 CCI を CIA に変換中…",
      onlyCiaSkipped: "このモードは .cia 専用のためスキップしました",
      onlyCciSkipped: "このモードは .cci / .3ds 専用のためスキップしました",
      ciaAlreadyDecrypted: "この CIA は既に復号済のためスキップしました",
      cciAlreadyDecrypted: "この CCI/3DS は既に復号済のためスキップしました",
      unsupportedCciKind: (k, tid) =>
        `${k}（${tid}）は CCI に変換できません。「CIA 復号（CIA 維持）」または「自動判別」をご利用ください`,
      outputDecryptedCia: (p) => `復号済 CIA を出力：${p}`,
      outputCci: (p) => `CCI に変換完了：${p}`,
      outputDecryptedCci: (p) => `復号済 CCI を出力：${p}`,
      outputCia: (p) => `CIA を出力：${p}`,
    },
  },

  de: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "ROM-Konverter & Entschlüsseler",
    checkTools: "Tools prüfen",
    previewNotice: "Vorschaumodus: läuft außerhalb von Tauri mit Beispieldaten.",
    queueGroupTitle: "Warteschlange (.cia / .cci / .3ds Dateien oder Ordner hier ablegen)",
    addFiles: "Dateien…",
    addFolder: "Ordner…",
    clearList: "Liste leeren",
    queueEmpty: "Keine Dateien. Oben auswählen oder ROM-Dateien in dieses Fenster ziehen.",
    queueCountZero: "0 Dateien",
    queueSummary: (t, e) => `${t} Dateien (${e} verschlüsselt)`,
    colName: "Dateiname",
    colKind: "Typ",
    colIdVer: "Title ID / Version",
    colState: "Status",
    colSize: "Größe",
    colAction: "Aktion",
    remove: "Entf.",
    stateEncrypted: "Verschl.",
    stateDecrypted: "Entschl.",
    stateInvalid: "Ungültig",
    parseErrorFallback: "Datei nicht lesbar",
    optionsGroupTitle: "Konvertierung & Ausgabe",
    modeLabel: "Modus:",
    outputDirLabel: "Zielordner:",
    outputDirPlaceholder: "Leer lassen, um neben der Quelldatei zu speichern (Originale bleiben unverändert)",
    browse: "Wählen…",
    sameDir: "Quellordner",
    startBtn: "Starten",
    openOutputBtn: "Ziel öffnen",
    logGroupTitle: "Protokoll",
    logHint: "Die Entschlüsselung erfolgt in temporären Ordnern; Quelldateien werden nie verändert.",
    clearLog: "Leeren",
    statusReady: "Bereit",
    statusScanning: "Dateien werden geprüft…",
    statusAdded: (n) => `${n} Datei(en) hinzugefügt, bereit`,
    statusNoNewFiles: "Keine neuen Dateien gefunden",
    statusParseFailed: "Analyse fehlgeschlagen",
    statusPreparing: (t) => `Bereite ${t} Datei(en) vor…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t}): ${f}`,
    statusFinished: (ok, sk, fl) => `Fertig: ${ok} erfolgreich, ${sk} übersprungen, ${fl} fehlgeschlagen`,
    statusRunError: "Ausführungsfehler",
    toolsChecking: "Tools: Prüfung…",
    toolsReady: (p) => `Tools bereit (${p})`,
    toolsMissing: (m) => `Fehlende Tools: ${m}`,
    toolsFoundFallback: "Gefunden",
    seeddbMissing: "Nicht gefunden (optional)",
    dialogPickFilesTitle: "3DS-ROM- / Patch-Dateien wählen",
    dialogFilterRom: "3DS-ROM-Dateien",
    dialogPickFolderTitle: "Ordner mit 3DS-ROMs wählen",
    dialogPickOutputTitle: "Ausgabeordner wählen",
    logLevel: { info: "INFO", warn: "WARN", error: "FEHLER", success: "OK" },
    logStartupReady: "Bereit. Ziehen Sie .cia / .cci / .3ds Dateien oder Ordner in das Fenster.",
    logScanningPaths: (n) => `Prüfe ${n} Pfad(e)…`,
    logAddedToQueue: (n) => `${n} ROM-Datei(en) zur Warteschlange hinzugefügt.`,
    logNoNewRoms: "Keine neuen .cia / .cci / .3ds Dateien gefunden.",
    logParseFailed: (e) => `Analyse fehlgeschlagen: ${e}`,
    logToolsMissing: (h) => `Fehlende Hilfsprogramme. ${h}`,
    logToolsCheckFailed: (e) => `Tool-Prüfung fehlgeschlagen: ${e}`,
    logBatchStart: (t, m) => `Starte Verarbeitung (${t} Datei(en), Modus: ${m})`,
    logBatchDone: (ok, sk, fl) => `Abgeschlossen — ${ok} OK / ${sk} übersprungen / ${fl} Fehler`,
    logBatchError: (e) => `Stapelverarbeitungsfehler: ${e}`,
    stageProcessing: "Verarbeite",
    stageDone: "Fertig",
    modes: {
      smart_auto: {
        label: "Smart Auto (Spiel-CIA → entschl. CCI; Patch/DLC → entschl. CIA)",
        hint: "Automatisch: Hauptspiel-CIA → entschlüsselte CCI; Updates/Patches/DLC → entschlüsselte CIA; .3ds/.cci → entschlüsselte CCI.",
      },
      cia_decrypt: {
        label: "CIA entschlüsseln (CIA behalten — Updates / Patches / DLC / Spiele)",
        hint: "Entschlüsselt im .cia-Format unter Beibehaltung von TitleVersion und ContentId für Azahar/Citra.",
      },
      cia_to_decrypted_cci: {
        label: "CIA → entschlüsselte CCI (nur Hauptspiele)",
        hint: "Nur für Hauptspiele; Updates und DLCs in der Liste werden übersprungen.",
      },
      cia_to_cci: {
        label: "CIA → CCI (bei Bedarf zuerst entschlüsseln)",
        hint: "Konvertiert CIA nach CCI und entschlüsselt vorher automatisch, falls nötig.",
      },
      cci_to_cia: {
        label: "CCI → CIA (bei Bedarf zuerst entschlüsseln)",
        hint: "Konvertiert CCI/3DS nach CIA und entschlüsselt vorher automatisch, falls nötig.",
      },
      cci_decrypt: {
        label: "CCI / 3DS entschlüsseln (Ausgabe: entschl. CCI)",
        hint: "Entschlüsselt verschlüsselte .cci- oder .3ds-Abbilder als entschlüsselte .cci.",
      },
    },
    kinds: {
      game: "Hauptspiel",
      patch: "Update / Patch",
      dlc: "DLC",
      demo: "Demo",
      system: "System",
      twl: "TWL / DSi",
      unknown: "3DS ROM",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) Verarbeite: ${n}`,
      decryptingCia: (k) => `Entschlüssle NCCH-Partitionen (${k})…`,
      repackingCia: (vs, vi) => `Packe entschlüsselte CIA neu (v${vs} / ${vi})…`,
      decryptingTwl: "Extrahiere TWL/DSi-Inhalt und packe entschlüsselte CIA…",
      decryptingNcsd: "Entschlüssle 3DS/CCI-Partitionen…",
      packingCci: "Packe entschlüsselte CCI…",
      convertingCiaToCci: "Konvertiere entschlüsselte CIA nach CCI…",
      convertingCciToCia: "Konvertiere entschlüsselte CCI nach CIA…",
      onlyCiaSkipped: "Dieser Modus gilt nur für .cia-Dateien, übersprungen.",
      onlyCciSkipped: "Dieser Modus gilt nur für .cci/.3ds-Dateien, übersprungen.",
      ciaAlreadyDecrypted: "CIA ist bereits entschlüsselt, übersprungen.",
      cciAlreadyDecrypted: "CCI/3DS ist bereits entschlüsselt, übersprungen.",
      unsupportedCciKind: (k, tid) =>
        `${k} (${tid}) kann nicht in CCI umgewandelt werden. Bitte „CIA entschlüsseln“ oder „Smart Auto“ nutzen.`,
      outputDecryptedCia: (p) => `Entschlüsselte CIA gespeichert: ${p}`,
      outputCci: (p) => `In CCI konvertiert: ${p}`,
      outputDecryptedCci: (p) => `Entschlüsselte CCI gespeichert: ${p}`,
      outputCia: (p) => `CIA gespeichert: ${p}`,
    },
  },

  fr: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "Convertisseur & Décrypteur ROM",
    checkTools: "Vérifier outils",
    previewNotice: "Mode aperçu : exécuté hors conteneur Tauri avec des données d'exemple.",
    queueGroupTitle: "File d'attente (déposez des fichiers ou dossiers .cia / .cci / .3ds)",
    addFiles: "Fichiers…",
    addFolder: "Dossier…",
    clearList: "Vider",
    queueEmpty: "Aucun fichier. Cliquez ci-dessus ou glissez des ROMs dans cette fenêtre.",
    queueCountZero: "0 fichier",
    queueSummary: (t, e) => `${t} fichier(s) (${e} chiffré(s))`,
    colName: "Nom du fichier",
    colKind: "Type",
    colIdVer: "Title ID / Version",
    colState: "État",
    colSize: "Taille",
    colAction: "Action",
    remove: "Retirer",
    stateEncrypted: "Chiffré",
    stateDecrypted: "Déchiffré",
    stateInvalid: "Invalide",
    parseErrorFallback: "Impossible d'analyser",
    optionsGroupTitle: "Conversion et sortie",
    modeLabel: "Mode :",
    outputDirLabel: "Sortie :",
    outputDirPlaceholder: "Laisser vide pour enregistrer à côté du fichier source (originaux préservés)",
    browse: "Parcourir…",
    sameDir: "Dossier source",
    startBtn: "Démarrer",
    openOutputBtn: "Ouvrir sortie",
    logGroupTitle: "Journal",
    logHint: "Le déchiffrement s'effectue en dossier temporaire ; les originaux ne sont jamais modifiés.",
    clearLog: "Effacer",
    statusReady: "Prêt",
    statusScanning: "Analyse des fichiers…",
    statusAdded: (n) => `${n} fichier(s) ajouté(s), prêt`,
    statusNoNewFiles: "Aucun nouveau fichier trouvé",
    statusParseFailed: "Échec de l'analyse",
    statusPreparing: (t) => `Préparation de ${t} fichier(s)…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t}) : ${f}`,
    statusFinished: (ok, sk, fl) => `Terminé : ${ok} réussis, ${sk} ignorés, ${fl} échoués`,
    statusRunError: "Erreur d'exécution",
    toolsChecking: "Outils : vérification…",
    toolsReady: (p) => `Outils prêts (${p})`,
    toolsMissing: (m) => `Outils manquants : ${m}`,
    toolsFoundFallback: "Trouvé",
    seeddbMissing: "Introuvable (optionnel)",
    dialogPickFilesTitle: "Sélectionner des ROMs / patchs 3DS",
    dialogFilterRom: "Fichiers ROM 3DS",
    dialogPickFolderTitle: "Sélectionner un dossier de ROMs 3DS",
    dialogPickOutputTitle: "Sélectionner le dossier de sortie",
    logLevel: { info: "INFO", warn: "AVERT", error: "ERREUR", success: "OK" },
    logStartupReady: "Prêt. Déposez des fichiers ou dossiers .cia / .cci / .3ds pour commencer.",
    logScanningPaths: (n) => `Analyse de ${n} chemin(s)…`,
    logAddedToQueue: (n) => `${n} fichier(s) ROM ajouté(s) à la file.`,
    logNoNewRoms: "Aucun nouveau fichier .cia / .cci / .3ds trouvé.",
    logParseFailed: (e) => `Échec d'analyse : ${e}`,
    logToolsMissing: (h) => `Outils requis manquants. ${h}`,
    logToolsCheckFailed: (e) => `Échec de vérification des outils : ${e}`,
    logBatchStart: (t, m) => `Démarrage (${t} élément(s), mode : ${m})`,
    logBatchDone: (ok, sk, fl) => `Terminé — ${ok} réussis / ${sk} ignorés / ${fl} échoués`,
    logBatchError: (e) => `Erreur de traitement : ${e}`,
    stageProcessing: "Traitement",
    stageDone: "Terminé",
    modes: {
      smart_auto: {
        label: "Auto intelligent (Jeu CIA → CCI déchiffré ; Patch/DLC → CIA déchiffré)",
        hint: "Routage auto : jeu de base CIA → CCI déchiffré ; mises à jour/patchs/DLC → CIA déchiffré ; .3ds/.cci → CCI déchiffré.",
      },
      cia_decrypt: {
        label: "Déchiffrer CIA (Garder CIA — Mises à jour / Patchs / DLC / Jeux)",
        hint: "Déchiffre en conservant le format .cia ainsi que TitleVersion et ContentId pour Azahar/Citra.",
      },
      cia_to_decrypted_cci: {
        label: "CIA vers CCI déchiffré (Jeux de base uniquement)",
        hint: "Pour les jeux de base uniquement ; les mises à jour et DLC sont ignorés automatiquement.",
      },
      cia_to_cci: {
        label: "CIA vers CCI (Déchiffre auto si nécessaire)",
        hint: "Convertit CIA en CCI en déchiffrant automatiquement si le fichier est chiffré.",
      },
      cci_to_cia: {
        label: "CCI vers CIA (Déchiffre auto si nécessaire)",
        hint: "Convertit CCI/3DS en CIA en déchiffrant automatiquement si nécessaire.",
      },
      cci_decrypt: {
        label: "Déchiffrer CCI / 3DS (Sortie CCI déchiffré)",
        hint: "Déchiffre les dumps cartouche .cci ou .3ds vers un fichier .cci déchiffré.",
      },
    },
    kinds: {
      game: "Jeu de base",
      patch: "MàJ / Patch",
      dlc: "DLC",
      demo: "Démo",
      system: "Système",
      twl: "TWL / DSi",
      unknown: "ROM 3DS",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) Traitement : ${n}`,
      decryptingCia: (k) => `Déchiffrement des partitions NCCH (${k})…`,
      repackingCia: (vs, vi) => `Reconditionnement en CIA déchiffré (v${vs} / ${vi})…`,
      decryptingTwl: "Extraction TWL/DSi et création du CIA déchiffré…",
      decryptingNcsd: "Déchiffrement des partitions 3DS/CCI…",
      packingCci: "Assemblage du CCI déchiffré…",
      convertingCiaToCci: "Conversion du CIA déchiffré en CCI…",
      convertingCciToCia: "Conversion du CCI déchiffré en CIA…",
      onlyCiaSkipped: "Ce mode s'applique uniquement aux fichiers .cia, ignoré.",
      onlyCciSkipped: "Ce mode s'applique uniquement aux fichiers .cci/.3ds, ignoré.",
      ciaAlreadyDecrypted: "Ce CIA est déjà déchiffré, ignoré.",
      cciAlreadyDecrypted: "Ce CCI/3DS est déjà déchiffré, ignoré.",
      unsupportedCciKind: (k, tid) =>
        `${k} (${tid}) ne peut pas être converti en CCI. Utilisez « Déchiffrer CIA » ou « Auto intelligent ».`,
      outputDecryptedCia: (p) => `CIA déchiffré enregistré : ${p}`,
      outputCci: (p) => `Converti en CCI : ${p}`,
      outputDecryptedCci: (p) => `CCI déchiffré enregistré : ${p}`,
      outputCia: (p) => `CIA enregistré : ${p}`,
    },
  },

  es: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "Conversor y Descifrador ROM",
    checkTools: "Verificar herramientas",
    previewNotice: "Modo vista previa: ejecutándose fuera de Tauri con datos de ejemplo.",
    queueGroupTitle: "Cola de archivos (arrastra archivos o carpetas .cia / .cci / .3ds)",
    addFiles: "Archivos…",
    addFolder: "Carpeta…",
    clearList: "Limpiar",
    queueEmpty: "Sin archivos. Usa los botones superiores o arrastra tus ROMs a esta ventana.",
    queueCountZero: "0 archivos",
    queueSummary: (t, e) => `${t} archivo(s) (${e} cifrado(s))`,
    colName: "Nombre",
    colKind: "Tipo",
    colIdVer: "Title ID / Versión",
    colState: "Estado",
    colSize: "Tamaño",
    colAction: "Acción",
    remove: "Quitar",
    stateEncrypted: "Cifrado",
    stateDecrypted: "Descifrado",
    stateInvalid: "Inválido",
    parseErrorFallback: "Error al analizar",
    optionsGroupTitle: "Conversión y salida",
    modeLabel: "Modo:",
    outputDirLabel: "Salida:",
    outputDirPlaceholder: "Dejar vacío para guardar junto a cada archivo original (sin modificar originales)",
    browse: "Examinar…",
    sameDir: "Carpeta origen",
    startBtn: "Iniciar",
    openOutputBtn: "Abrir salida",
    logGroupTitle: "Registro",
    logHint: "El descifrado se realiza en carpetas temporales; los archivos originales nunca se alteran.",
    clearLog: "Limpiar",
    statusReady: "Listo",
    statusScanning: "Analizando archivos…",
    statusAdded: (n) => `${n} archivo(s) añadido(s), listo`,
    statusNoNewFiles: "No se encontraron archivos nuevos",
    statusParseFailed: "Error al analizar",
    statusPreparing: (t) => `Preparando ${t} archivo(s)…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t}): ${f}`,
    statusFinished: (ok, sk, fl) => `Finalizado: ${ok} correctos, ${sk} omitidos, ${fl} fallidos`,
    statusRunError: "Error de ejecución",
    toolsChecking: "Herramientas: comprobando…",
    toolsReady: (p) => `Herramientas listas (${p})`,
    toolsMissing: (m) => `Faltan herramientas: ${m}`,
    toolsFoundFallback: "Encontrado",
    seeddbMissing: "No encontrado (opcional)",
    dialogPickFilesTitle: "Seleccionar ROMs / parches 3DS",
    dialogFilterRom: "Archivos ROM 3DS",
    dialogPickFolderTitle: "Seleccionar carpeta con ROMs 3DS",
    dialogPickOutputTitle: "Seleccionar carpeta de salida",
    logLevel: { info: "INFO", warn: "AVISO", error: "ERROR", success: "OK" },
    logStartupReady: "Listo. Arrastra archivos o carpetas .cia / .cci / .3ds para comenzar.",
    logScanningPaths: (n) => `Escaneando ${n} ruta(s)…`,
    logAddedToQueue: (n) => `Se añadieron ${n} archivo(s) ROM a la cola.`,
    logNoNewRoms: "No se encontraron archivos .cia / .cci / .3ds nuevos.",
    logParseFailed: (e) => `Error al analizar archivos: ${e}`,
    logToolsMissing: (h) => `Faltan herramientas auxiliares. ${h}`,
    logToolsCheckFailed: (e) => `Error al verificar herramientas: ${e}`,
    logBatchStart: (t, m) => `Iniciando lote (${t} elemento(s), modo: ${m})`,
    logBatchDone: (ok, sk, fl) => `Completado — ${ok} OK / ${sk} omitidos / ${fl} fallidos`,
    logBatchError: (e) => `Error en lote: ${e}`,
    stageProcessing: "Procesando",
    stageDone: "Listo",
    modes: {
      smart_auto: {
        label: "Automático (Juego CIA → CCI descifrado; Parche/DLC → CIA descifrado)",
        hint: "Selección automática: juego base CIA → CCI descifrado; actualizaciones/parches/DLC → CIA descifrado; .3ds/.cci → CCI descifrado.",
      },
      cia_decrypt: {
        label: "Descifrar CIA (Mantener CIA — Actualizaciones / Parches / DLC / Juegos)",
        hint: "Descifra manteniendo formato .cia, TitleVersion y ContentId exactos para instalar en Azahar/Citra.",
      },
      cia_to_decrypted_cci: {
        label: "CIA a CCI descifrado (Solo juegos base)",
        hint: "Solo para juegos base; las actualizaciones y DLC en la cola se omiten automáticamente.",
      },
      cia_to_cci: {
        label: "CIA a CCI (Descifra primero si está cifrado)",
        hint: "Convierte CIA a CCI descifrando automáticamente si es necesario.",
      },
      cci_to_cia: {
        label: "CCI a CIA (Descifra primero si está cifrado)",
        hint: "Convierte CCI/3DS a CIA descifrando automáticamente si es necesario.",
      },
      cci_decrypt: {
        label: "Descifrar CCI / 3DS (Salida CCI descifrado)",
        hint: "Descifra imágenes .cci o .3ds cifradas en archivos .cci descifrados.",
      },
    },
    kinds: {
      game: "Juego base",
      patch: "Act. / Parche",
      dlc: "DLC",
      demo: "Demo",
      system: "Sistema",
      twl: "TWL / DSi",
      unknown: "ROM 3DS",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) Procesando: ${n}`,
      decryptingCia: (k) => `Descifrando particiones NCCH (${k})…`,
      repackingCia: (vs, vi) => `Reempaquetando CIA descifrado (v${vs} / ${vi})…`,
      decryptingTwl: "Extrayendo contenido TWL/DSi y reempaquetando CIA descifrado…",
      decryptingNcsd: "Descifrando particiones 3DS/CCI…",
      packingCci: "Empaquetando CCI descifrado…",
      convertingCiaToCci: "Convirtiendo CIA descifrado a CCI…",
      convertingCciToCia: "Convirtiendo CCI descifrado a CIA…",
      onlyCiaSkipped: "Este modo solo aplica a archivos .cia, omitido.",
      onlyCciSkipped: "Este modo solo aplica a archivos .cci/.3ds, omitido.",
      ciaAlreadyDecrypted: "Este CIA ya está descifrado, omitido.",
      cciAlreadyDecrypted: "Este CCI/3DS ya está descifrado, omitido.",
      unsupportedCciKind: (k, tid) =>
        `${k} (${tid}) no se puede convertir a CCI. Usa «Descifrar CIA» o «Automático».`,
      outputDecryptedCia: (p) => `CIA descifrado guardado: ${p}`,
      outputCci: (p) => `Convertido a CCI: ${p}`,
      outputDecryptedCci: (p) => `CCI descifrado guardado: ${p}`,
      outputCia: (p) => `CIA guardado: ${p}`,
    },
  },

  pt: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "Conversor e Descriptografador ROM",
    checkTools: "Verificar ferramentas",
    previewNotice: "Modo prévia: executando fora do Tauri com dados de exemplo.",
    queueGroupTitle: "Fila de arquivos (arraste arquivos ou pastas .cia / .cci / .3ds)",
    addFiles: "Arquivos…",
    addFolder: "Pasta…",
    clearList: "Limpar",
    queueEmpty: "Nenhum arquivo. Clique acima ou arraste ROMs para esta janela.",
    queueCountZero: "0 arquivos",
    queueSummary: (t, e) => `${t} arquivo(s) (${e} criptografado(s))`,
    colName: "Arquivo",
    colKind: "Tipo",
    colIdVer: "Title ID / Versão",
    colState: "Status",
    colSize: "Tamanho",
    colAction: "Ação",
    remove: "Remover",
    stateEncrypted: "Criptogr.",
    stateDecrypted: "Descript.",
    stateInvalid: "Inválido",
    parseErrorFallback: "Falha ao analisar",
    optionsGroupTitle: "Conversão e saída",
    modeLabel: "Modo:",
    outputDirLabel: "Saída:",
    outputDirPlaceholder: "Deixe em branco para salvar junto ao arquivo original (originais intactos)",
    browse: "Procurar…",
    sameDir: "Pasta origem",
    startBtn: "Iniciar",
    openOutputBtn: "Abrir saída",
    logGroupTitle: "Log",
    logHint: "Toda descriptografia ocorre em pastas temporárias; os arquivos originais nunca são alterados.",
    clearLog: "Limpar",
    statusReady: "Pronto",
    statusScanning: "Verificando arquivos…",
    statusAdded: (n) => `${n} arquivo(s) adicionado(s), pronto`,
    statusNoNewFiles: "Nenhum arquivo novo encontrado",
    statusParseFailed: "Falha na análise",
    statusPreparing: (t) => `Preparando ${t} arquivo(s)…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t}): ${f}`,
    statusFinished: (ok, sk, fl) => `Concluído: ${ok} ok, ${sk} ignorados, ${fl} falhas`,
    statusRunError: "Erro na execução",
    toolsChecking: "Ferramentas: verificando…",
    toolsReady: (p) => `Ferramentas prontas (${p})`,
    toolsMissing: (m) => `Faltando: ${m}`,
    toolsFoundFallback: "Encontrado",
    seeddbMissing: "Não encontrado (opcional)",
    dialogPickFilesTitle: "Selecionar ROMs / patches 3DS",
    dialogFilterRom: "Arquivos ROM 3DS",
    dialogPickFolderTitle: "Selecionar pasta com ROMs 3DS",
    dialogPickOutputTitle: "Selecionar pasta de saída",
    logLevel: { info: "INFO", warn: "AVISO", error: "ERRO", success: "OK" },
    logStartupReady: "Pronto. Arraste arquivos ou pastas .cia / .cci / .3ds para começar.",
    logScanningPaths: (n) => `Analisando ${n} caminho(s)…`,
    logAddedToQueue: (n) => `${n} arquivo(s) ROM adicionado(s) à fila.`,
    logNoNewRoms: "Nenhum novo arquivo .cia / .cci / .3ds encontrado.",
    logParseFailed: (e) => `Erro ao analisar arquivos: ${e}`,
    logToolsMissing: (h) => `Ferramentas ausentes. ${h}`,
    logToolsCheckFailed: (e) => `Falha ao verificar ferramentas: ${e}`,
    logBatchStart: (t, m) => `Iniciando lote (${t} item(ns), modo: ${m})`,
    logBatchDone: (ok, sk, fl) => `Finalizado — ${ok} OK / ${sk} ignorados / ${fl} falhas`,
    logBatchError: (e) => `Erro no lote: ${e}`,
    stageProcessing: "Processando",
    stageDone: "Concluído",
    modes: {
      smart_auto: {
        label: "Automático (Jogo CIA → CCI descript.; Patch/DLC → manter CIA descript.)",
        hint: "Roteamento automático: jogo base CIA → CCI descriptografado; patches/updates/DLC → CIA descriptografado; .3ds/.cci → CCI descriptografado.",
      },
      cia_decrypt: {
        label: "Descriptografar CIA (Manter CIA — Updates / Patches / DLC / Jogos)",
        hint: "Descriptografa mantendo o formato .cia, TitleVersion e ContentId originais para Azahar/Citra.",
      },
      cia_to_decrypted_cci: {
        label: "CIA para CCI descriptografado (Apenas jogos base)",
        hint: "Apenas para jogos base; atualizações e DLCs na fila são ignorados automaticamente.",
      },
      cia_to_cci: {
        label: "CIA para CCI (Descriptografa antes se necessário)",
        hint: "Converte CIA em CCI, descriptografando antes automaticamente quando necessário.",
      },
      cci_to_cia: {
        label: "CCI para CIA (Descriptografa antes se necessário)",
        hint: "Converte CCI/3DS em CIA, descriptografando antes automaticamente quando necessário.",
      },
      cci_decrypt: {
        label: "Descriptografar CCI / 3DS (Saída CCI descriptografado)",
        hint: "Descriptografa imagens .cci ou .3ds criptografadas para .cci descriptografado.",
      },
    },
    kinds: {
      game: "Jogo base",
      patch: "Update / Patch",
      dlc: "DLC",
      demo: "Demo",
      system: "Sistema",
      twl: "TWL / DSi",
      unknown: "ROM 3DS",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) Processando: ${n}`,
      decryptingCia: (k) => `Descriptografando partições NCCH (${k})…`,
      repackingCia: (vs, vi) => `Reempacotando CIA descriptografado (v${vs} / ${vi})…`,
      decryptingTwl: "Extraindo conteúdo TWL/DSi e criando CIA descriptografado…",
      decryptingNcsd: "Descriptografando partições 3DS/CCI…",
      packingCci: "Empacotando CCI descriptografado…",
      convertingCiaToCci: "Convertendo CIA descriptografado para CCI…",
      convertingCciToCia: "Convertendo CCI descriptografado para CIA…",
      onlyCiaSkipped: "Este modo aplica-se apenas a arquivos .cia, ignorado.",
      onlyCciSkipped: "Este modo aplica-se apenas a arquivos .cci/.3ds, ignorado.",
      ciaAlreadyDecrypted: "Este CIA já está descriptografado, ignorado.",
      cciAlreadyDecrypted: "Este CCI/3DS já está descriptografado, ignorado.",
      unsupportedCciKind: (k, tid) =>
        `${k} (${tid}) não pode ser convertido para CCI. Use «Descriptografar CIA» ou «Automático».`,
      outputDecryptedCia: (p) => `CIA descriptografado salvo: ${p}`,
      outputCci: (p) => `Convertido para CCI: ${p}`,
      outputDecryptedCci: (p) => `CCI descriptografado salvo: ${p}`,
      outputCia: (p) => `CIA salvo: ${p}`,
    },
  },

  ru: {
    docTitle: "3DS ROM Toolbox",
    appTitle: "Конвертер и дешифратор ROM",
    checkTools: "Проверить утилиты",
    previewNotice: "Режим предпросмотра: запущено вне Tauri с тестовыми данными.",
    queueGroupTitle: "Очередь файлов (перетащите .cia / .cci / .3ds файлы или папки)",
    addFiles: "Файлы…",
    addFolder: "Папка…",
    clearList: "Очистить",
    queueEmpty: "Файлов нет. Нажмите кнопку выше или перетащите ROM-файлы в это окно.",
    queueCountZero: "0 файлов",
    queueSummary: (t, e) => `Всего ${t} (зашифр.: ${e})`,
    colName: "Имя файла",
    colKind: "Тип",
    colIdVer: "Title ID / Версия",
    colState: "Статус",
    colSize: "Размер",
    colAction: "Действ.",
    remove: "Убрать",
    stateEncrypted: "Зашифр.",
    stateDecrypted: "Расшифр.",
    stateInvalid: "Ошибка",
    parseErrorFallback: "Не удалось прочитать",
    optionsGroupTitle: "Параметры конвертации и вывода",
    modeLabel: "Режим:",
    outputDirLabel: "Папка вывода:",
    outputDirPlaceholder: "Оставьте пустым для сохранения рядом с исходными файлами",
    browse: "Обзор…",
    sameDir: "Папка исходн.",
    startBtn: "Начать",
    openOutputBtn: "Открыть папку",
    logGroupTitle: "Журнал",
    logHint: "Расшифровка выполняется во временной папке; исходные файлы не изменяются.",
    clearLog: "Очистить",
    statusReady: "Готово",
    statusScanning: "Сканирование файлов…",
    statusAdded: (n) => `Добавлено файлов: ${n}, готово`,
    statusNoNewFiles: "Новых файлов не найдено",
    statusParseFailed: "Ошибка анализа",
    statusPreparing: (t) => `Подготовка ${t} файл(ов)…`,
    statusProgress: (s, c, t, f) => `${s} (${c}/${t}): ${f}`,
    statusFinished: (ok, sk, fl) => `Готово: успешно ${ok}, пропущено ${sk}, ошибок ${fl}`,
    statusRunError: "Ошибка выполнения",
    toolsChecking: "Утилиты: проверка…",
    toolsReady: (p) => `Утилиты готовы (${p})`,
    toolsMissing: (m) => `Не найдены: ${m}`,
    toolsFoundFallback: "Найдено",
    seeddbMissing: "Не найден (необязательно)",
    dialogPickFilesTitle: "Выбрать файлы 3DS ROM / патчей",
    dialogFilterRom: "Файлы 3DS ROM",
    dialogPickFolderTitle: "Выбрать папку с 3DS ROM",
    dialogPickOutputTitle: "Выбрать папку вывода",
    logLevel: { info: "ИНФО", warn: "ПРЕД", error: "ОШИБКА", success: "ГОТОВО" },
    logStartupReady: "Готово. Перетащите файлы или папки .cia / .cci / .3ds для начала работы.",
    logScanningPaths: (n) => `Сканирование путей (${n})…`,
    logAddedToQueue: (n) => `Добавлено в очередь ROM-файлов: ${n}.`,
    logNoNewRoms: "Новые файлы .cia / .cci / .3ds не найдены.",
    logParseFailed: (e) => `Ошибка анализа файлов: ${e}`,
    logToolsMissing: (h) => `Отсутствуют необходимые утилиты. ${h}`,
    logToolsCheckFailed: (e) => `Не удалось проверить утилиты: ${e}`,
    logBatchStart: (t, m) => `Запуск обработки (файлов: ${t}, режим: ${m})`,
    logBatchDone: (ok, sk, fl) => `Завершено — успешно ${ok} / пропущено ${sk} / ошибок ${fl}`,
    logBatchError: (e) => `Ошибка пакетной обработки: ${e}`,
    stageProcessing: "Обработка",
    stageDone: "Готово",
    modes: {
      smart_auto: {
        label: "Авто (Игра CIA → расшифр. CCI; Патч/DLC → расшифр. CIA)",
        hint: "Автовыбор: основная игра CIA → расшифр. CCI; обновления/патчи/DLC → расшифр. CIA; .3ds/.cci → расшифр. CCI.",
      },
      cia_decrypt: {
        label: "Расшифровать CIA (Сохранить CIA — патчи / обновления / DLC / игры)",
        hint: "Расшифровывает с сохранением формата .cia, TitleVersion и ContentId для установки в Azahar/Citra.",
      },
      cia_to_decrypted_cci: {
        label: "CIA → расшифр. CCI (только основные игры)",
        hint: "Только для основных игр; обновления и DLC в очереди автоматически пропускаются.",
      },
      cia_to_cci: {
        label: "CIA → CCI (авторасшифровка при необходимости)",
        hint: "Конвертирует CIA в CCI, предварительно расшифровывая зашифрованный файл.",
      },
      cci_to_cia: {
        label: "CCI → CIA (авторасшифровка при необходимости)",
        hint: "Конвертирует CCI/3DS в CIA, предварительно расшифровывая при необходимости.",
      },
      cci_decrypt: {
        label: "Расшифровать CCI / 3DS (Вывод: расшифр. CCI)",
        hint: "Расшифровывает зашифрованные образы картриджей .cci или .3ds в расшифрованный .cci.",
      },
    },
    kinds: {
      game: "Игра",
      patch: "Патч / Обновл.",
      dlc: "DLC",
      demo: "Демо",
      system: "Система",
      twl: "TWL / DSi",
      unknown: "3DS ROM",
    },
    backend: {
      itemStart: (i, t, n) => `(${i}/${t}) Обработка: ${n}`,
      decryptingCia: (k) => `Расшифровка разделов NCCH (${k})…`,
      repackingCia: (vs, vi) => `Перепаковка расшифрованного CIA (v${vs} / ${vi})…`,
      decryptingTwl: "Извлечение TWL/DSi и перепаковка расшифрованного CIA…",
      decryptingNcsd: "Расшифровка разделов 3DS/CCI…",
      packingCci: "Упаковка расшифрованного CCI…",
      convertingCiaToCci: "Конвертация расшифрованного CIA в CCI…",
      convertingCciToCia: "Конвертация расшифрованного CCI в CIA…",
      onlyCiaSkipped: "Этот режим работает только с .cia, пропущено.",
      onlyCciSkipped: "Этот режим работает только с .cci/.3ds, пропущено.",
      ciaAlreadyDecrypted: "Этот CIA уже расшифрован, пропущено.",
      cciAlreadyDecrypted: "Этот CCI/3DS уже расшифрован, пропущено.",
      unsupportedCciKind: (k, tid) =>
        `${k} (${tid}) нельзя конвертировать в CCI. Используйте «Расшифровать CIA» или «Авто».`,
      outputDecryptedCia: (p) => `Сохранён расшифрованный CIA: ${p}`,
      outputCci: (p) => `Конвертировано в CCI: ${p}`,
      outputDecryptedCci: (p) => `Сохранён расшифрованный CCI: ${p}`,
      outputCia: (p) => `Сохранён CIA: ${p}`,
    },
  },
};

const STORAGE_KEY = "3ds-rom-toolbox-locale";

export function detectInitialLocale(): LocaleCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved in TRANSLATIONS) {
      return saved as LocaleCode;
    }
  } catch {
    // ignore storage errors
  }

  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("zh")) {
    if (nav.includes("tw") || nav.includes("hk") || nav.includes("mo") || nav.includes("hant")) {
      return "zh-TW";
    }
    return "zh-CN";
  }
  if (nav.startsWith("ja")) return "ja";
  if (nav.startsWith("de")) return "de";
  if (nav.startsWith("fr")) return "fr";
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("pt")) return "pt";
  if (nav.startsWith("ru")) return "ru";
  return "en";
}

export function saveLocale(locale: LocaleCode): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export function formatBackendLog(
  msg: Messages,
  code: string | null | undefined,
  params: string[] | undefined,
  fallback: string,
): string {
  const p = params ?? [];
  const kindLabel = (k: string) => msg.kinds[(k as RomKind) in msg.kinds ? (k as RomKind) : "unknown"];
  switch (code) {
    case "item_start":
      return msg.backend.itemStart(p[0] ?? "", p[1] ?? "", p[2] ?? "");
    case "decrypting_cia":
      return msg.backend.decryptingCia(kindLabel(p[0] ?? "unknown"));
    case "repacking_cia":
      return msg.backend.repackingCia(p[0] ?? "0.0.0", p[1] ?? "0");
    case "decrypting_twl":
      return msg.backend.decryptingTwl;
    case "decrypting_ncsd":
      return msg.backend.decryptingNcsd;
    case "packing_cci":
      return msg.backend.packingCci;
    case "converting_cia_to_cci":
      return msg.backend.convertingCiaToCci;
    case "converting_cci_to_cia":
      return msg.backend.convertingCciToCia;
    case "only_cia_skipped":
      return `${p[0] ?? ""} — ${msg.backend.onlyCiaSkipped}`;
    case "only_cci_skipped":
      return `${p[0] ?? ""} — ${msg.backend.onlyCciSkipped}`;
    case "cia_already_decrypted":
      return `${p[0] ?? ""} — ${msg.backend.ciaAlreadyDecrypted}`;
    case "cci_already_decrypted":
      return `${p[0] ?? ""} — ${msg.backend.cciAlreadyDecrypted}`;
    case "unsupported_cci_kind":
      return `${p[0] ?? ""} — ${msg.backend.unsupportedCciKind(kindLabel(p[1] ?? "unknown"), p[2] ?? "")}`;
    case "output_decrypted_cia":
      return `${p[0] ?? ""} — ${msg.backend.outputDecryptedCia(p[1] ?? "")}`;
    case "output_cci":
      return `${p[0] ?? ""} — ${msg.backend.outputCci(p[1] ?? "")}`;
    case "output_decrypted_cci":
      return `${p[0] ?? ""} — ${msg.backend.outputDecryptedCci(p[1] ?? "")}`;
    case "output_cia":
      return `${p[0] ?? ""} — ${msg.backend.outputCia(p[1] ?? "")}`;
    default:
      return fallback;
  }
}
