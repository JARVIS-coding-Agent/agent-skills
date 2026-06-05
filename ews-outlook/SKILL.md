---
name: ews-outlook
description: 透過地端 Exchange EWS（NTLM 認證）讀取信件摘要、寄信、讀取/新增行事曆事件。適用於 sporton.com.tw 的 On-Premises Exchange Server。
---

# ews-outlook 技能

## 硬性規則
- **郵件只讀**：不得呼叫任何會改動郵件狀態的 EWS 操作（delete / move / mark read）。
- **寄信需確認**：預設先產生草稿讓使用者確認後才送出。
- **行事曆可寫**：允許新增事件，「刪除事件」需二次確認。
- 禁止把任何密碼寫進回覆內容。

## 需要的環境變數
- `EWS_URL`：EWS endpoint（預設 `https://hqe24-exsrv.sporton.com.tw/EWS/Exchange.asmx`）
- `EWS_USERNAME`：AD 帳號（如 `SPORTON\username` 或 `user@sporton.com.tw`）
- `EWS_PASSWORD`：AD 密碼
- `EWS_EMAIL`：（選用）指定信箱地址，預設同 EWS_USERNAME

## 指令

### 0) 登入（每個人只需跑一次）
```bash
node /home/node/.opencode/skills/ews-outlook/scripts/ews_login.mjs \
  --username "SPORTON\username" \
  --password "密碼" \
  --email "username@sporton.com.tw"
```
成功後帳密會存到 `~/.opencode/secrets/ews_credentials.json`，之後所有指令自動讀取，不用再輸入。

### 1) 列出/搜尋信件（只讀）
```bash
node /home/node/.opencode/skills/ews-outlook/scripts/ews_mail_list.mjs --top 10
```
可選參數：
- `--from 2026-06-01T00:00:00Z`
- `--to 2026-06-04T00:00:00Z`
- `--subject "keyword"`
- `--sender someone@company.com`

### 2) 寄信
```bash
node /home/node/.opencode/skills/ews-outlook/scripts/ews_mail_send.mjs --to a@b.com --subject "..." --body "..."
```
可選：`--cc c@d.com`

### 3) 列出行事曆
```bash
node /home/node/.opencode/skills/ews-outlook/scripts/ews_calendar_list.mjs --from 2026-06-04 --to 2026-06-05
```

### 4) 新增行事曆事件
```bash
node /home/node/.opencode/skills/ews-outlook/scripts/ews_calendar_create.mjs --subject "Meeting" --start "2026-06-05T10:00:00" --end "2026-06-05T11:00:00" --tz "Asia/Taipei"
```
可選：`--location "會議室A"` `--attendees "a@b.com,c@d.com"`

## 回覆格式規範
- 信件清單/行事曆清單一律用 Markdown 表格輸出。
- 摘要建議含：結論、待辦、未決問題、引用。

## 失敗處理
- 401：帳密錯誤或過期，提示檢查 EWS_USERNAME / EWS_PASSWORD。
- ErrorNonExistentMailbox：信箱不在此 server，提示確認 EWS_URL 或 EWS_EMAIL。
- 連線逾時：提示確認 EWS_URL 或網路。
