#!/bin/bash
# XMAN Recon 整合驗證

echo "🔍 驗證 XMAN Recon (agent-browser 版本)..."
echo ""

# 1. 檢查 Skill 文件
echo "1️⃣ 檢查 Skill 文件..."
if [ -f ~/.openclaw/custom-skills/xman-recon/SKILL.md ]; then
    VERSION=$(grep "v7.0" ~/.openclaw/custom-skills/xman-recon/SKILL.md)
    if [ -n "$VERSION" ]; then
        echo "   ✅ SKILL.md (v7.0 agent-browser)"
    else
        echo "   ⚠️  SKILL.md 存在但版本可能不正確"
    fi
else
    echo "   ❌ SKILL.md 不存在"
    exit 1
fi

# 2. 檢查腳本
echo "2️⃣ 檢查執行腳本..."
SCRIPTS=(
    "xman-recon-agent-browser.sh"
    "xman-recon-quick-test.sh"
)

for SCRIPT in "${SCRIPTS[@]}"; do
    SCRIPT_PATH=~/.openclaw/custom-skills/xman-recon/scripts/$SCRIPT
    if [ -x "$SCRIPT_PATH" ]; then
        echo "   ✅ $SCRIPT"
    else
        echo "   ❌ $SCRIPT 不存在或無執行權限"
        exit 1
    fi
done

# 3. 檢查 agent-browser
echo "3️⃣ 檢查 agent-browser..."
if command -v agent-browser &> /dev/null; then
    VERSION=$(agent-browser --version 2>&1)
    echo "   ✅ $VERSION"
else
    echo "   ❌ agent-browser 未安裝"
    exit 1
fi

# 4. 檢查環境變數
echo "4️⃣ 檢查環境變數..."
REQUIRED_VARS=(
    "AGENTCORE_REGION"
    "AGENTCORE_PROFILE_ID"
    "AWS_ACCESS_KEY_ID"
)

for VAR in "${REQUIRED_VARS[@]}"; do
    if [ -n "${!VAR}" ]; then
        echo "   ✅ $VAR"
    else
        echo "   ❌ $VAR 未設定"
        exit 1
    fi
done

# 5. 執行快速測試
echo "5️⃣ 執行快速測試（5 次滾動）..."
if timeout 90 bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-quick-test.sh &> /tmp/xman-test.log; then
    if [ -f /tmp/xman-recon-test.json ]; then
        COUNT=$(cat /tmp/xman-recon-test.json | jq 'length' 2>/dev/null || echo "0")
        if [ "$COUNT" -gt 0 ]; then
            echo "   ✅ 測試成功：擷取 $COUNT 則推文"
        else
            echo "   ⚠️  測試完成但未擷取到推文"
        fi
    else
        echo "   ❌ 測試失敗：未生成結果檔案"
        exit 1
    fi
else
    echo "   ❌ 測試執行失敗"
    cat /tmp/xman-test.log
    exit 1
fi

echo ""
echo "✅ 所有檢查通過！"
echo ""
echo "📚 使用指南:"
echo "   - Skill 文件: ~/.openclaw/custom-skills/xman-recon/SKILL.md"
echo "   - Agent 指南: ~/.openclaw/custom-skills/xman-recon/AGENT-GUIDE.md"
echo ""
echo "🚀 快速執行:"
echo "   bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-quick-test.sh"
echo "   bash ~/.openclaw/custom-skills/xman-recon/scripts/xman-recon-agent-browser.sh"
echo ""
echo "🎯 觸發暗號: SUMMARIZE_X"
