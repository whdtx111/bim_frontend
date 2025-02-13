import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
// 增加的引入
import 'element-plus/theme-chalk/index.css'

export default defineNuxtPlugin((nuxtApp) => {
  // ElementPlus
  nuxtApp.vueApp.use(ElementPlus, {
    size: 'small',
    zIndex: 3000,
    locale: zhCn,
    valueOnClear: ''
  })

  // ElementPlus Icons
  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    nuxtApp.vueApp.component(key, component)
  }
})
