FROM node:18.17.0-bullseye-slim  AS build-stage

# 配置阿里云镜像源
RUN sed -i 's/deb.debian.org/mirrors.aliyun.com/g' /etc/apt/sources.list && \
    sed -i 's/security.debian.org/mirrors.aliyun.com/g' /etc/apt/sources.list

# 安装构建依赖
RUN apt-get update && apt-get install -y \
    python3 \
    build-essential \
    libcairo2-dev \
    libpango1.0-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    && rm -rf /var/lib/apt/lists/*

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

RUN yarn config set npmRegistryServer https://registry.npmmirror.com

RUN yarn workspaces focus -A
RUN yarn build
WORKDIR /app/packages/frontend-2
# 构建环境判断
RUN if [ "$NODE_ENV" = "production" ]; then yarn build:prod; else yarn build:dev; fi

# ----------- Nuxt 运行阶段 ------------
FROM node:18.17.0-bullseye-slim as production-stage

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

# tini 作为 init 管理工具
ADD http://qiniu.lihuifree.com/tini /tini
RUN chmod +x /tini
ENTRYPOINT ["/tini", "--"]

WORKDIR /app

# 拷贝 Nuxt 构建产物
COPY --from=build-stage /app/packages/frontend-2/.output /app/.output

# 拷贝启动脚本
COPY packages/frontend-2/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# 暴露 Nuxt SSR 端口
EXPOSE 3000

# 启动 Nuxt SSR 服务
CMD ["/app/docker-entrypoint.sh"]

# docker build -f packages/frontend-2/Dockerfile -t speckle-nginx:latest  --build-arg NODE_ENV=development .