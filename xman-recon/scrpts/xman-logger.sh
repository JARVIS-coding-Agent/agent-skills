#!/bin/bash
# XMAN Recon - 統一日誌系統

LOG_DIR="$HOME/.openclaw/custom-skills/xman-recon/logs"
LOG_FILE="$LOG_DIR/xman-recon.log"
ERROR_LOG="$LOG_DIR/xman-error.log"

# 建立日誌目錄
mkdir -p "$LOG_DIR"

# 日誌函數
log_info() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [INFO] $*" | tee -a "$LOG_FILE"
}

log_error() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [ERROR] $*" | tee -a "$LOG_FILE" >> "$ERROR_LOG"
}

log_warn() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [WARN] $*" | tee -a "$LOG_FILE"
}

log_debug() {
    if [ "${XMAN_DEBUG:-0}" = "1" ]; then
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] [DEBUG] $*" | tee -a "$LOG_FILE"
    fi
}

# 錯誤追蹤
log_error_with_context() {
    local error_type="$1"
    local error_msg="$2"
    local script_name="${3:-unknown}"
    
    cat >> "$ERROR_LOG" << EOF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
時間: $(date '+%Y-%m-%d %H:%M:%S')
類型: $error_type
腳本: $script_name
訊息: $error_msg
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
}

# 匯出函數
export -f log_info log_error log_warn log_debug log_error_with_context
export LOG_FILE ERROR_LOG
