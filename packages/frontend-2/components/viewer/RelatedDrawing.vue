<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      width="360"
      title="关联图纸"
      draggable
      modal-class="related-drawing"
      append-to-body
      :close-on-click-modal="false"
      :modal="false"
      @close="handleClose"
    >
      <div class="steps">
        <template v-for="(item, index) in steps.list" :key="index">
          <div class="steps-item" :class="{ active: index === steps.current }">
            <div class="circle rounded-full" :class="{ finish: index < steps.current }">
              {{ index + 1 }}
            </div>
            <div class="text ml-3 flex-1">
              <div class="flex items-center justify-between relative">
                <div>
                  <span class="title">{{ item.title }}</span>
                </div>
                <div v-show="index === 0" class="absolute ml-4 !right-0">
                  <ElSelect
                    v-model="steps.cutDirection"
                    placeholder="请选择剖切方位"
                    class="!w-[120px]"
                    clearable
                    @change="handleSelectCutDirection"
                  >
                    <ElOption
                      v-for="{ label, value } in steps.curDirectionList"
                      :key="value"
                      :value="value"
                      :label="label"
                    ></ElOption>
                  </ElSelect>
                </div>
              </div>
              <div class="sub-title mt-1 mb-1">{{ item.subTitle }}</div>
            </div>
          </div>
        </template>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <ElButton size="default" @click="handlePrev">{{ prevBtnText }}</ElButton>
          <ElButton
            :loading="dialog.loading"
            size="default"
            type="primary"
            @click="handleNext"
          >
            {{ nextBtnText }}
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~/lib/viewer/composables/setup'
import { emitter } from '#vjmap/utils/ui'
import { ClipDirection } from '@speckle/viewer/dist/modules/extensions/DiagramModelLinkage'
import { ElMessage } from 'element-plus'
import { onUnmounted } from 'vue'
import { imageBase64 } from '~~/lib/auth/services/model'

const { instance: viewer } = useInjectedViewer()
const {
  ui: { vjData }
} = useInjectedViewerState()

const emit = defineEmits(['drawPoint'])

const dialog = ref({
  visible: false,
  loading: false
})
const steps = ref({
  current: 0,
  cutDirection: '',
  curDirectionList: [
    { label: '前面', value: 'front' },
    { label: '后面', value: 'back' },
    { label: '左侧', value: 'left' },
    { label: '右侧', value: 'right' },
    { label: '上面', value: 'top' },
    { label: '下面', value: 'bottom' }
  ],
  list: [
    {
      title: '选择剖切面并完成剖切',
      subTitle: '请选择需要剖切的面并在模型上完成剖切'
    },
    {
      title: '选择模型基准点',
      subTitle: '请在模型上选择两个对其基准点'
    },
    {
      title: '选择图纸基准点',
      subTitle: '请在图纸上选择两个对其基准点'
    },
    {
      title: '确认关联',
      subTitle: '请检查确认模型与图纸关联位置'
    }
  ]
})

const prevBtnText = computed(() => {
  const stepPrevBtnTextMap: any = {
    0: '取消'
  }
  const current = unref(steps).current?.toString()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return stepPrevBtnTextMap?.[current] ?? '上一步'
})

const nextBtnText = computed(() => {
  const stepNextBtnTextMap: any = {
    2: '确认选点',
    3: unref(dialog).loading ? '关联中...' : '完成关联'
  }
  const current = unref(steps).current
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return stepNextBtnTextMap?.[current] ?? '下一步'
})

const handleSelectCutDirection = () => {
  const { cutDirection } = unref(steps)
  if (!viewer.diagramModelLinkage.enabled) {
    viewer.diagramModelLinkage.toggle()
  }
  viewer.diagramModelLinkage.setDirection(cutDirection as ClipDirection)
}

const handlePrev = () => {
  const { current } = unref(steps)
  if (current === 0) {
    handleClose()
    handleInit()
  }
  if (current === 1) {
    //viewer.selection.enabled = true     //允许选点
    viewer.diagramModelLinkage.clearPoint()
    viewer.diagramModelLinkage.toggle()
    handleSelectCutDirection()
  }
  if (current === 2) {
    handleRemovePoint()
    viewer.diagramModelLinkage.clearPoint()
    viewer.diagramModelLinkage.initSelectPoint()
  }
  if (current === 3) {
    handleRemovePoint()
    //emitter.emit('resetVjMapMark')
  }
  if (current > 0) {
    steps.value = {
      ...unref(steps),
      current: current - 1
    }
  }
}
const handleNext = () => {
  const { current, cutDirection } = unref(steps)
  const { point1, point2 } = viewer.diagramModelLinkage
  if (current === 0) {
    if (!cutDirection) {
      ElMessage.warning('请选择剖切方位')
      return false
    } else {
      viewer.selection.enabled = false //此操作是避免选点操作跟构件选择的事件冲突
      viewer.diagramModelLinkage.initSelectPoint()
    }
  }
  if (current === 1) {
    if (!point1 || !point2) {
      ElMessage.warning('请选择两个模型基准点')
      return false
    }
    const map = vjData.value.map
    emit('drawPoint', { map })
  }
  if (current === 2) {
  }
  if (current === 3) {
    const map = vjData.value.map
    const svc = map.getService()
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    //这里替换成直接通过wms接口生成图片
    exportImage(map, svc)
    //emitter.emit('exportVjMapToPdf', { map, svc })
  }
  if (current < 3) {
    steps.value = {
      ...unref(steps),
      current: current + 1
    }
  }
}
const exportImage = async (map: any, svc: any) => {
  const bounds = map.getGeoBounds()
  const pictureWidth = 1024 //图片宽度
  const wmsUrl = svc.wmsTileUrl({
    width: pictureWidth,
    height: Math.round((pictureWidth * bounds.height()) / bounds.width()),
    srs: '',
    bbox: bounds.toString(),
    transparent: false,
    backgroundColor: 'rgba(0,0,0,100)'
  })
  //获取对应url的base64
  const base64 = await imageBase64({ url: wmsUrl })
  console.log('当前图片的宽高为: ', bounds.width(), bounds.height())

  viewer.diagramModelLinkage.receiveBase64Map(
    base64.data,
    bounds.width(),
    bounds.height()
  )
  handleGetTwoPointPosition(map)
  handleComplete()
}

//清除图纸选点
const handleRemovePoint = () => {
  const map = vjData.value.map
  const draw = map?.getDrawLayer()
  draw?.deleteAll()
}
//清除模型选点
const handleRemovePointModel = () => {
  viewer.diagramModelLinkage.clearPoint()
}

const handleToggleModel = () => {
  if (viewer.diagramModelLinkage.enabled) {
    viewer.diagramModelLinkage.toggle()
  }
  handleRemovePointModel()
}

const handleGetTowPointPositionData = (map: any) => {
  const draw = map.getDrawLayer()
  let data = draw.getAll()
  if (draw.getSelectedIds().length) {
    // 如果有选择的，则看选择的数据
    data = draw.getSelected()
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

//获取图纸2个选点位置和模型对应
const handleGetTwoPointPosition = (map: any) => {
  const pointExChange = (point: any) => {
    // eslint-disable-next-line no-unsafe-optional-chaining
    const [x, y] = point?.geometry.coordinates
    return {
      x,
      y
    }
  }
  const cadPoint = (data: any) => {
    const { features } = map.fromLngLat(data)
    const [point1, point2] = features
    return [pointExChange(point1), pointExChange(point2)]
  }
  const data = handleGetTowPointPositionData(map)
  console.log('给出的双点坐标为..', ...cadPoint(data))
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  // viewer.diagramModelLinkage.receiveV2FromVjmap(...screenPoint(data))
  viewer.diagramModelLinkage.receiveV2FromVjmap(...cadPoint(data))
}

const handleComplete = () => {
  ElMessage({
    message: '操作成功',
    type: 'success'
  })
  handleClose()
  handleRemovePoint()
  handleRemovePointModel()
  handleInitView()
  emitter.emit('related', true)
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false,
    loading: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  handleInit()
}

const handleInitView = () => {
  viewer.cameraController.setViewCanonical('top', true)
}

const handleCompleteRelate = (data: any) => {
  const { imageDataURL, canvas, map } = data
  handleGetTwoPointPosition(map)
  handleComplete()
  // viewer.diagramModelLinkage.receiveBase64Map(
  //   imageDataURL,
  //   bounds.width(),
  //   bounds.height()
  // )
}

const handleListener = () => {
  emitter.on('completeRelate', (data) => {
    handleCompleteRelate(data)
  })
}

const handleInit = () => {
  steps.value = {
    ...unref(steps),
    current: 0,
    cutDirection: ''
  }
  handleRemovePoint()
  handleToggleModel()
  handleInitView()
}

onMounted(() => {
  handleListener()
})

onUnmounted(() => {
  handleInit()
})

defineExpose({
  handleOpen,
  handleInit
})
</script>

<style scoped lang="scss">
.steps {
  &-item {
    &.active {
      .circle {
        opacity: 1;
      }

      .text {
        opacity: 1;

        .title {
          color: #000000;
        }
      }
    }

    display: flex;
    padding: 6px 12px 6px 12px;

    .circle {
      &.finish {
        background: #f0f9eb;
        color: #67c23a;
        opacity: 1;
      }

      opacity: 0.4;
      background: #d9ecff;
      color: #165dff;
      width: 26px;
      height: 26px;
      text-align: center;
      line-height: 24px;
    }

    .text {
      opacity: 0.4;

      .title {
        //styleName: regular/medium;
        font-family: Inter;
        font-size: 14px;
        font-weight: 400;
        line-height: 22px;
        color: #909399;
      }

      .sub-title {
        //styleName: regular/extra-small;
        font-family: Inter;
        font-size: 12px;
        font-weight: 400;
        line-height: 20px;
        color: #86909c;
      }
    }
  }
}
</style>

<style lang="scss">
.related-drawing {
  pointer-events: none;

  .el-dialog {
    pointer-events: auto;

    &__body {
    }
  }
}
</style>
