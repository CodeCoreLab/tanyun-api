; Keep the Windows installer sharp on high-DPI displays instead of letting
; Windows bitmap-scale the full NSIS UI.
ManifestDPIAware true

; 安装向导默认语言由 electron-builder-config.js 的 nsis.installerLanguages 决定
; （数组首位即默认语言），本文件不参与语言设置。
;
; 为什么不能在这里插 MUI_LANGUAGE：
;   electron-builder 生成的脚本顺序是
;     !include assistedInstaller.nsh（内含全部 MUI_PAGE_*）
;     !insertmacro addLangs          ← 官方在这里展开 MUI_LANGUAGE
;     !insertmacro customHeader      ← 我们的宏，在 addLangs 之后
;   MUI_LANGUAGE 内部调 MUI_LANGUAGEEX 展开语言文件，必须在 MUI 页面宏之后且
;   只能展开一次。再插一次会重复展开并触发 makensis 报
;   "Error in macro MUI_LANGUAGEEX on macroline 13" 直接中止打包。

!macro customInit
  ; 预留钩子：当前无额外初始化动作。
  ; 若要让用户每次显式选语言，改配置 nsis.displayLanguageSelector: true，
  ; 不要在这里加 MUI_LANGDLL_ALWAYSSHOW —— 那个 define 必须早于 MUI 页面宏。
!macroend
