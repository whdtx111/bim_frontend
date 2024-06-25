<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      v-loading="dialog.loading"
      width="480"
      title="关联图纸"
      draggable
      modal-class="related-drawing"
      append-to-body
      :close-on-click-modal="false"
      :modal="false"
      @close="handleClose"
    >
      <div class="steps">
        <template v-for="(item,index) in steps.list" :key="index">
          <div class="steps-item" :class="{active : index === steps.current}">
            <div class="circle rounded-full">{{ index + 1 }}</div>
            <div class="ml-3 flex-1">
              <div class="flex items-center justify-between relative">
                <div>
                  <span class="title">{{ item.title }}</span>
                  <span v-show="index < steps.current" class="tag ml-4">
                        <ElTag type="success">完成</ElTag>
                      </span>
                </div>
                <div v-show="index === 0" class="absolute right-0">
                  <ElSelect v-model="steps.cutDirection" placeholder="请选择剖切方位" size="default" class="w-[160px]" @change = "handleSelectCutDirection">
                    <ElOption
                      v-for="{label,value} in steps.curDirectionList" :key="value" :value="value"
                      :label="label"></ElOption>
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
          <ElButton size="default" type="primary" @click="handleNext">{{ nextBtnText }}</ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { useInjectedViewer, useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { emitter } from '#vjmap/utils/ui'
import { ClipDirection } from '@speckle/viewer/dist/modules/extensions/DiagramModelLinkage'

const { instance: viewer } = useInjectedViewer()
const {
  ui: { vjData }
} = useInjectedViewerState()

const map = vjData.value.map
const svc = map.getService()

const dialog = ref({
  visible: false,
  loading: true
})
const steps  = ref({
  current: 0,
  cutDirection: '',
  curDirectionList: [
    { label: '前面', value: 'front' },
    { label: '后面', value: 'back' },
    { label: '左侧', value: 'left' },
    { label: '右侧', value: 'right' },
    { label: '上面', value: 'top' },
    { label: '下面', value: 'bottom'}
  ],
  list: [
    {
      title: '选择剖切面',
      subTitle: '请从六个面中选择一个需要剖切的面'
    },
    {
      title: '剖切工具完成面剖切',
      subTitle: '使用面剖切工具完成需要定位的剖切面'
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
  const current = unref(steps).current
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return stepPrevBtnTextMap?.[current] ?? '上一步'
})

const nextBtnText = computed(() => {
  const stepNextBtnTextMap: any = {
    2: '确认选点',
    3: '确认选点',
    4: '完成关联'
  }
  const current = unref(steps).current
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return stepNextBtnTextMap?.[current] ?? '下一步'
})

const handleSelectCutDirection = () => {
  const {cutDirection}  = unref(steps)
  viewer.diagramModelLinkage.toggle()
  viewer.diagramModelLinkage.setDirection(cutDirection as ClipDirection);
}

const handlePrev = () => {
  const { current } = unref(steps)
  debugger;
  if (current === 0) {
    handleClose()
  }
  if (current === 2) {
    viewer.selection.enabled = true     //允许选点
  }
  if(current === 3){
    viewer.diagramModelLinkage.clearPoint()
    viewer.diagramModelLinkage.initSelectPoint()
  }
  if(current === 4){
    emitter.emit('resetVjMapMark')
  }
  if(current > 0){
    steps.value = {
      ...unref(steps),
      current: current - 1
    }
  }
}
const handleNext = () => {
  const { current } = unref(steps)
  if(current === 1){
    viewer.selection.enabled = false   //此操作是避免选点操作跟构件选择的事件冲突
    viewer.diagramModelLinkage.initSelectPoint()
  }
  if(current === 4){
    emitter.emit('exportVjMapToPdf',{map,svc})
  }
  steps.value = {
    ...unref(steps),
    current: current + 1
  }
}
const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  steps.value = {
    ...unref(steps),
    current: 0,
    cutDirection: '',
  }
  if(viewer.diagramModelLinkage.enabled){
    viewer.diagramModelLinkage.toggle()
    viewer.diagramModelLinkage.clearPoint()
  }
}

defineExpose({
  handleOpen
})
</script>
<style scoped lang="scss">
.steps {
  &-item {
    &.active {
      background: #A3D9FF26;
    }

    display: flex;
    padding: 16px 12px 6px 12px;

    .circle {
      background: #D9ECFF;
      width: 26px;
      height: 26px;
      text-align: center;
      line-height: 24px;
    }

    .title {
      //styleName: regular/medium;
      font-family: Inter;
      font-size: 14px;
      font-weight: 400;
      line-height: 24px;
      text-align: left;
      color: #000000;
    }

    .sub-title {
      //styleName: regular/base;
      font-family: Inter;
      font-size: 12px;
      font-weight: 400;
      line-height: 22px;
      text-align: left;
      color: #86909C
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
      padding: 12px;
    }
  }
}
</style>
