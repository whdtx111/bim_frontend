FROM node:18.17.0-bullseye-slim  AS build-stage

WORKDIR /app
ENV NODE_OPTIONS=--max-old-space-size=8192
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

COPY .yarnrc.yml .
COPY .yarn ./.yarn
COPY package.json yarn.lock ./
COPY utils/ensure-tailwind-deps.mjs ./utils/
COPY packages/shared ./packages/shared/
COPY packages/objectloader ./packages/objectloader/
COPY packages/viewer ./packages/viewer/
COPY packages/core ./packages/core/
COPY packages/ui-components ./packages/ui-components/
COPY packages/ui-components-nuxt ./packages/ui-components-nuxt/
COPY packages/tailwind-theme ./packages/tailwind-theme/
COPY packages/frontend-2 ./packages/frontend-2/

RUN yarn workspaces focus -A
RUN yarn build
WORKDIR /app/packages/frontend-2
# 构建环境判断
RUN if [ "$NODE_ENV" = "production" ]; then yarn build:prod; else yarn build:dev; fi


# ----------- NGINX + Nuxt 运行阶段 ------------
FROM node:18.17.0-bullseye-slim as production-stage


ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}
RUN apt-get update && \
    apt-get install -y nginx vim curl && \
    npm install -g pnpm && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# tini 作为 init 管理工具
ADD http://qiniu.lihuifree.com/tini /tini
RUN chmod +x /tini
ENTRYPOINT ["/tini", "--"]
WORKDIR /app
# 安装 tini 和 nginx

# ✅ 拷贝 Nuxt 构建产物
COPY --from=build-stage /app/packages/frontend-2/.output /app/.output
COPY --from=build-stage /app/packages/frontend-2/nginx/${NODE_ENV}.conf /etc/nginx/conf.d/${NODE_ENV}.conf
COPY --from=build-stage /app/packages/frontend-2/nginx/proxy_params /etc/nginx/proxy_params
COPY --from=build-stage /app/packages/frontend-2/nginx/nginx.conf /etc/nginx/nginx.conf

# 拷贝启动脚本（待会会创建）
COPY packages/frontend-2/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# 暴露前端 SSR 和 Nginx 端口
EXPOSE 3000 8080 443 8204

# 启动 nginx 和 nuxt SSR 服务
CMD ["/app/docker-entrypoint.sh"]


# docker build -f packages/frontend-2/Dockerfile -t speckle-nginx:latest  --build-arg NODE_ENV=development .