# XMAN Recon 日誌系統整合檢查清單

## ✅ 已完成

- [x] 建立統一日誌系統 (`xman-logger.sh`)
- [x] 建立日誌查看工具 (`xman-logs.sh`)
- [x] 整合到 `xman-recon-humanized.sh`
- [x] 建立說明文件 (`LOGGING.md`)
- [x] 測試日誌系統運作

## 🔄 待整合的腳本

以下腳本尚未整合日誌系統，建議依序處理：

### 高優先級
- [ ] `xman-recon-agent-browser.sh` - 主要偵察腳本
- [ ] `xman-recon-warmup.sh` - Session 預熱

### 中優先級
- [ ] `xman-recon-manual-extract.sh` - 手動擷取
- [ ] `xman-recon-quick-test.sh` - 快速測試

### 低優先級
- [ ] `verify-integration.sh` - 整合驗證

## 📝 整合步驟（範本）

對於每個腳本：

1. 在開頭加入日誌系統：
```bash
#!/bin/bash
set -e

# 載入日誌系統
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/xman-logger.sh"

SCRIPT_NAME="script-name-here"
log_info "[$SCRIPT_NAME] 開始執行"
```

2. 在關鍵步驟加入日誌：
```bash
log_info "[$SCRIPT_NAME] 執行步驟 X"
log_debug "詳細資訊（需要 XMAN_DEBUG=1）"
```

3. 在錯誤處理加入錯誤日誌：
```bash
if [ 錯誤條件 ]; then
    log_error_with_context "ERROR_TYPE" "錯誤描述" "$SCRIPT_NAME"
    echo "❌ 錯誤訊息"
    exit 1
fi
```

4. 在成功完成時記錄：
```bash
log_info "[$SCRIPT_NAME] 執行完成"
```

## 🎯 下一步建議

1. **立即執行**：整合到 `xman-recon-agent-browser.sh`（最常用）
2. **短期**：整合到其他腳本
3. **中期**：新增日誌輪替機制
4. **長期**：建立錯誤分析儀表板

## 🔍 Debug 工作流程

當遇到問題時：

1. 執行腳本（啟用 DEBUG）：
```bash
XMAN_DEBUG=1 bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-humanized.sh
```

2. 查看錯誤日誌：
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --error
```

3. 查看完整日誌：
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --all
```

4. 即時追蹤（用於長時間執行）：
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-logs.sh --tail
```

## 📊 效益評估

整合日誌系統後的預期效益：

- ✅ **可追溯性**：每次執行都有完整記錄
- ✅ **錯誤分析**：快速定位問題根源
- ✅ **效能監控**：追蹤執行時間和瓶頸
- ✅ **使用統計**：了解功能使用頻率
- ✅ **自動化 Debug**：減少手動排查時間
