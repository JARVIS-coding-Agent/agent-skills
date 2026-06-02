#!/bin/bash
# XMAN Recon - 日誌查看工具

LOG_DIR="$HOME/.openclaw/custom-skills/xman-recon/logs"
LOG_FILE="$LOG_DIR/xman-recon.log"
ERROR_LOG="$LOG_DIR/xman-error.log"

show_usage() {
    cat << EOF
🦞 XMAN Recon 日誌查看工具

用法:
  $0 [選項]

選項:
  -a, --all       顯示所有日誌（最近 50 行）
  -e, --error     只顯示錯誤日誌
  -t, --tail      即時追蹤日誌（類似 tail -f）
  -c, --clear     清空所有日誌
  -s, --stats     顯示日誌統計

範例:
  $0 --error      # 查看所有錯誤
  $0 --tail       # 即時追蹤
  $0 --stats      # 統計資訊
EOF
}

show_all_logs() {
    if [ -f "$LOG_FILE" ]; then
        echo "📋 最近 50 行日誌："
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        tail -n 50 "$LOG_FILE"
    else
        echo "❌ 日誌檔案不存在：$LOG_FILE"
    fi
}

show_error_logs() {
    if [ -f "$ERROR_LOG" ]; then
        echo "🚨 錯誤日誌："
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        cat "$ERROR_LOG"
    else
        echo "✅ 沒有錯誤日誌"
    fi
}

tail_logs() {
    if [ -f "$LOG_FILE" ]; then
        echo "📡 即時追蹤日誌（Ctrl+C 停止）..."
        tail -f "$LOG_FILE"
    else
        echo "❌ 日誌檔案不存在：$LOG_FILE"
    fi
}

clear_logs() {
    read -p "⚠️  確定要清空所有日誌？(y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        > "$LOG_FILE"
        > "$ERROR_LOG"
        echo "✅ 日誌已清空"
    else
        echo "❌ 取消操作"
    fi
}

show_stats() {
    if [ ! -f "$LOG_FILE" ]; then
        echo "❌ 日誌檔案不存在"
        return
    fi
    
    echo "📊 日誌統計："
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "總行數：$(wc -l < "$LOG_FILE")"
    echo "INFO：$(grep -c '\[INFO\]' "$LOG_FILE" || echo 0)"
    echo "WARN：$(grep -c '\[WARN\]' "$LOG_FILE" || echo 0)"
    echo "ERROR：$(grep -c '\[ERROR\]' "$LOG_FILE" || echo 0)"
    echo "DEBUG：$(grep -c '\[DEBUG\]' "$LOG_FILE" || echo 0)"
    echo ""
    echo "錯誤類型分佈："
    if [ -f "$ERROR_LOG" ]; then
        grep "類型:" "$ERROR_LOG" | sort | uniq -c | sort -rn
    else
        echo "  無錯誤記錄"
    fi
}

# 主程式
case "${1:-}" in
    -a|--all)
        show_all_logs
        ;;
    -e|--error)
        show_error_logs
        ;;
    -t|--tail)
        tail_logs
        ;;
    -c|--clear)
        clear_logs
        ;;
    -s|--stats)
        show_stats
        ;;
    -h|--help|*)
        show_usage
        ;;
esac
