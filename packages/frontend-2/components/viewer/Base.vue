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
import ContextMenu from '@imengyu/vue3-context-menu'

const rendererparent = ref<HTMLElement>()
const {
  instance: viewer,
  container,
  init: { promise: isInitializedPromise }
} = useInjectedViewer()

const {
  ui: {
    filters: { selectedObjects }
  }
} = useInjectedViewerState()

const onContextMenu = (e: MouseEvent) => {
  //prevent the browser's default menu
  e.preventDefault()
  //show our menu
  ContextMenu.showContextMenu({
    x: e.x,
    y: e.y,
    items: [
      {
        label: '展示选中物体ID',
        onClick: () => {
          const selectIds = selectedObjects.value
            .map((obj) => String(obj.id))
            .join('<br/>')

          ElMessage({
            message:
              '选中了 ' +
              String(selectedObjects.value.length) +
              '个物体<br/>' +
              selectIds,
            dangerouslyUseHTMLString: true,
            type: 'warning'
          })
        }
      },
      {
        label: '多级菜单测试',
        children: [{ label: '操作1' }, { label: '操作2' }, { label: '操作3' }]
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
