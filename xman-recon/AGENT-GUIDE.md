# XMAN Recon - Agent 使用指南

## 快速開始

### 觸發暗號
當用戶說出以下任一關鍵字時，執行 XMAN 偵察協議：
- `SUMMARIZE_X`
- `偵察 X 追蹤`
- `X 搬磚`
- `X 情報`

### 執行流程

#### 1. 快速測試（5 次滾動）
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-quick-test.sh
```

#### 2. 完整偵察（80 次滾動）
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-agent-browser.sh
```

#### 3. 讀取結果
```bash
# 完整 JSON
cat /tmp/xman-recon-raw.json

# 前 10 則（格式化）
cat /tmp/xman-recon-raw.json | jq -r '.[:10] | .[] | "[\(.author)]\n\(.text)\n🔗 \(.url)\n---"'

# 統計
cat /tmp/xman-recon-raw.json | jq 'length'
```

## Agent Prompt 範例

### 範例 1：基本偵察
**User:** `SUMMARIZE_X`

**Agent 執行：**
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-agent-browser.sh
TWEETS=$(cat /tmp/xman-recon-raw.json)
# 分析並生成精英模組化報告
```

### 範例 2：快速測試
**User:** `快速測試 X 偵察`

**Agent 執行：**
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-quick-test.sh
cat /tmp/xman-recon-test.json | jq -r '.[:5] | .[] | "[\(.author)]\n\(.text)\n---"'
```

## 精英模組化報告範本

根據擷取的推文數據，生成以下格式的報告：

```
🦞 XMAN 情報日報 - [日期]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  [情報 1 標題 / 重點摘要]
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

[2-3 句深度背景與影響解析]

👤 **來源**：[作者名稱]  |  🕒 **發文時間**：[時間]
🔗 **連結**：[原始 URL]
---

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  [情報 2 標題 / 重點摘要]
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

[2-3 句深度背景與影響解析]

👤 **來源**：[作者名稱]  |  🕒 **發文時間**：[時間]
🔗 **連結**：[原始 URL]
---

[... 至少 10 則 ...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 情報官觀察

[1-2 則跨維度深度洞察]
```

## 重要規則

### ✅ 必須遵守
1. **數量保證**：至少 10 則情報，不得刪減
2. **視覺排版**：使用框線、Emoji、分隔線
3. **智慧分段**：接近 4000 字元時拆分訊息
4. **語言**：台灣繁體中文

### ❌ 禁止行為
1. 因字數限制自行刪減條目
2. 省略元數據區（來源、時間、連結）
3. 使用簡體中文或英文（除非原文如此）

## 技術細節

### 數據結構
```json
[
  {
    "author": "作者名稱",
    "text": "推文內容",
    "time": "2026-02-24T01:00:00.000Z",
    "url": "https://x.com/user/status/123456"
  }
]
```

### 滾動策略
- 總滾動次數：80 次
- 分批執行：8 批，每批 10 次
- 每次滾動：1000px
- 滾動間隔：500ms

### Session 管理
- 自動建立：`agent-browser -p agentcore open`
- 自動保存：`agent-browser close`（Profile 自動持久化）
- 超時設定：3600 秒（1 小時）

## 故障排除

### 問題：擷取推文數量少於預期
**原因**：滾動速度太快或頁面載入慢
**解決**：
```bash
# 修改腳本中的等待時間
agent-browser wait 500  →  agent-browser wait 1000
```

### 問題：Session 超時
**原因**：30 次滾動耗時過長
**解決**：
```bash
# 減少滾動次數或增加 timeout
export AGENTCORE_SESSION_TIMEOUT=7200  # 2 小時
```

### 問題：推文內容為空
**原因**：X.com 頁面結構變更
**解決**：檢查 selector 是否正確
```bash
agent-browser snapshot --interactive | grep tweet
```

## 進階用法

### 自訂滾動次數
```bash
# 修改腳本變數
TOTAL_SCROLLS=80  # 預設 80
BATCH_SIZE=10     # 預設 10
```

### 過濾特定作者
```bash
cat /tmp/xman-recon-raw.json | jq '[.[] | select(.author | contains("Anthropic"))]'
```

### 按時間排序
```bash
cat /tmp/xman-recon-raw.json | jq 'sort_by(.time) | reverse'
```

## 相關文件

- Skill 文件：`~/.openclaw/custom-skills/xman-recon/SKILL.md`
- 完整腳本：`~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-agent-browser.sh`
- 快速測試：`~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-quick-test.sh`
- agent-browser 文件：`~/.openclaw/workspace/skills/x-browser/SKILL.md`
