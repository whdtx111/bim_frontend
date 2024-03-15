<template>
  <div @contextmenu="onContextMenu($event)">
    <div ref="rendererparent" class="absolute w-full h-full"></div>
  </div>
  <!-- 右键弹窗 -->
  <ViewerRightButton ref="rightButton" />
</template>
<script setup lang="ts">
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'

const rendererparent = ref<HTMLElement>()
const rightButton = ref()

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
const selectIds = computed(() => selectedObjects.value.map((obj) => String(obj.id)))

const onContextMenu = (e: MouseEvent) => {
  e.preventDefault()
  const ids = selectIds.value
  // 没有选择数据时弹窗提示
  // if (!ids || ids.length <= 0) {
  //   return
  // }
  // 打开弹窗
  rightButton.value &&
    rightButton.value.setState({
      optionsComponentX: e.x,
      optionsComponentY: e.y,
      rightMenushow: true,
      ids
    })
}

onMounted(async () => {
  if (!process.client) return
  console.log('viewer 初始化')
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
  //模型退出时候, 重置装箱状态
  viewer.categorize.compose()
  document.body.appendChild(container)
})
</script>
