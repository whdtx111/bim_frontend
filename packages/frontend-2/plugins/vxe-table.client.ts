import VXETable from 'vxe-table'
import 'vxe-table/lib/style.css'
import 'vxe-pc-ui/lib/style.css'
import {VxeTooltip} from 'vxe-pc-ui'

export default defineNuxtPlugin((nuxtApp) => {
  // 按需注册组件
  VXETable
    .use(VxeTooltip)

  nuxtApp.vueApp.use(VXETable)
})
