; Keep the Windows installer sharp on high-DPI displays instead of letting
; Windows bitmap-scale the full NSIS UI.
ManifestDPIAware true

; 安装向导默认语言：简体中文。
;
; 用 MUI_LANGUAGE 把中文放到第一位 —— electron-builder 生成的 NSIS 脚本按
; `!insertmacro MUI_LANGUAGE` 的插入顺序决定向导初始语言，因此首位即默认。
; 同时保留英文，供非中文用户切换，不剥夺其选择权。
;
; 注意：此处只设置「首次进入安装向导的语言」，不会写入任何用户级持久化配置，
; 因此不会影响安装后应用内用户自行选择的界面语言。
!macro customHeader
  !insertmacro MUI_LANGUAGE "SimpChinese"
  !insertmacro MUI_LANGUAGE "English"
!macroend

; 语言选择下拉框固定显示，允许用户改选
!macro customInit
  !define MUI_LANGDLL_ALWAYSSHOW
!macroend
