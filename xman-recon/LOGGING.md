# XMAN Recon 錯誤日誌系統

## 📋 概述

已為 xman-recon 技能新增完整的錯誤日誌機制，用於追蹤和 debug。

## 📂 日誌位置

```
~/.openclaw/custom-skills/xman-recon/logs/
├── xman-recon.log      # 所有日誌（INFO/WARN/ERROR/DEBUG）
└── xman-error.log      # 僅錯誤日誌（含詳細上下文）
```

## 🔧 使用方式

### 1. 查看日誌

```bash
# 查看最近 50 行日誌
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --all

# 只看錯誤
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --error

# 即時追蹤
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --tail

# 統計資訊
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --stats

# 清空日誌
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --clear
```

### 2. 啟用 DEBUG 模式

```bash
# 執行腳本時啟用詳細日誌
XMAN_DEBUG=1 bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-humanized.sh
```

## 📊 日誌格式

### 一般日誌
```
[2026-02-24 02:40:32] [INFO] [xman-recon-humanized] 開始執行 XMAN 人性化偵察模式
[2026-02-24 02:40:35] [WARN] [xman-recon-humanized] Session 預熱中...
[2026-02-24 02:40:40] [ERROR] [xman-recon-humanized] 偵測到 X.com 攔截
```

### 錯誤日誌（含上下文）
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
時間: 2026-02-24 02:40:40
類型: X_COM_BLOCKED
腳本: xman-recon-humanized
訊息: 偵測到 X.com 攔截（Session 已冷卻）
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 🏷️ 錯誤類型

目前定義的錯誤類型：

- `X_COM_BLOCKED` - X.com 攔截/風控
- `SESSION_TIMEOUT` - Session 超時
- `EXTRACTION_FAILED` - 推文擷取失敗
- `BROWSER_ERROR` - agent-browser 錯誤

## 🔄 整合到其他腳本

在腳本開頭加入：

```bash
#!/bin/bash
set -e

# 載入日誌系統
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/xman-logger.sh"

SCRIPT_NAME="your-script-name"
log_info "[$SCRIPT_NAME] 開始執行"

# 使用日誌函數
log_info "正常訊息"
log_warn "警告訊息"
log_error "錯誤訊息"
log_debug "除錯訊息（需要 XMAN_DEBUG=1）"

# 記錄錯誤含上下文
log_error_with_context "ERROR_TYPE" "錯誤描述" "$SCRIPT_NAME"
```

## 📈 未來改進

- [ ] 自動日誌輪替（避免檔案過大）
- [ ] 錯誤通知機制（Telegram 推送）
- [ ] 日誌分析儀表板
- [ ] 整合到其他 xman-recon 腳本

## 🎯 快速測試

```bash
# 測試日誌系統
source ~/.openclaw/custom-skills/xman-recon/scripts/xman-logger.sh
log_info "測試訊息"
log_error_with_context "TEST_ERROR" "這是測試錯誤" "test-script"

# 查看結果
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --all
```
