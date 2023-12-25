<template>
  <div @contextmenu="onContextMenu($event)">
    <div ref="rendererparent" class="absolute w-full h-full"></div>
  </div>
  <ContextMenu
    v-model:show="rightMenushow"
    :options="optionsComponent"
    @close="menuClose"
  >
    <ContextMenuItem label="隐藏选中物体" @click="hideObject" />
    <ContextMenuItem label="隔离选中物体" @click="isolatedObject" />
    <ContextMenuItem label="聚焦到选中物体" @click="focusObject" />
    <ContextMenuItem label="更改颜色" @click="showColorpicker" />
    <ContextMenuItem label="重置" @click="resetEverything" />
  </ContextMenu>
  <ElDialog
    v-model="dialogVisible"
    width="276px"
    style="--el-dialog-padding-primary: 0px"
  >
    <ColorPicker v-model:pureColor="pureColor" v-bind="colorpickerArgs" />
    <template #footer>
      <span class="dialog-footer">
        <ElButton
          type="primary"
          style="margin-bottom: 5px; margin-top: -15px; margin-right: 20px"
          @click="confirmColor"
        >
          关闭
        </ElButton>
      </span>
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
import { conforms } from 'lodash-es'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'

const rendererparent = ref<HTMLElement>()
const {
  instance: viewer,
  container,
  init: { promise: isInitializedPromise }
} = useInjectedViewer()

const {
  resetFilters,
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const {
  ui: {
    columnColor,
    filters: { selectedObjects }
  },
  viewer: { instance }
} = useInjectedViewerState()

const pureColor = ref('409EFF')
const rightMenushow = ref(false)
const dialogVisible = ref(false)
const optionsComponent = ref({
  iconFontClass: 'iconfont',
  customClass: 'class-a',
  zIndex: 13,
  minWidth: 230,
  x: 500,
  y: 200
})
const colorpickerArgs = ref({
  isWidget: true,
  format: 'hex',
  shape: 'circle',
  useType: 'pure',
  disableAlpha: true
})
const selectIds = computed(() => selectedObjects.value.map((obj) => String(obj.id)))

watch(
  () => pureColor.value,
  (val) => {
    for (const id of selectIds.value) {
      columnColor.value[id] = pureColor.value
    }
    const groups = []
    for (const key in columnColor.value) {
      groups.push({ objectIds: [key], color: columnColor.value[key] })
    }
    instance.selection.setUserObjectColors(groups)
  }
)

const confirmColor = () => {
  dialogVisible.value = false
}

const showColorpicker = () => {
  if (selectIds.value.length === 0) {
    return
  }
  if (columnColor.value) {
    const color = columnColor.value[selectIds.value[0]]
    if (color) {
      pureColor.value = color
    }
  }
  dialogVisible.value = true
}

const resetEverything = () => {
  //重置位置
  instance.selection.resetObject()
  //重置颜色
  instance.selection.clearChangedColorObj()
  instance.selection.resetColor()

  for (const id of selectIds.value) {
    delete columnColor.value[id]
  }
  const groups = []
  for (const key in columnColor.value) {
    groups.push({ objectIds: [key], color: columnColor.value[key] })
  }
  instance.selection.setUserObjectColors(groups)

  resetFilters()
}
const hideObject = () => {
  hiddenObjectIds.value = [...hiddenObjectIds.value, ...selectIds.value]
}
const isolatedObject = () => {
  isolatedObjectIds.value = [...selectIds.value]
}
const focusObject = () => {
  instance.zoom([...selectIds.value])
}

const onContextMenu = (e: MouseEvent) => {
  //prevent the browser's default menu
  e.preventDefault()
  optionsComponent.value.x = e.x
  optionsComponent.value.y = e.y
  rightMenushow.value = true
}

onMounted(async () => {
  if (!process.client) return

  await isInitializedPromise
  container.style.display = 'block'
  rendererparent.value?.appendChild(container)

  viewer.resize()
  // Not needed
  // viewer.cameraHandler.onWindowResize()
})

onBeforeUnmount(() => {
  if (!process.client) return
  container.style.display = 'none'

  document.body.appendChild(container)
})
</script>
