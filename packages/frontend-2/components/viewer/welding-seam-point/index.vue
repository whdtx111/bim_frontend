<!--
 * @description : 
 * @author : Chi11ax
 * @date : 2024-09-19 09:29:19
 * @lastTime : 2024-09-24 10:29:30
 * @LastAuthor : Do not edit
 * @文件路径 : /components/viewer/welding-seam-point/index.vue
-->
<template>
  <div class="w-screen h-screen absolute" style="pointer-events: none">
    <ElButton
      v-for="(item, index) in batchObjectList"
      :key="index"
      @click="() => emit('label-clikc', item.data)"
    >
      <div class="border1" :style="{ top: item.top + 'px', left: item.left + 'px' }">
        <div :style="{ backgroundColor: item.color }" class="label">
          {{ index + 1 }}
        </div>
      </div>
    </ElButton>
  </div>
</template>

<script setup lang="ts">
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
import { Nullable } from '@speckle/shared'
import { PointQuery } from '@speckle/viewer'
import { round } from 'lodash-es'
import { Vector3 } from 'three'
import { BatchObject } from '@speckle/viewer'
import { InputEvent, UpdateFlags, CameraControllerEvent } from '@speckle/viewer'
const emit = defineEmits(['label-clikc'])
const props: any = defineProps({
  weldCheckedData: {
    type: Array
  }
})

watch(
  () => props.weldCheckedData,
  (val) => {
    getBatchObject()
  }
)

const { instance } = useInjectedViewer()
const batchObjectList = ref<any[]>([])
const getBatchObject = () => {
  batchObjectList.value = []
  props.weldCheckedData.forEach((item) => {
    const nodes: any[] = instance.getWorldTree().findId(item.objectId)
    nodes.forEach((node) => {
      const rvsNodes = instance
        .getWorldTree()
        .getRenderTree()
        .getRenderViewNodesForNode(node, node)
        .map((rvNode) => rvNode.model.renderView)
      rvsNodes.forEach((rvsNode) => {
        const batchObject = instance.getRenderer().getObject(rvsNode)
        if (batchObject && !batchObjectList.value.includes(batchObject))
          batchObjectList.value.push({
            batchObject,
            top: 0,
            left: 0,
            color: item.color,
            data: item
          })
      })
    })
  })
}

const calculate = (v3: Vector3) => {
  let targetLoc: Nullable<{ x: number; y: number }> = null
  const targetProjectionResult = instance.query<PointQuery>({
    point: v3,
    operation: 'Project'
  })
  targetLoc = instance.Utils.NDCToScreen(
    targetProjectionResult.x,
    targetProjectionResult.y,
    document.body.clientWidth,
    document.body.clientHeight
  )

  // round it out
  if (targetLoc) {
    targetLoc.x = round(targetLoc.x)
    targetLoc.y = round(targetLoc.y)
  }
  return targetLoc
}
const updatePoisition = () => {
  if (batchObjectList && batchObjectList.value.length > 0) {
    batchObjectList.value.forEach((item: any) => {
      const center = item.batchObject.aabb.getCenter(new Vector3())
      const screenLoc = calculate(center)
      item.top = screenLoc.y
      item.left = screenLoc.x
    })
  }
}
instance.getRenderer().input.on(InputEvent.PointerMove, updatePoisition)
instance.getRenderer().input.on(InputEvent.KeyUp, updatePoisition)
instance
  .getRenderer()
  .cameraProvider.on(CameraControllerEvent.FrameUpdate, updatePoisition)
</script>
<style>
.border {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  position: absolute;
  top: 200px;
  left: 200px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
}
.border1 {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  position: absolute;
  top: 300px;
  left: 300px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  transform: translate(-50%, -50%);
}
.label {
  width: 30px;
  height: 30px;
  /* background-color: #b1b1b1; */
  color: #ffffff;
  text-align: center;
  font-size: 24px;
  line-height: 30px;
  border-radius: 50%;
}
</style>
