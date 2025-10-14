#!/bin/bash
set -e

echo "========================================"
echo "Starting Smartlinks Frontend Container"
echo "========================================"

# 设置默认环境变量（如果未设置）
export NGINX_PORT=${NGINX_PORT:-8100}
export NUXT_PORT=${NUXT_PORT:-3000}
export BACKEND_URL=${BACKEND_URL:-http://10.5.57.114:27018}
export BFF_URL=${BFF_URL:-http://10.5.57.107:8206}
export JAVA_URL=${JAVA_URL:-http://10.5.57.53:31406}
export VJMAP_URL=${VJMAP_URL:-http://10.5.57.10:27660}
export MINIO_URL=${MINIO_URL:-http://10.5.57.53:30203}
export ONLYOFFICE_URL=${ONLYOFFICE_URL:-https://10.5.57.53:32434}

echo "Configuration:"
echo "  NGINX_PORT: $NGINX_PORT"
echo "  NUXT_PORT: $NUXT_PORT"
echo "  BACKEND_URL: $BACKEND_URL"
echo "  BFF_URL: $BFF_URL"
echo "  JAVA_URL: $JAVA_URL"
echo "  VJMAP_URL: $VJMAP_URL"
echo "  MINIO_URL: $MINIO_URL"
echo "  ONLYOFFICE_URL: $ONLYOFFICE_URL"
echo "========================================"

# 使用 envsubst 替换 nginx 配置文件中的环境变量
echo "Generating nginx configuration from template..."
envsubst '${NGINX_PORT} ${NUXT_PORT} ${BACKEND_URL} ${BFF_URL} ${JAVA_URL} ${VJMAP_URL} ${MINIO_URL} ${ONLYOFFICE_URL}' \
  < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

echo "Nginx configuration generated successfully"

# 测试 nginx 配置是否正确
echo "Testing nginx configuration..."
nginx -t

# 启动 nginx（后台运行）
echo "Starting nginx..."
nginx

# 设置 Nuxt SSR 环境变量
export HOST=0.0.0.0
export PORT=$NUXT_PORT

# 启动 Nuxt SSR（前台运行）
echo "Starting Nuxt SSR on port $NUXT_PORT..."
cd /app
exec node .output/server/index.mjs
