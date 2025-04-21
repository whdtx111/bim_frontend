FROM node:18.17.0-bullseye-slim  AS build-stage

WORKDIR /speckle-server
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
# 假设已经 COPY 所有相关文件
WORKDIR /speckle-server/packages/tailwind-theme
RUN yarn build

WORKDIR /speckle-server/packages/shared
RUN yarn build

WORKDIR /speckle-server/packages/ui-components
RUN yarn build

WORKDIR /speckle-server/packages/ui-components-nuxt
RUN yarn build

WORKDIR /speckle-server/packages/objectloader
RUN yarn build

WORKDIR /speckle-server/packages/viewer
RUN yarn build

WORKDIR /speckle-server/packages/server
RUN yarn build

WORKDIR /speckle-server/packages/dui3
RUN yarn build

WORKDIR /speckle-server/packages/frontend-2
RUN yarn build:prod
FROM node:18.17.0-bullseye-slim as production-stage
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

ENV TINI_VERSION v0.19.0 
ADD https://github.com/krallin/tini/releases/download/${TINI_VERSION}/tini /tini
RUN chmod +x /tini
ENTRYPOINT ["/tini", "--"]

USER node

ENV PORT=8080

ENV NUXT_PUBLIC_MIXPANEL_TOKEN_ID=acd87c5a50b56df91a795e999812a3a4
ENV NUXT_PUBLIC_MIXPANEL_API_HOST=https://analytics.speckle.systems

WORKDIR /speckle-server
COPY --from=build-stage  /speckle-server/packages/frontend-2/.output .

EXPOSE ${PORT}

CMD ["node", "./server/index.mjs"]