<template>
  <div>
    <div @contextmenu="onContextMenu($event)">
      <div ref="rendererparent" class="absolute w-full h-full" :style="halfStyle"></div>
    </div>
    <ClientOnly>
      <Vjmap v-show="vjShow"></Vjmap>
      <ViewerRightButton ref="rightButton" />
      <ViewerRelatedDrawing ref = "relatedDrawRef"/>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
const {
  ui: { vjWidth }
} = useInjectedViewerState()
import { ViewerEvent } from '@speckle/viewer'
import { isNonNullable } from '~~/lib/common/helpers/utils'
import { emitter ,showConfirm} from '#vjmap/utils/ui'

const rendererparent = ref<HTMLElement>()
const rightButton = ref()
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
    vjData
  }
} = useInjectedViewerState()
const selectIds = computed(() => selectedObjects.value.map((obj) => String(obj.id)))

let currentRightClick = {
  x: 0,
  y: 0
}
const onContextMenu = (e: MouseEvent) => {
  currentRightClick = { x: e.x, y: e.y }
}
const vjShow = ref(false)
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
const halfStyle = ref({ width: '100%' })

emitter.on('refresh3DView', () => {
  halfStyle.value = { width: String(100 - vjWidth.value) + 'vw' }
  nextTick(() => {
    viewer.resize()
  })
})

const handleUnRelatedPop = async () => {
  await showConfirm('请先手动完成图模定位',`未关联图纸和模型`,'去关联')
  relatedDrawRef.value.handleOpen()
}
watch(
  () => tourStage.value.isShowDWG,
  (newValue) => {
    handleUnRelatedPop()
    vjShow.value = newValue
    halfStyle.value = newValue
      ? { width: String(100 - vjWidth.value) + 'vw' }
      : { width: '100vw' }
    nextTick(() => {
      // if (vjData.value.map) {
      //   // console.log('bounds', vjData.value.map.getBounds())
      //   vjData.value.map.resize()
      // }
      emitter.emit('refreshVjmap')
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
