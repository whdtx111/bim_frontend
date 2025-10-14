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

# 步骤1: 只复制 package.json 文件用于依赖安装（利用 Docker 层缓存）
COPY .yarnrc.yml .
COPY .yarn ./.yarn
COPY package.json yarn.lock ./
COPY utils/ensure-tailwind-deps.mjs ./utils/
COPY packages/shared/package.json ./packages/shared/
COPY packages/objectloader/package.json ./packages/objectloader/
COPY packages/viewer/package.json ./packages/viewer/
COPY packages/core/package.json ./packages/core/
COPY packages/ui-components/package.json ./packages/ui-components/
COPY packages/ui-components-nuxt/package.json ./packages/ui-components-nuxt/
COPY packages/tailwind-theme/package.json ./packages/tailwind-theme/
COPY packages/frontend-2/package.json ./packages/frontend-2/

# 复制 type-augmentations 目录（yarn resolutions 中引用了本地路径，必须在安装依赖前复制）
COPY packages/frontend-2/type-augmentations ./packages/frontend-2/type-augmentations/

# 步骤2: 安装依赖（只有 package.json 改变时才会重新执行）
# 跳过 postinstall 脚本，因为此时源代码还未复制，postinstall 会失败
RUN yarn config set npmRegistryServer https://registry.npmmirror.com
RUN yarn config set enableScripts false
RUN yarn workspaces focus -A
RUN yarn config set enableScripts true

# 步骤3: 复制源代码（代码改变不会使上面的依赖安装层失效）
COPY packages/shared ./packages/shared/
COPY packages/objectloader ./packages/objectloader/
COPY packages/viewer ./packages/viewer/
COPY packages/core ./packages/core/
COPY packages/ui-components ./packages/ui-components/
COPY packages/ui-components-nuxt ./packages/ui-components-nuxt/
COPY packages/tailwind-theme ./packages/tailwind-theme/
COPY packages/frontend-2 ./packages/frontend-2/

# 步骤3.5: 运行 postinstall 脚本（现在源代码已经复制完成）
RUN yarn workspaces foreach -Ap run postinstall || true

# 步骤4: 构建应用
RUN yarn build
WORKDIR /app/packages/frontend-2
# 构建环境判断
RUN if [ "$NODE_ENV" = "docker" ]; then yarn build:prod; else yarn build:dev; fi

# ----------- Nuxt + Nginx 运行阶段 ------------
FROM node:18.17.0-bullseye-slim as production-stage

# 配置阿里云镜像源
RUN sed -i 's/deb.debian.org/mirrors.aliyun.com/g' /etc/apt/sources.list && \
    sed -i 's/security.debian.org/mirrors.aliyun.com/g' /etc/apt/sources.list

# 安装 nginx 和 gettext-base (提供 envsubst 命令)
RUN apt-get update && apt-get install -y \
    nginx \
    gettext-base \
    && rm -rf /var/lib/apt/lists/*

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

# 设置默认端口环境变量（可在运行时覆盖）
ENV NGINX_PORT=8100 \
    NUXT_PORT=3000

# tini 作为 init 管理工具
ADD http://qiniu.lihuifree.com/tini /tini
RUN chmod +x /tini
ENTRYPOINT ["/tini", "--"]

WORKDIR /app

# 拷贝 Nuxt 构建产物
COPY --from=build-stage /app/packages/frontend-2/.output /app/.output

# 拷贝 nginx 配置模板
COPY packages/frontend-2/config/nginx/nginx.conf.template /etc/nginx/nginx.conf.template

# 拷贝启动脚本
COPY packages/frontend-2/docker-entrypoint-nginx.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# 创建 nginx 日志目录
RUN mkdir -p /var/log/nginx

# 暴露 Nginx 端口（默认 8100，可通过环境变量修改）
EXPOSE ${NGINX_PORT}

# 启动服务（nginx + Nuxt SSR）
CMD ["/app/docker-entrypoint.sh"]

# docker build -f packages/frontend-2/Dockerfile -t speckle-nginx:latest  --build-arg NODE_ENV=development .