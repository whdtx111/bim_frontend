import VxeUIAll, { VxeUI } from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'

import VxeUITable from 'vxe-table'
import 'vxe-table/lib/style.css'

import VxeUIPluginExportXLSX from '@vxe-ui/plugin-export-xlsx'
import ExcelJS from 'exceljs'

import VxeUIPluginRenderElement from '@vxe-ui/plugin-render-element'
import '@vxe-ui/plugin-render-element/dist/style.css'
import '../lib/vxe/vxe-table-extend-cell-area.es6.min'
import '../lib/vxe/vxe-table-extend-cell-area.min.css'
import '../lib/filters-complex-input'

export default defineNuxtPlugin((nuxtApp) => {
  VxeUI.setConfig({
    authId: 'yt0dmei4jxlmv2g9',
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
        isCurrent: false,
        minWidth: 120
        // width: 'auto'
      },
      rowConfig: {
        isCurrent: true
      },
      currentRowConfig: {
        isFollowSelected: true
      },
      currentColumnConfig: {
        isFollowSelected: true
      },
      virtualYConfig: { enabled: true, gt: 0 },
      virtualXConfig: { enabled: true }
    }
  })
  VxeUI.use(VxeUIPluginRenderElement)
  VxeUI.use(VxeUIPluginExportXLSX, {
    ExcelJS
  })

  nuxtApp.vueApp.use(VxeUIAll)
  nuxtApp.vueApp.use(VxeUITable)
})
