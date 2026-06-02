#!/bin/bash
# XMAN Recon - Manual Extract (手動處理後擷取)

set -e

echo "📥 從當前頁面擷取推文..."

# 假設用戶已手動處理完 Retry，直接擷取
agent-browser eval "
  Array.from(document.querySelectorAll('[data-testid=\"tweet\"]')).map(tweet => {
    const textEl = tweet.querySelector('[data-testid=\"tweetText\"]');
    const authorEl = tweet.querySelector('[data-testid=\"User-Name\"]');
    const linkEl = tweet.querySelector('a[href*=\"/status/\"]');
    const timeEl = tweet.querySelector('time');
    
    return {
      author: authorEl?.textContent?.trim() || 'Unknown',
      text: textEl?.textContent?.trim() || '',
      time: timeEl?.getAttribute('datetime') || '',
      url: linkEl ? 'https://x.com' + linkEl.getAttribute('href') : ''
    };
  }).filter(t => t.text && t.url);
" > /tmp/xman-recon-raw.json

agent-browser close

COUNT=$(cat /tmp/xman-recon-raw.json | grep -c "author" || echo "0")
echo "✅ 擷取完成：$COUNT 則推文"
echo "📄 結果檔案：/tmp/xman-recon-raw.json"

# 顯示前 3 則
echo ""
echo "📋 預覽（前 3 則）："
cat /tmp/xman-recon-raw.json | head -20
