<template>
  <div>
    <div @contextmenu="onContextMenu($event)">
      <div ref="rendererparent" class="absolute w-full h-full" :style="halfStyle"></div>
    </div>
    <ClientOnly>
      <ViewerRightButton ref="rightButton" />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { ViewerEvent } from '@speckle/viewer'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const rendererparent = ref<HTMLElement>()
const rightButton = ref()
const tourStage = useTourStageState()

const {
  instance: viewer,
  container,
  init: { promise: isInitializedPromise }
} = useInjectedViewer()

const {
  ui: {
    filters: { selectedObjects },
    vjWidth
  }
} = useInjectedViewerState()
const selectIds = computed(() => selectedObjects.value.map((obj) => String(obj.id)))

const props = defineProps({
  rightWidth: {
    type: Number,
    default: 50
  }
})

let currentRightClick = {
  x: 0,
  y: 0
}
const onContextMenu = (e: MouseEvent) => {
  currentRightClick = { x: e.x, y: e.y }
}
const onRightClick = () => {
  const ids = selectIds.value
  // 没有选择数据时弹窗提示
  // if (!ids || ids.length <= 0) {
  //   return
  // }
  // 打开弹窗
  rightButton.value &&
    rightButton.value.setState({
      optionsComponentX: currentRightClick.x,
      optionsComponentY: currentRightClick.y,
      rightMenushow: true,
      ids
    })
}
const halfStyle = ref({ width: '100vw' })

emit.on(MessageType.REFRESH_3DView, () => {
  halfStyle.value = { width: String(100 - props.rightWidth) + 'vw' }
  nextTick(() => {
    viewer.resize()
  })
})

onMounted(async () => {
  if (!process.client) return
  await isInitializedPromise
  container.style.display = 'block'
  rendererparent.value?.appendChild(container)

  viewer.resize()
  viewer.on(ViewerEvent.Contextmenu, onRightClick)

  tourStage.value.isShowDWG = false
  viewer.cameraController.setViewCanonical('3d', true)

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
