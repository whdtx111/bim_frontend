<template>
  <div @contextmenu="onContextMenu($event)">
    <div ref="rendererparent" class="absolute w-full h-full"></div>
  </div>
</template>
<script setup lang="ts">
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'
import ContextMenu from '@imengyu/vue3-context-menu'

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
    filters: { selectedObjects }
  },
  viewer: { instance }
} = useInjectedViewerState()

const onContextMenu = (e: MouseEvent) => {
  //prevent the browser's default menu
  e.preventDefault()
  //show our menu
  ContextMenu.showContextMenu({
    closeWhenScroll: false,
    x: e.x,
    y: e.y,
    items: [
      {
        label: '隐藏选中物体',
        onClick: () => {
          const selectIds = selectedObjects.value.map((obj) => String(obj.id))
          hiddenObjectIds.value = [...hiddenObjectIds.value, ...selectIds]
        }
      },
      {
        label: '隔离选中物体',
        onClick: () => {
          const selectIds = selectedObjects.value.map((obj) => String(obj.id))
          isolatedObjectIds.value = [...selectIds]
        }
      },
      {
        label: '聚焦到选中物体',
        onClick: () => {
          const selectIds = selectedObjects.value.map((obj) => String(obj.id))
          instance.zoom([...selectIds])
        }
      },
      {
        label: '重置',
        onClick: () => {
          resetFilters()
        }
      }
    ]
  })
}

onMounted(async () => {
  if (!process.client) return

  await isInitializedPromise
  container.style.display = 'block'
  rendererparent.value?.appendChild(container)

  viewer.resize()
  viewer.cameraHandler.onWindowResize()
})

onBeforeUnmount(() => {
  if (!process.client) return
  container.style.display = 'none'

  document.body.appendChild(container)
})
</script>
