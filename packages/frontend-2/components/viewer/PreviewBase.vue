<template>
  <div>
    <div @contextmenu="onContextMenu($event)">
      <div
        ref="rendererparent"
        data-viewer-renderer
        class="absolute w-full h-full"
        :style="halfStyle"
      ></div>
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
import { debounce } from 'lodash'

const rendererparent = ref<HTMLElement>()
const rightButton = ref()
const tourStage = useTourStageState()
const props = defineProps<{
  rightWidth: number
}>()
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

const contextMenuEvent = ref<MouseEvent | null>(null)
const viewerContextMenuEvent = ref<boolean | null>(null)
const eventPostion = ref({ x: 0, y: 0 })
const handleBothEvents = debounce(() => {
  if (contextMenuEvent.value && viewerContextMenuEvent.value) {
    const ids = selectIds.value
    rightButton.value &&
      rightButton.value.setState({
        optionsComponentX: eventPostion.value.x,
        optionsComponentY: eventPostion.value.y,
        rightMenushow: true,
        ids
      })
    // 重置事件
    eventPostion.value = { x: 0, y: 0 }
    contextMenuEvent.value = null
    viewerContextMenuEvent.value = null
  }
}, 100)

const onContextMenu = (e: MouseEvent) => {
  eventPostion.value = { x: e.x, y: e.y }
  contextMenuEvent.value = e
  handleBothEvents()
}
const onRightClick = (e: boolean) => {
  viewerContextMenuEvent.value = e
  handleBothEvents()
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
  viewer.removeListener(ViewerEvent.Contextmenu, onRightClick)
})
</script>
