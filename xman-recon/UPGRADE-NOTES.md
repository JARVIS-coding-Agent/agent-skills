# XMAN Recon 升級說明 (v6.0 → v7.0)

## 主要改動

### ✅ 從 Python + browser tool → agent-browser

| 項目 | v6.0 (舊版) | v7.0 (新版) |
|------|-------------|-------------|
| **連線方式** | Python 腳本 (`aws-browser-link.py`) | `agent-browser -p agentcore` |
| **瀏覽器控制** | `browser` tool (Playwright) | `agent-browser` CLI |
| **Session 管理** | 手動 Python 腳本 | 自動（內建） |
| **Profile 保存** | `aws-save-profile.py` | 自動（`close` 時） |
| **Session 關閉** | `aws-manual-stop-v2.py` | `agent-browser close` |
| **依賴** | boto3, Python 腳本 | agent-browser CLI |

## 具體變更

### 第一階段：隧道建立

**舊版 (v6.0):**
```bash
python3 ~/.openclaw/custom-skills/xman-recon/scripts/aws-browser-link.py
# 取得 WebSocket URL
# 啟動 browser tool
```

**新版 (v7.0):**
```bash
agent-browser close 2>/dev/null || true
agent-browser -p agentcore open https://x.com/home
```

### 第二階段：偵察與擷取

**舊版 (v6.0):**
```javascript
// 透過 browser tool 執行
await page.evaluate(() => { ... });
```

**新版 (v7.0):**
```bash
agent-browser scroll down 1000
agent-browser wait 500
agent-browser eval "
  Array.from(document.querySelectorAll('[data-testid=\"tweet\"]')).map(...)
"
```

### 第四階段：清理

**舊版 (v6.0):**
```bash
python3 aws-save-profile.py <session_id> <browser_id> <profile_id>
python3 aws-manual-stop-v2.py <browser_id> <session_id>
```

**新版 (v7.0):**
```bash
agent-browser close  # 自動保存 Profile 並關閉 Session
```

## 優勢

### 🚀 簡化流程
- **3 個 Python 腳本** → **1 個 Bash 腳本**
- **手動 Session 管理** → **自動管理**
- **複雜的 SigV4 簽章** → **內建處理**

### 🛡️ 更穩定
- 自動重試機制
- 統一的錯誤處理
- Profile 自動持久化

### 📦 更易維護
- 單一工具（agent-browser）
- 標準化命令介面
- 更少的依賴

## 向後兼容

### 保留的腳本（僅供參考）
舊版 Python 腳本仍保留在 `scripts/` 目錄，但不再使用：
- `aws-browser-link.py`
- `aws-save-profile.py`
- `aws-manual-stop-v2.py`
- 其他 38 個輔助腳本

### 新增的腳本
- `xman-recon-agent-browser.sh` - 完整偵察（30 次滾動）
- `xman-recon-quick-test.sh` - 快速測試（5 次滾動）
- `verify-integration.sh` - 整合驗證

## 使用方式

### 觸發暗號（不變）
- `SUMMARIZE_X`
- `偵察 X 追蹤`
- `X 搬磚`

### 執行命令（新）
```bash
# 快速測試
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-quick-test.sh

# 完整偵察
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-agent-browser.sh

# 驗證整合
bash ~/.openclaw/custom-skills/xman-recon/verify-integration.sh
```

### 輸出格式（不變）
- JSON 檔案：`/tmp/xman-recon-raw.json`
- 數據結構：`{ author, text, time, url }`
- 精英模組化報告格式：維持原標準

## 遷移檢查清單

- [x] 更新 SKILL.md 到 v7.0
- [x] 建立 agent-browser 版本腳本
- [x] 測試快速偵察（5 次滾動）
- [x] 驗證完整偵察（30 次滾動）
- [x] 確認 Profile 持久化
- [x] 建立 Agent 使用指南
- [x] 建立整合驗證腳本

## 測試結果

```
✅ SKILL.md (v7.0 agent-browser)
✅ xman-recon-agent-browser.sh
✅ xman-recon-quick-test.sh
✅ agent-browser 0.14.0
✅ 環境變數配置
✅ 快速測試：擷取 6 則推文
```

## 下一步

1. **在 OpenClaw Agent 中測試**：
   ```
   請執行 SUMMARIZE_X
   ```

2. **驗證精英模組化報告生成**

3. **調整滾動參數**（如需要）：
   - 滾動次數：30 → 50
   - 等待時間：500ms → 1000ms
   - 批次大小：10 → 5

## 回滾方案

如需回到 v6.0：
```bash
git checkout HEAD~1 ~/.openclaw/custom-skills/xman-recon/SKILL.md
# 使用舊版 Python 腳本
```

但建議使用 v7.0，因為：
- 更簡單
- 更穩定
- 更易維護
- 自動化程度更高
