#!/bin/bash
# XMAN Recon - Session Warmup (Session 預熱)

set -e

echo "🔥 Session 預熱中..."

# 開啟頁面
agent-browser -p agentcore open https://x.com/home
agent-browser wait 3000

# 檢查是否被攔截
ERROR_CHECK=$(agent-browser eval "document.body.textContent.includes('Something went wrong') || document.body.textContent.includes('Try again')" 2>/dev/null || echo "false")

if [ "$ERROR_CHECK" = "true" ]; then
    echo "❌ Session 已冷卻，需要手動重新驗證"
    echo ""
    echo "🔗 請執行以下步驟："
    echo "   1. 開啟 AWS Console Live View"
    echo "   2. 點擊 'Retry' 按鈕"
    echo "   3. 看到推文後，停留 1-2 分鐘"
    echo "   4. 回到 Telegram 再次執行 SUMMARIZE_X"
    echo ""
    echo "💡 提示：這個步驟只需要在 Session 冷卻後執行一次"
    agent-browser close
    exit 1
fi

# 模擬真人行為（輕微滾動）
echo "✅ Session 正常，執行預熱動作..."
agent-browser scroll down 500
agent-browser wait 1000
agent-browser scroll down 500
agent-browser wait 1000

echo "🔥 預熱完成，Session 已激活"
agent-browser close
