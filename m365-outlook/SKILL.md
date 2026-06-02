---
name: m365-outlook
description: 透過 Microsoft Graph 以 Delegated OAuth（device code flow）讀取 Microsoft 365 Outlook 信件並整理摘要、依要求寄送信件、以及讀取/新增/修改/刪除行事曆事件。遵守硬性限制：郵件只讀（僅 Mail.Read），不允許任何刪除/修改信件的操作。
---

# m365-outlook 技能

## 硬性規則（必須遵守）
- **郵件只讀**：只允許 `Mail.Read` 讀取；不得呼叫任何會改動郵件狀態的 API（包含 delete / move / mark read / categories / flag）。
- **寄信獨立權限**：寄信使用 `Mail.Send`。
- **行事曆可寫**：允許 `Calendars.ReadWrite`（含刪除），但「刪除事件」預設要二次確認（除非使用者明確說可直接刪）。
- Token/Secret 一律走環境變數或本機 token 檔；禁止把任何 token/secret 寫進設定檔或回覆內容。

## 需要的環境變數
- `MS_TENANT_ID`：Directory (tenant) ID
- `MS_CLIENT_ID`：Application (client) ID
- `MS_CLIENT_SECRET`：Client secret 的 Value。若你的 Entra App 沒有啟用 Public client flows，Device Code Flow 也可能需要此值（建議放環境變數，不要貼在聊天）。

> 本 skill 預設使用 **Device Code Flow**，不需要 redirect URI，較適合 headless/遠端環境。

## Token 存放位置
- 預設：`~/.opencode/secrets/ms_graph_token.json`

## 指令（Canonical）

### 0) 登入 / 更新 token（必要時）
- `node /home/node/.opencode/skills/m365-outlook/scripts/ms_request_code.mjs` (步驟 1：獲取驗證碼)
- `node /home/node/.opencode/skills/m365-outlook/scripts/ms_complete_login.mjs` (步驟 2：完成授權並領取 token)

成功後會在 token 檔寫入：`access_token / refresh_token / expires_at`。

### 1) 列出/搜尋信件（只讀）
- `node /home/node/.opencode/skills/m365-outlook/scripts/graph_mail_list.mjs --top 20`
- 依條件過濾（可組合）：
  - `--from 2026-02-25T00:00:00Z`
  - `--to 2026-02-26T00:00:00Z`
  - `--sender someone@company.com`
  - `--subject "keyword"`

輸出：JSON（供 agent 摘要與整理），每封至少包含：`id, receivedDateTime, from, subject, webLink, bodyPreview`。

### 2) 寄信（建議預設人工確認）
- `node /home/node/.opencode/skills/m365-outlook/scripts/graph_mail_send.mjs --to a@b.com --subject "..." --text "..."`

建議流程：
1. 先由 agent 產生草稿（收件者/主旨/內文）。
2. 使用者回覆確認後才執行 send。

### 3) 行事曆 CRUD
- 列出：`node .../graph_calendar_list.mjs --from ... --to ...`
- 新增：`node .../graph_calendar_create.mjs --subject ... --start ... --end ... --tz Asia/Taipei`
- 修改：`node .../graph_calendar_update.mjs --id <eventId> [--subject ...] [--start ...] [--end ...]`
- 刪除：`node .../graph_calendar_delete.mjs --id <eventId>`（**預設需二次確認**）

## 回覆格式規範
- 只要是「信件清單/搜尋結果」或「行事曆清單」，**一律用 Markdown 表格**輸出（欄位至少含：時間/主旨/寄件者或與會者/webLink）。
- 摘要區塊建議固定：
  - 結論（3–7 點）
  - 待辦（你/對方）
  - 未決問題（需要 Allen 決策）
  - 引用（每點附 webLink）

## 失敗處理
- 若 token 過期且 refresh 失敗：提示重新執行 `ms_login_device_code.mjs`。
- 任何 401/403：回報缺少權限的 scope，並提示去 Entra 補權限後重新授權。
