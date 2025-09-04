import { join } from 'path'
import type { OutputOptions } from 'rollup'
import { withoutLeadingSlash } from 'ufo'
import { sanitizeFilePath } from 'mlly'
import { filename } from 'pathe/utils'
import legacy from '@vitejs/plugin-legacy'

// Copied out from nuxt vite-builder source to correctly build output chunk/entry/asset/etc file names
const buildOutputFileName = (chunkName: string) =>
  withoutLeadingSlash(
    join('_nuxt/', `${sanitizeFilePath(filename(chunkName))}.[hash].js`)
  )

const {
  API_ORIGIN,
  SPECKLE_SERVER_VERSION,
  SMARTLINK_API_JAVA,
  SMARTLINK_API_BFF,
  SMARTLINK_ONLYOFFICE,
  SMARTLINK_API_VJMAP,
  SMARTLINK_MINIO,
  SMARTLINK_API_AI,
  SMARTLINK_AI,
  SMARTLINK_MAP_AI,
  SMARTLINK_FILE_DOWNLOAD_PREFIX,
  SMARTLINK_DOC_AI,
  SMARTLINK_NEW_DOC_AI,
  SMARTLINK_ASSISTANT_AI
} = process.env
// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  ssr: false,
  app: {
    name: 'smartlink/frontend-2'
  },
  typescript: {
    shim: false,
    strict: true
  },
  nitro: {
    minify: true
  },
  modules: [
    '@nuxt/devtools',
    '@nuxtjs/tailwindcss',
    '@element-plus/nuxt',
    [
      '~/lib/core/nuxt-modules/apollo/module.ts',
      {
        configResolvers: {
          default: '~/lib/core/configs/apollo.ts'
        }
      }
    ],
    '@speckle/ui-components-nuxt',
    '@pinia/nuxt'
  ],
  elementPlus: {
    /** Options */
    importStyle: 'scss' // 确保使用 SCSS 预处理
  },
  runtimeConfig: {
    public: {
      apiOrigin: '',
      mixpanelApiHost: 'UNDEFINED',
      mixpanelTokenId: 'UNDEFINED',
      logLevel: 'error',
      logPretty: false,
      logClientApiToken: '',
      logClientApiEndpoint: '',
      speckleServerVersion: SPECKLE_SERVER_VERSION || 'unknown',
      serverName: 'UNDEFINED',
      SMARTLINK_API_JAVA: '/wbe',
      SMARTLINK_API_BFF: '',
      // SMARTLINK_ONLYOFFICE,
      SMARTLINK_ONLYOFFICE: process.env.IS_DEV ? SMARTLINK_ONLYOFFICE : '/onlyoffice',
      // SMARTLINK_MINIO: '/minio'
      SMARTLINK_MINIO,
      SMARTLINK_API_AI: '/ai',
      SMARTLINK_AI: '/ai',
      IS_DEV: process.env.IS_DEV,
      SMARTLINK_FILE_DOWNLOAD_PREFIX
    }
  },
  alias: {
    // Rewriting all lodash calls to lodash-es for proper tree-shaking & chunk splitting
    lodash: 'lodash-es',
    '@vue/apollo-composable': '@speckle/vue-apollo-composable'
  },
  plugins: [
    { src: './plugins/colorpicker.ts', mode: 'client' },
    { src: './plugins/permission.ts', mode: 'all' }
  ],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "./assets/css/element-variables.scss" as *;`
        }
      },
      postcss: {
        plugins: [
          require('postcss-pxtorem')({
            rootValue: 16, // UI设计稿的宽度/10
            unitPrecision: 3, // 转rem精确到小数点多少位
            propList: [
              'font',
              'font-size',
              'line-height',
              'letter-spacing',
              'word-spacing',
              'width'
            ], // 需要转换的属性 *表示所有
            selectorBlackList: ['ignore'], // 不进行px转换的选择器
            replace: true, // 是否直接更换属性值，而不添加备用属性
            mediaQuery: false, // 是否在媒体查询的css代码中也进行转换
            minPixelValue: 0, // 设置要替换的最小像素值
            exclude: /node_modules/i // 排除node_modules文件夹下的文件
          })
        ]
      }
    },
    resolve: {
      alias: [
        { find: /^lodash$/, replacement: 'lodash-es' },
        {
          find: /#vjmap\//,
          replacement: '@smartlink/frontend-2/lib/vjmap/'
        },
        {
          find: /##\//,
          replacement: '@vjmap-vue3/core/src/'
        }
      ],
      // i've no idea why, but the same version of various deps gets bundled twice
      // in the case of vee-validate, this is just a guess, but maybe it gets confused cause there's a vee-validate install both under ui-components
      // and also under frontend-2. they're the same version, but apparently that's not enough...
      dedupe: ['prosemirror-state', '@tiptap/pm', 'prosemirror-model', 'vee-validate']
    },
    assetsInclude: ['**/*.mdx', '**/*.gltf', '**/*.exr'],
    server: {
      proxy: {
        '^/graphql($|/)': {
          target: API_ORIGIN,
          changeOrigin: true,
          ws: true,
          proxyTimeout: 300000,
          timeout: 300000
        },

        '^/ai/match($|/)': {
          target: 'http://10.5.146.123:9003',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ai\/match/, '/match/')
        },
        '^/api/v1($|/)': {
          target: SMARTLINK_API_VJMAP,
          changeOrigin: true
        },
        '^/api($|/)': {
          target: API_ORIGIN,
          changeOrigin: true
        },
        '^/auth($|/)': {
          target: API_ORIGIN,
          changeOrigin: true
        },
        '^/preview($|/)': {
          target: API_ORIGIN,
          changeOrigin: true
        },
        '^/objects($|/)': {
          target: API_ORIGIN,
          changeOrigin: true
        },
        '^/stream-files-uploads($|/)': {
          target: SMARTLINK_MINIO,
          changeOrigin: true
        },
        '^/element-library-files($|/)': {
          target: SMARTLINK_MINIO,
          changeOrigin: true
        },
        '^/dwg-files($|/)': {
          target: SMARTLINK_MINIO,
          changeOrigin: true
        },
        '^/explorer($|/)': {
          target: API_ORIGIN,
          changeOrigin: true
        },
        '^/metrics($|/)': {
          target: API_ORIGIN,
          changeOrigin: true
        },
        '^/wbe($|/)': {
          target: SMARTLINK_API_JAVA,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/wbe/, '')
        },
        '^/bff($|/)': {
          target: SMARTLINK_API_BFF,
          changeOrigin: true
        },
        '^/onlyoffice($|/)': {
          target: SMARTLINK_ONLYOFFICE,
          changeOrigin: true,
          secure: false,
          ws: true, // 如果需要代理 WebSockets
          rewrite: (path) => path.replace(/^\/onlyoffice/, '')
        },

        '^/ai/smart_link/map_data($|/)': {
          target: SMARTLINK_API_AI,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(/^\/ai\/smart_link\/map_data/, '/smart_link/map_data/')
        },
        '^/ai/smart_link/query/parameters($|/)': {
          target: SMARTLINK_API_AI,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(
              /^\/ai\/smart_link\/query\/parameters/,
              '/smart_link/query/parameters'
            )
        },
        '^/ai/smart_link/query/elementId($|/)': {
          target: SMARTLINK_API_AI,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(
              /^\/ai\/smart_link\/query\/elementId/,
              '/smart_link/query/elementId/'
            )
        },
        '^/ai/smart_link/wbs/detail($|/)': {
          target: SMARTLINK_AI,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(/^\/ai\/smart_link\/wbs\/detail/, '/smart_link/wbs/detail/')
        },
        '^/ai/smart_link/file_model/map($|/)': {
          target: SMARTLINK_MAP_AI,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(
              /^\/ai\/smart_link\/file_model\/map/,
              '/smart_link/file_model/map/'
            )
        },
        '^/ai/upload_ragflow($|/)': {
          target: SMARTLINK_NEW_DOC_AI,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ai\/upload_ragflow/, '/upload_ragflow/')
        },
        '^/ai/del_doc_name($|/)': {
          target: SMARTLINK_NEW_DOC_AI,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ai\/del_doc_name/, '/del_doc_name/')
        },

        '^/fileDownloadPrefix($|/)': {
          target: 'http://10.5.57.53:30203',
          changeOrigin: true,
          secure: false,
          ws: true, // 如果需要代理 WebSockets
          rewrite: (path) => path.replace(/^\/fileDownloadPrefix/, '')
        },
        '^/ai/api/v2/datasets($|/)': {
          target: SMARTLINK_ASSISTANT_AI,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(/^\/ai\/api\/v2\/datasets/, '/api/v1/datasets/')
        },
        '^/ai/api/v1/chats($|/)': {
          target: SMARTLINK_ASSISTANT_AI,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ai\/api\/v1\/chats/, '/api/v1/chats/')
        },
        '^/ai/api/': {
          target: 'http://10.5.68.14:8300',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ai\/api/, '/api/')
        }
        // 可以添加更多的代理规则
      },
      fs: {
        // Allowing symlinks
        // allow: ['/home/fabis/Code/random/vue-apollo/']
      }
    },
    build: {
      rollupOptions: {
        output: <OutputOptions>{
          /**
           * Overriding some output file names to avoid adblock
           */
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name.includes('mixpanel')) {
              return buildOutputFileName('mp')
            }

            return buildOutputFileName(chunkInfo.name)
          },
          chunkFileNames: (chunkInfo) => {
            if (chunkInfo.name.includes('mixpanel')) {
              return buildOutputFileName('mp-chunk')
            }

            return buildOutputFileName(chunkInfo.name)
          }
        }
      },
      // older chrome version for CEF 65 support. all identifiers except the chrome one are default ones.
      target: ['es2020', 'edge88', 'firefox78', 'chrome65', 'safari14'],
      // optionally disable minification for debugging
      // minify: false
      minify: 'terser',
      sourcemap: true, // 确保开启
      terserOptions: {
        compress: {
          drop_console: true
        }
      }
    },
    plugins: [
      // again - only for CEF 65
      legacy({
        renderLegacyChunks: false,
        // only adding the specific polyfills we need to reduce bundle size
        modernPolyfills: ['es.global-this', 'es/object', 'es/array']
      })
    ]
  },
  css: ['vxe-table/lib/style.css'],
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      script: [
        // iconfont symbol样式引入方式
        // 1.将iconfont压缩包解压到public文件夹下，通过以下方式引入
        { src: '/fonts/iconfont.js', type: 'text/javascript' }
        // 2.使用阿里提供的cdn服务，这种方式可能导致链接失效
        // { src: '//at.alicdn.com/t/c/font_4468658_450ion9xj9n.js', type: 'text/javascript' }
      ],
      viewport:
        'width=device-width, user-scalable=no, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0'
    }
  },

  routeRules: {
    // Necessary because of redirects from backend in auth flows
    '/': {
      cors: true,
      headers: { 'access-control-allow-methods': 'GET' }
    },
    '/authn/login': {
      cors: true,
      headers: { 'access-control-allow-methods': 'GET' }
    },
    '/401': { ssr: false, cache: false },
    '/vjmap': { ssr: false }
  },

  build: {
    transpile: [
      /^@apollo\/client/,
      'ts-invariant/process',
      '@vue/apollo-composable',
      '@speckle/vue-apollo-composable',
      '@headlessui/vue',
      /^@heroicons\/vue/,
      '@vueuse/core',
      '@vueuse/shared',
      '@speckle/ui-components',
      /prosemirror.*/,
      'three'
    ]
  },
  hooks: {
    'build:manifest': (manifest) => {
      // kinda hacky, vite polyfills are incorrectly being loaded last so we have to move them to appear first in the object.
      // we can't replace `manifest` entirely, cause then we're only mutating a local variable, not the actual manifest
      // which is why we have to mutate the reference.
      // since ES2015 object string property order is more or less guaranteed - the order is chronological
      const polyfillKey = 'vite/legacy-polyfills'
      const polyfillEntry = manifest[polyfillKey]
      if (!polyfillEntry) return

      const oldManifest = { ...manifest }
      delete oldManifest[polyfillKey]

      for (const key in manifest) {
        delete manifest[key]
      }

      manifest[polyfillKey] = polyfillEntry
      for (const key in oldManifest) {
        manifest[key] = oldManifest[key]
      }
    }
  }
})
