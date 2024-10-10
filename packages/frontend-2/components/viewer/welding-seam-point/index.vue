<!--
 * @description :
 * @author : Chi11ax
 * @date : 2024-09-19 09:29:19
 * @lastTime : 2024-10-10 15:30:39
 * @LastAuthor : Do not edit
 * @文件路径 : /components/viewer/welding-seam-point/index.vue
-->
<template>
  <div class="w-screen h-screen absolute" style="pointer-events: none">
    <div
      v-for="(item, index) in batchObjectList"
      :key="index"
      @click="() => emit('label-click', item.data)"
    >
      <div class="border" :style="{ top: item.top + 'px', left: item.left + 'px' }">
        <div :style="{ backgroundColor: item.color }" class="label">
          {{ item.data.objectName }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
import { Nullable } from '@speckle/shared'
import { PointQuery } from '@speckle/viewer'
import { round } from 'lodash-es'
import { Vector3, Vector2 } from 'three'
import { BatchObject } from '@speckle/viewer'
import { InputEvent, CameraControllerEvent } from '@speckle/viewer'
const emit = defineEmits(['label-click'])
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
    console.log(batchObjectList)

    let locList: any[] = []
    batchObjectList.value.forEach((item: any) => {
      const center = item.batchObject.aabb.getCenter(new Vector3())
      const screenLoc = calculate(center)
      const res = locList.find((loc) => {
        const dis = loc.distanceTo(new Vector2(screenLoc.x, screenLoc.y))
        console.log(dis)
        if (dis < 5) return true
      })
      const x = screenLoc.x + (res ? 50 : 0)
      const y = screenLoc.y + (res ? 50 : 0)
      locList.push(new Vector2(x, y))
      item.top = y
      item.left = x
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
  padding: 2px;
  border-radius: 6px;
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
  padding: 4px;

  /* background-color: #b1b1b1; */
  color: #ffffff;
  text-align: center;
  font-size: 13px;
  line-height: 22px;
  border-radius: 4px;
}
</style>
