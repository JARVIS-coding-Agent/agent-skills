#!/bin/bash
# XMAN Recon Script (agent-browser version)
# 執行 X.com 深度偵察並擷取推文數據

set -e

echo "🦞 XMAN 偵察協議 v7.0 (agent-browser)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 清理舊 session
echo "🧹 清理舊 session..."
agent-browser close 2>/dev/null || true
sleep 1

# 開啟 X.com Home
echo "🔗 建立隧道並掛載 Profile..."
agent-browser -p agentcore open https://x.com/home

# 等待頁面載入
echo "⏳ 等待頁面載入..."
agent-browser wait '[data-testid="tweet"]' 2>/dev/null || agent-browser wait 3000

# 初始化數據
TWEETS_JSON="[]"
TOTAL_SCROLLS=80
BATCH_SIZE=10
BATCHES=$((TOTAL_SCROLLS / BATCH_SIZE))

echo "📡 開始偵察（$TOTAL_SCROLLS 次滾動，分 $BATCHES 批）..."

for BATCH in $(seq 1 $BATCHES); do
  echo "  📦 批次 $BATCH/$BATCHES..."
  
  # 滾動 BATCH_SIZE 次
  for i in $(seq 1 $BATCH_SIZE); do
    agent-browser scroll down 1000 2>/dev/null || true
    agent-browser wait 500 2>/dev/null || true
  done
  
  # 擷取當前可見推文
  echo "    🔍 擷取數據..."
  BATCH_DATA=$(agent-browser eval "
    Array.from(document.querySelectorAll('article[data-testid=\"tweet\"]')).map(tweet => {
      const textEl = tweet.querySelector('[data-testid=\"tweetText\"]') || tweet.querySelector('div[lang]');
      const authorEl = tweet.querySelector('[data-testid=\"User-Name\"] span') || tweet.querySelector('div[dir=\"ltr\"] span');
      const timeEl = tweet.querySelector('time');
      const linkEl = Array.from(tweet.querySelectorAll('a')).find(a => a.href.includes('/status/'));
      
      const text = textEl?.textContent?.trim() || '';
      const url = linkEl?.href || '';
      
      return {
        author: authorEl?.textContent?.trim() || 'Unknown',
        text: text,
        time: timeEl?.getAttribute('datetime') || timeEl?.textContent || '',
        url: url
      };
    }).filter(t => t.text && t.url && t.url.includes('/status/'));
  " 2>/dev/null | jq -c . 2>/dev/null || echo "[]")
  
  # 合併到總數據（去重）
  TWEETS_JSON=$(echo "$TWEETS_JSON" "$BATCH_DATA" | jq -s 'add | unique_by(.url)' 2>/dev/null || echo "$TWEETS_JSON")
  
  CURRENT_COUNT=$(echo "$TWEETS_JSON" | jq 'length' 2>/dev/null || echo "0")
  echo "    ✓ 當前累計：$CURRENT_COUNT 則推文"
done

# 保存到臨時檔案
OUTPUT_FILE="/tmp/xman-recon-raw.json"
echo "$TWEETS_JSON" > "$OUTPUT_FILE"

FINAL_COUNT=$(echo "$TWEETS_JSON" | jq 'length' 2>/dev/null || echo "0")
echo ""
echo "✅ 偵察完成！"
echo "   📊 擷取推文：$FINAL_COUNT 則"
echo "   💾 保存位置：$OUTPUT_FILE"

# 關閉 session
echo "🔒 關閉隧道並保存 Profile..."
agent-browser close

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎯 下一步：執行精英模組化撰稿（第三階段）"
echo ""
echo "快速預覽前 5 則："
echo "$TWEETS_JSON" | jq -r '.[:5] | .[] | "[\(.author)]\n\(.text)\n🔗 \(.url)\n---"' 2>/dev/null || cat "$OUTPUT_FILE"
