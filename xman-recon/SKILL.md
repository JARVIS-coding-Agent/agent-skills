---
name: xman-recon
description: "執行 X 平台的深度情報搬磚任務 (XMAN 協議)。當用戶提到「SUMMARIZE_X」、「偵察 X 追蹤」或「X 搬磚」時觸發。此技能包含自動化滾動擷取、海量推文聚合與記者視角的深度綜述。核心目標是將數百則推文轉化為高價值的 Telegram 情報報告。"
---

# XMAN 偵察協議 (xman-recon) v7.0 (agent-browser)

## 核心暗號：SUMMARIZE_X

當此暗號觸發時，必須嚴格執行以下雲端實體化流程與「精英模組化視圖」撰稿標準。

### 1. 執行流程 (Workflow)

#### 第一階段：隧道建立與身分掛載
- **環境變數依賴**：`AGENTCORE_REGION`, `AGENTCORE_PROFILE_ID`, `AGENTCORE_BROWSER_ID`（已自動配置）。
- **連線**：使用 `agent-browser -p agentcore` 自動建立 SigV4 簽章連線並掛載持久化 Profile。
- **命令**：
  ```bash
  agent-browser close 2>/dev/null || true
  agent-browser -p agentcore open https://x.com/home
  ```

#### 第二階段：隱形偵察 (Reconnaissance)
- **目標**：`https://x.com/home` (Following 分頁)。
- **強度**：執行 **80 次** 深度滾動（已更新）。
- **人性化策略**：隨機滾動距離（800-1200px）+ 隨機等待時間（1-3秒），繞過風控。
- **實作腳本**：`~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-humanized.sh`

#### 第三階段：精英模組化撰稿 (Elite Modular Synthesis)
- **目標數量**：精選 **至少 10 則 (TOP 10)** 核心重點。
- **CRITICAL PROTOCOL**：禁止因排程或字數原因自行刪減條目。必須確保數量達到 10 則。若單則訊息過長，請務必分段發送。
- **視覺排版標準 (Mandatory)**：
    1.  **標題塊**：每則情報必須使用視覺框線包裹。
        ```text
        ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
          [情報標題 / 重點摘要]
        ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
        ```
    2.  **內容區**：2-3 句深度背景與影響解析。
    3.  **元數據區**：與內容區進行物理隔離，使用 Emoji。
        ```text
        👤 **來源**：[作者名稱]  |  🕒 **發文時間**：[時間]
        🔗 **連結**：[原始 URL]
        ---
        ```
- **情報官觀察**：報告末尾提供 1-2 則跨維度深度洞察。

#### 第四階段：戰場清理 (Cleanup)
- **強制關機**：執行 `agent-browser close` 自動保存 Profile 並銷毀 Session。
- **命令**：
  ```bash
  agent-browser close
  ```

### 2. 快速執行（一鍵偵察）

#### 方案 A：人性化自動偵察（推薦）
```bash
# 執行人性化偵察（隨機滾動間隔，繞過風控）
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-humanized.sh
```

#### 方案 B：手動協助模式（遇到攔截時）
如果遇到 "Something went wrong" 攔截：
1. 開啟 Live View 連結
2. 手動點擊 "Retry"
3. 等待 1-2 分鐘（讓 X.com 認為是正常 Session）
4. 執行擷取：
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-manual-extract.sh
```

#### 查看結果
```bash
cat /tmp/xman-recon-raw.json | head -50
```

### 3. Agent 使用方式

當收到 `SUMMARIZE_X` 暗號時：

#### 步驟 1：執行人性化偵察
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-humanized.sh
```

#### 步驟 2：處理攔截（如果發生）
如果腳本回報 "偵測到 X.com 攔截頁面"：
1. 告知用戶需要手動協助
2. 提供 Live View 連結
3. 等待用戶完成 Retry 並停留 1-2 分鐘
4. 執行手動擷取：
```bash
bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-manual-extract.sh
```

#### 步驟 3：生成報告
```bash
TWEETS=$(cat /tmp/xman-recon-raw.json)
# Agent 自動分析並按照第三階段標準撰寫報告
```

3. **生成精英模組化報告**（按照視覺排版標準）

### 4. 交付標準 (Delivery Standards)
- **智慧分段**：監控訊息長度，接近 4000 字元時**必須拆分為多則訊息**發送。
- **視覺一致性**：確保每則情報間有明確的分隔線。
- **語言**：台灣繁體中文。

### 5. 技術細節

#### 推文擷取 JavaScript（agent-browser eval）
```javascript
Array.from(document.querySelectorAll('[data-testid="tweet"]')).map(tweet => {
  const textEl = tweet.querySelector('[data-testid="tweetText"]');
  const authorEl = tweet.querySelector('[data-testid="User-Name"]');
  const timeEl = tweet.querySelector('time');
  const linkEl = tweet.querySelector('a[href*="/status/"]');
  
  return {
    author: authorEl?.textContent?.trim() || 'Unknown',
    text: textEl?.textContent?.trim() || '',
    time: timeEl?.getAttribute('datetime') || '',
    url: linkEl ? 'https://x.com' + linkEl.getAttribute('href') : ''
  };
}).filter(t => t.text && t.url);
```

#### 滾動策略
- 每次滾動 1000px
- 每次滾動後等待 500ms（避免觸發反爬）
- 分 8 批執行，每批 10 次滾動
- 每批結束後擷取一次數據

### 6. 故障排除

#### 問題：Session 超時
**解決**：減少每批滾動次數（10 → 5）或增加 `AGENTCORE_SESSION_TIMEOUT`

#### 問題：推文擷取不完整
**解決**：增加滾動後等待時間（500ms → 1000ms）

#### 問題：被導到登入頁
**解決**：確認 `AGENTCORE_PROFILE_ID` 正確且已保存登入狀態

---
**Keywords**: XMAN, SUMMARIZE_X, agent-browser, 精英模組化排版, 結構化元數據, 高規格情報
