<template>
  <div>
    <div @contextmenu="onContextMenu($event)">
      <div
        ref="rendererparent"
        data-viewer-renderer
        class="absolute w-full h-full"
        :style="halfStyle"
      ></div>
      <ViewerWeldingSeamPoint class="z-20" v-bind="$attrs" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { ViewerEvent } from '@speckle/viewer'
import { useViewerEventListener } from '~~/lib/viewer/composables/viewer'

import { isNonNullable } from '~~/lib/common/helpers/utils'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { messageTypes } from 'element-plus'
import { emitter, showConfirm } from '#vjmap/utils/ui'
import { debounce } from 'lodash'

const rendererparent = ref<HTMLElement>()
const rightButton = ref()
const vjMapRef = ref()
const relatedDrawRef = ref()
const tourStage = useTourStageState()

const {
  instance: viewer,
  container,
  init: { promise: isInitializedPromise }
} = useInjectedViewer()

const {
  ui: {
    filters: { selectedObjects },
    vjWidth,
    categoryTreeWidth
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

const halfStyle = ref({ width: '100%' })

useViewerEventListener(ViewerEvent.LoadComplete, () => {
  //这里重置下vjmap的大小
  emit.emit(MessageType.REFRESH_VJ)
})

onMounted(async () => {
  if (!process.client) return
  await isInitializedPromise
  container.style.display = 'block'
  rendererparent.value?.appendChild(container)

  viewer.resize()

  tourStage.value.isShowDWG = false
  viewer.cameraController.setViewCanonical('3d', true)

  // Not needed
  // viewer.cameraHandler.onWindowResize()
  viewer.on(ViewerEvent.Contextmenu, onRightClick)
})

onBeforeUnmount(() => {
  if (!process.client) return
  viewer.removeListener(ViewerEvent.Contextmenu, onRightClick)
})
</script>
