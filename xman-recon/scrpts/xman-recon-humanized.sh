#!/bin/bash
# XMAN Recon - Humanized Version (繞過 X.com 風控)

set -e

# 檢查 jq 是否可用
if ! command -v jq &> /dev/null; then
    # 檢查是否已安裝但不在 PATH 中
    if [ -x "$HOME/.openclaw/bin/jq" ]; then
        echo "⚠️  偵測到 jq 已安裝於 ~/.openclaw/bin，但不在 PATH 中"
        echo "💡 已透過 OpenClaw pathPrepend 機制自動設定 PATH"
        export PATH="$HOME/.openclaw/bin:$PATH"
    else
        echo "⚠️  未找到 jq，正在自動安裝到 ~/.openclaw/bin ..."
        mkdir -p ~/.openclaw/bin
        curl -sL https://github.com/jqlang/jq/releases/download/jq-1.7.1/jq-linux-amd64 -o ~/.openclaw/bin/jq
        chmod +x ~/.openclaw/bin/jq
        export PATH="$HOME/.openclaw/bin:$PATH"
        echo "✅ jq 已安裝完成"
    fi
fi

# 檢查 agent-browser 依賴
if ! command -v agent-browser &> /dev/null; then
    echo "❌ 錯誤：缺少 agent-browser 指令"
    echo "請確認 agent-browser skill 已安裝"
    exit 1
fi

# 載入日誌系統
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/xman-logger.sh"

SCRIPT_NAME="xman-recon-humanized"
log_info "[$SCRIPT_NAME] 開始執行 XMAN 人性化偵察模式"

echo "🕵️ XMAN 人性化偵察模式..."

# 關閉舊 session
log_debug "關閉舊 session"
agent-browser close 2>/dev/null || true

# 步驟 1：Session 預熱檢查
echo "🔥 步驟 1/3：Session 預熱檢查..."
log_info "[$SCRIPT_NAME] 步驟 1/3：Session 預熱檢查"
agent-browser -p agentcore open https://x.com/home
agent-browser wait 3000

# 檢查是否有錯誤頁面
ERROR_CHECK=$(agent-browser eval "document.body.textContent.includes('Something went wrong') || document.body.textContent.includes('Try again')" 2>/dev/null || echo "false")

if [ "$ERROR_CHECK" = "true" ]; then
    log_error_with_context "X_COM_BLOCKED" "偵測到 X.com 攔截（Session 已冷卻）" "$SCRIPT_NAME"
    echo "❌ 偵測到 X.com 攔截（Session 已冷卻）"
    echo ""
    echo "📋 需要手動重新驗證："
    echo "   1. 開啟 AWS Console 的 Live View"
    echo "   2. 點擊頁面上的 'Retry' 按鈕"
    echo "   3. 成功看到推文後，停留 1-2 分鐘"
    echo "   4. 完成後回到 Telegram，再次執行 SUMMARIZE_X"
    echo ""
    echo "💡 這個步驟只需要在 Session 冷卻後執行一次"
    echo "   之後的偵察都會自動進行"
    agent-browser close
    exit 1
fi

echo "✅ Session 正常"
log_info "[$SCRIPT_NAME] Session 狀態正常"

# 步驟 2：預熱動作（模擬真人）
echo "🔥 步驟 2/3：預熱 Session..."
log_info "[$SCRIPT_NAME] 步驟 2/3：預熱 Session"
agent-browser scroll down 300
agent-browser wait 1500
agent-browser scroll down 300
agent-browser wait 1500

# 步驟 3：分批滾動偵察（4 批，每批 20 次）
echo "📜 步驟 3/3：開始分批滾動偵察..."
log_info "[$SCRIPT_NAME] 步驟 3/3：分批滾動偵察（4 批 x 20 次）"

# 初始化結果檔案
echo "[]" > /tmp/xman-recon-raw.json

EXTRACT_JS='
  Array.from(document.querySelectorAll("[data-testid=\"tweet\"]")).map(tweet => {
    const textEl = tweet.querySelector("[data-testid=\"tweetText\"]");
    const authorEl = tweet.querySelector("[data-testid=\"User-Name\"]");
    const linkEl = tweet.querySelector("a[href*=\"/status/\"]");
    const timeEl = tweet.querySelector("time");
    
    return {
      author: authorEl?.textContent?.trim() || "Unknown",
      text: textEl?.textContent?.trim() || "",
      time: timeEl?.getAttribute("datetime") || "",
      url: linkEl ? "https://x.com" + linkEl.getAttribute("href") : ""
    };
  }).filter(t => t.text && t.url);
'

for batch in {1..4}; do
    echo "📦 批次 $batch/4："
    log_info "[$SCRIPT_NAME] 批次 $batch/4 開始"
    
    # 滾動 20 次
    for i in {1..20}; do
        SCROLL_DIST=$((800 + RANDOM % 400))
        agent-browser scroll down $SCROLL_DIST
        
        WAIT_TIME=$((1000 + RANDOM % 2000))
        agent-browser wait $WAIT_TIME
        
        TOTAL=$((($batch - 1) * 20 + $i))
        echo "  ↓ 滾動 $TOTAL/80 (${SCROLL_DIST}px, 等待 ${WAIT_TIME}ms)"
    done
    
    # 擷取本批推文
    echo "  📥 擷取批次 $batch 推文..."
    agent-browser eval "$EXTRACT_JS" > /tmp/xman-batch-$batch.json
    
    BATCH_COUNT=$(cat /tmp/xman-batch-$batch.json | grep -c '"author"' || echo "0")
    echo "  ✅ 批次 $batch：$BATCH_COUNT 則推文"
    log_info "[$SCRIPT_NAME] 批次 $batch 完成：$BATCH_COUNT 則推文"
done

# 合併所有批次
echo "🔗 合併所有批次..."
log_info "[$SCRIPT_NAME] 開始合併批次數據"
jq -s 'add | unique_by(.url)' /tmp/xman-batch-*.json > /tmp/xman-recon-raw.json
rm -f /tmp/xman-batch-*.json

agent-browser close

COUNT=$(cat /tmp/xman-recon-raw.json | grep -c '"author"' || echo "0")
log_info "[$SCRIPT_NAME] 擷取完成：$COUNT 則推文"
echo "✅ 完成：擷取 $COUNT 則推文"
echo "📊 結果：/tmp/xman-recon-raw.json"
