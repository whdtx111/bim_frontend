#!/bin/bash

# ========================================
# Drone CI 构建触发脚本
# ========================================
# 功能: 本地一键触发Drone构建
# 使用: ./trigger-build.sh [branch]
# 示例: ./trigger-build.sh main_api2.0
# ========================================

set -e

# 配置
DRONE_SERVER="http://10.5.57.168:443"
DRONE_TOKEN="${DRONE_TOKEN}"  # 从环境变量读取
REPO_OWNER="smartlinks"
REPO_NAME="smartlinks-frontend"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查Drone Token
if [ -z "$DRONE_TOKEN" ]; then
    echo -e "${RED}错误: 未设置DRONE_TOKEN环境变量${NC}"
    echo ""
    echo "请先设置token:"
    echo "  1. 访问 $DRONE_SERVER"
    echo "  2. 点击右上角头像 → User Settings → Tokens"
    echo "  3. 创建新Token并复制"
    echo "  4. 执行: export DRONE_TOKEN=your_token"
    echo ""
    exit 1
fi

# 获取分支名（默认当前分支）
BRANCH=${1:-$(git rev-parse --abbrev-ref HEAD)}

echo -e "${YELLOW}========================================${NC}"
echo -e "${YELLOW}   Drone CI 构建触发${NC}"
echo -e "${YELLOW}========================================${NC}"
echo ""
echo "仓库: $REPO_OWNER/$REPO_NAME"
echo "分支: $BRANCH"
echo "Server: $DRONE_SERVER"
echo ""

# 触发构建
echo -e "${GREEN}正在触发构建...${NC}"

RESPONSE=$(curl -s -X POST \
  "$DRONE_SERVER/api/repos/$REPO_OWNER/$REPO_NAME/builds" \
  -H "Authorization: Bearer $DRONE_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"branch\":\"$BRANCH\"}")

# 检查响应
if echo "$RESPONSE" | grep -q "number"; then
    BUILD_NUMBER=$(echo "$RESPONSE" | grep -o '"number":[0-9]*' | grep -o '[0-9]*')
    echo -e "${GREEN}✅ 构建已触发!${NC}"
    echo ""
    echo "构建编号: #$BUILD_NUMBER"
    echo "查看进度: $DRONE_SERVER/$REPO_OWNER/$REPO_NAME/$BUILD_NUMBER"
    echo ""

    # 询问是否查看日志
    read -p "是否实时查看构建日志? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}实时日志:${NC}"
        echo "----------------------------------------"

        # 轮询构建状态和日志
        while true; do
            STATUS=$(curl -s \
              "$DRONE_SERVER/api/repos/$REPO_OWNER/$REPO_NAME/builds/$BUILD_NUMBER" \
              -H "Authorization: Bearer $DRONE_TOKEN" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)

            if [ "$STATUS" = "success" ]; then
                echo -e "${GREEN}✅ 构建成功!${NC}"
                break
            elif [ "$STATUS" = "failure" ]; then
                echo -e "${RED}❌ 构建失败!${NC}"
                echo "查看详情: $DRONE_SERVER/$REPO_OWNER/$REPO_NAME/$BUILD_NUMBER"
                exit 1
            elif [ "$STATUS" = "running" ] || [ "$STATUS" = "pending" ]; then
                echo -e "${YELLOW}⏳ 构建中... (状态: $STATUS)${NC}"
                sleep 5
            else
                echo "当前状态: $STATUS"
                sleep 5
            fi
        done
    fi
else
    echo -e "${RED}❌ 构建触发失败!${NC}"
    echo "响应: $RESPONSE"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   构建完成!${NC}"
echo -e "${GREEN}========================================${NC}"
