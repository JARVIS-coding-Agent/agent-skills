#!/bin/bash
# XMAN Recon Quick Test (5 scrolls only)

set -e

echo "🧪 XMAN 快速測試（5 次滾動）..."

agent-browser close 2>/dev/null || true
agent-browser -p agentcore open https://x.com/home
agent-browser wait '[data-testid="tweet"]' 2>/dev/null || agent-browser wait 2000

# 滾動 5 次
for i in {1..5}; do
  agent-browser scroll down 1000 2>/dev/null
  agent-browser wait 500 2>/dev/null
done

# 擷取推文
TWEETS=$(agent-browser eval "
  Array.from(document.querySelectorAll('[data-testid=\"tweet\"]')).map(tweet => {
    const textEl = tweet.querySelector('[data-testid=\"tweetText\"]');
    const authorEl = tweet.querySelector('[data-testid=\"User-Name\"]');
    const linkEl = tweet.querySelector('a[href*=\"/status/\"]');
    
    return {
      author: authorEl?.textContent?.trim() || 'Unknown',
      text: textEl?.textContent?.trim() || '',
      url: linkEl ? 'https://x.com' + linkEl.getAttribute('href') : ''
    };
  }).filter(t => t.text && t.url);
" 2>/dev/null)

echo "$TWEETS" > /tmp/xman-recon-test.json
agent-browser close

COUNT=$(echo "$TWEETS" | jq 'length' 2>/dev/null || echo "0")
echo "✅ 測試完成：擷取 $COUNT 則推文"
echo ""
echo "$TWEETS" | jq -r '.[:3] | .[] | "[\(.author)]\n\(.text)\n---"' 2>/dev/null
