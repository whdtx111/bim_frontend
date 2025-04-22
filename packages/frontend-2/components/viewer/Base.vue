<template>
  <div>
    <div @contextmenu="onContextMenu($event)">
      <div ref="rendererparent" class="absolute w-full h-full" :style="halfStyle"></div>
    </div>
    <ClientOnly>
      <Vjmap
        v-show="vjShow"
        ref="vjMapRef"
        @un-related-pop="handleUnRelatedPop"
        @init="handleInit"
      ></Vjmap>
      <VsleemVlseem v-show="vlseemShow"></VsleemVlseem>

      <ViewerRightButton ref="rightButton" />
      <ViewerRelatedDrawing ref="relatedDrawRef" @drawPoint="handleDrawPoint" />
    </ClientOnly>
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

const vjShow = ref(false)
const vlseemShow = ref(false)

const halfStyle = ref({ width: '100%' })

useViewerEventListener(ViewerEvent.LoadComplete, () => {
  //这里重置下vjmap的大小
  emit.emit(MessageType.REFRESH_VJ)
})

emit.on(MessageType.REFRESH_3DView, () => {
  const { isStructure, isShowDWG } = tourStage.value
  const vjW = isShowDWG ? vjWidth.value : 0
  const structureW = isStructure
    ? Number(((categoryTreeWidth.value / document.body.clientWidth) * 100).toFixed(0))
    : 0
  const width = 100 - (isShowDWG * isStructure ? vjW : vjW + structureW)
  halfStyle.value = { width: String(width) + 'vw' }
  nextTick(() => {
    viewer.resize()
  })
})

const handleUnRelatedPop = () => {
  showConfirm('请先手动完成图模定位', `未关联图纸和模型`, '去关联').then(() => {
    relatedDrawRef.value.handleOpen()
  })
}

const handleInit = () => {
  relatedDrawRef.value.handleInit()
}

const handleDrawPoint = (data: any) => {
  vjMapRef.value?.handleDrawPoint(data)
}

watch(
  () => tourStage.value.isShowDWG,
  (newValue) => {
    if (newValue) {
      nextTick(() => {
        relatedDrawRef.value.handleInit()
      })
    }
    vjShow.value = newValue
    halfStyle.value = newValue
      ? { width: String(100 - vjWidth.value) + 'vw' }
      : { width: '100vw' }
    nextTick(() => {
      emit.emit(MessageType.REFRESH_VJ)
      viewer.resize()
      //每次进来三维切到俯视图
      viewer.cameraController.setViewCanonical('top', true)
    })
  },
  { immediate: false }
)

watch(
  () => tourStage.value.isShowVsleem,
  (newValue) => {
    vlseemShow.value = newValue
    halfStyle.value = newValue
      ? { width: String(100 - vjWidth.value) + 'vw' }
      : { width: '100vw' }
    nextTick(() => {
      viewer.resize()
      //每次进来三维切到俯视图
      viewer.cameraController.setViewCanonical('top', true)
    })
  },
  { immediate: false }
)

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

  container.style.display = 'none'
  //模型退出时候, 重置装箱状态
  viewer.categorize.compose()
  viewer.selection.toggleGizmo(false)
  document.body.appendChild(container)
  viewer.removeListener(ViewerEvent.Contextmenu, onRightClick)
})
</script>
