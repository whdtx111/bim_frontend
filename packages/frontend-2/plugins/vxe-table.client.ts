import VxeUIAll, { VxeUI } from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'

import VxeUITable from 'vxe-table'
import 'vxe-table/lib/style.css'

import VxeUIPluginRenderElement from '@vxe-ui/plugin-render-element'
import '@vxe-ui/plugin-render-element/dist/style.css'
import '../lib/vxe/vxe-table-extend-cell-area.es6.min'
import '../lib/vxe/vxe-table-extend-cell-area.min.css'

export default defineNuxtPlugin((nuxtApp) => {
  VxeUI.setConfig({
    authId: 'z0uqmd45phgxebc2',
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
      currentRowConfig: {
        isFollowSelected: true
      },
      virtualYConfig: { enabled: true, gt: 0 },
      virtualXConfig: { enabled: true },
      mouseConfig: {
        area: true // 是否开启区域选取
      },
      areaConfig: {
        multiple: true, // 是否启用多区域选取功能
        extendByCopy: true
      },
      keyboardConfig: {
        arrowCursorLock: true, // 方向键光标锁，开启后处于非聚焦式编辑状态，将支持在编辑状态中通过方向键切换单元格。（切换为聚焦编辑状态，可以按 F2 键或者鼠标左键点击输入框，就可以用方向键左右移动输入框的光标）
        isClip: true, // 是否开启复制粘贴
        isArrow: true, // 是否开启方向键功能
        isShift: true, // 是否开启同时按住方向键以活动区域为起始，向指定方向扩展单元格区域
        isTab: true, // 是否开启 Tab 键功能
        isEnter: true, // 是否开启回车键功能
        isEdit: true, // 是否开启任意键进入编辑（功能键除外）
        isBack: true, // 是否开启回退键功能
        isDel: true, // 是否开启删除键功能
        isEsc: true, // 是否开启Esc键关闭编辑功能
        isFNR: true, // 是否开启查找与替换
        isMerge: true // 是否开启单元格合并功能
      }
    }
  })
  VxeUI.use(VxeUIPluginRenderElement)

  nuxtApp.vueApp.use(VxeUIAll)
  nuxtApp.vueApp.use(VxeUITable)
})
