import VxeUIAll, { VxeUI } from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'

import VxeUITable from 'vxe-table'
import 'vxe-table/lib/style.css'

import VxeUIPluginRenderElement from '@vxe-ui/plugin-render-element'
import '@vxe-ui/plugin-render-element/dist/style.css'

export default defineNuxtPlugin((nuxtApp) => {
  VxeUI.setConfig({
    table: {
      autoResize: true,
      showOverflow: true,
      showHeaderOverflow: true,
      border: true,
      stripe: true,
      cellConfig: {
        height: 40,
        padding: true
      },
      headerCellConfig: {
        height: 38,
        padding: false
      },
      columnConfig: {
        resizable: true,
        useKey: true,
        isCurrent: false,
        minWidth: '120'
      },
      rowConfig: {
        isCurrent: true
      },
      virtualYConfig: { enabled: true, gt: 0 },
      virtualXConfig: { enabled: true }
    }
  })
  VxeUI.use(VxeUIPluginRenderElement)

  nuxtApp.vueApp.use(VxeUIAll)
  nuxtApp.vueApp.use(VxeUITable)
})
