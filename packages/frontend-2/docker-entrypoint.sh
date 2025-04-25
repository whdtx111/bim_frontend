#!/bin/bash


# 启动 nginx
nginx

# 设置 Nuxt SSR HOST 和 PORT
export HOST=0.0.0.0
export PORT=8081

# 启动 Nuxt SSR
node .output/server/index.mjs
