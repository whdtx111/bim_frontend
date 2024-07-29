import { join } from 'path'
import type { OutputOptions } from 'rollup'
import { withoutLeadingSlash } from 'ufo'
import { sanitizeFilePath } from 'mlly'
import { filename } from 'pathe/utils'
import legacy from '@vitejs/plugin-legacy'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

// Copied out from nuxt vite-builder source to correctly build output chunk/entry/asset/etc file names
const buildOutputFileName = (chunkName: string) =>
  withoutLeadingSlash(
    join('_nuxt/', `${sanitizeFilePath(filename(chunkName))}.[hash].js`)
  )

const envPath = path.resolve(process.cwd(), `.env.${process.env.NODE_ENV}`)
console.log(envPath)
if (fs.existsSync(envPath)) {
  console.log(envPath)
  dotenv.config({ path: ['.env', envPath], override: true })
} else {
  dotenv.config()
}

const {
  SPECKLE_SERVER_VERSION,
  NUXT_PUBLIC_API_WBE,
  NUXT_PUBLIC_API_BFF,
  NUXT_PUBLIC_API_DOCUMENT
} = process.env
console.log(process.env)
// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  // ssr: false,
  typescript: {
    shim: false,
    strict: true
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
  },
  runtimeConfig: {
    public: {
      apiOrigin: 'UNDEFINED',
      mixpanelApiHost: 'UNDEFINED',
      mixpanelTokenId: 'UNDEFINED',
      logLevel: 'info',
      logPretty: false,
      logClientApiToken: '',
      logClientApiEndpoint: '',
      speckleServerVersion: SPECKLE_SERVER_VERSION || 'unknown',
      serverName: 'UNDEFINED',
      NUXT_PUBLIC_API_WBE: NUXT_PUBLIC_API_WBE || '/',
      NUXT_PUBLIC_API_BFF: NUXT_PUBLIC_API_BFF || '/',
      NUXT_PUBLIC_API_DOCUMENT: NUXT_PUBLIC_API_DOCUMENT || '/'
    }
  },
  alias: {
    // Rewriting all lodash calls to lodash-es for proper tree-shaking & chunk splitting
    lodash: 'lodash-es',
    '@vue/apollo-composable': '@speckle/vue-apollo-composable'
  },
  plugins: [{ src: './plugins/colorpicker.ts', mode: 'client' }],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@import "@/assets/css/element-variables.scss";`
        }
      }
    },
    resolve: {
      alias: [
        { find: /^lodash$/, replacement: 'lodash-es' },
        {
          find: /#vjmap\//,
          replacement: '@speckle/frontend-2/lib/vjmap/'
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
    ...(process.env.IS_STORYBOOK_BUILD
      ? {}
      : {
          assetsInclude: ['**/*.mdx', '**/*.gltf']
        }),
    server: {
      proxy: {
        '/upload': {
          target: 'http://10.5.58.138:30030',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/upload/, '')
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
      target: ['es2020', 'edge88', 'firefox78', 'chrome65', 'safari14']
      // optionally disable minification for debugging
      // minify: false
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
      /prosemirror.*/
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
