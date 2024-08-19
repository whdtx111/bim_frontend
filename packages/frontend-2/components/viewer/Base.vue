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

let currentRightClick = {
  x: 0,
  y: 0
}
const onContextMenu = (e: MouseEvent) => {
  console.log('rightClick', e)
  currentRightClick = { x: e.x, y: e.y }
}
const vjShow = ref(false)
const onRightClick = () => {
  console.log('onRightClick', currentRightClick)
  const ids = selectIds.value
  rightButton.value &&
    rightButton.value.setState({
      optionsComponentX: currentRightClick.x,
      optionsComponentY: currentRightClick.y,
      rightMenushow: true,
      ids
    })
}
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

onMounted(async () => {
  if (!process.client) return
  viewer.on(ViewerEvent.Contextmenu, onRightClick)
  await isInitializedPromise
  container.style.display = 'block'
  rendererparent.value?.appendChild(container)

  viewer.resize()

  tourStage.value.isShowDWG = false
  viewer.cameraController.setViewCanonical('3d', true)

  // Not needed
  // viewer.cameraHandler.onWindowResize()
})

onBeforeUnmount(() => {
  if (!process.client) return
  viewer.removeListener(ViewerEvent.Contextmenu, onRightClick)

  container.style.display = 'none'
  //模型退出时候, 重置装箱状态
  viewer.categorize.compose()
  viewer.selection.toggleGizmo(false)
  document.body.appendChild(container)
})
</script>
