<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <FormButton
        size="xs"
        text
        :icon-left="PlusIcon"
        :disabled="selectedIndex < 0"
        @click="setObjectColors"
      >
        应用
      </FormButton>
      <FormButton
        size="xs"
        text
        :icon-left="MinusIcon"
        :disabled="selectedIndex < 0"
        @click="removeObjectColors"
      >
        删除
      </FormButton>

      <FormButton size="xs" text @click="resetObjectColors">重置</FormButton>
    </template>
    <div class="flex flex-col px-2">
      <ElScrollbar style="height: 300px">
        <div class="flex flex-wrap justify-center">
          <template v-if="colorTableData?.length > 0">
            <div
              v-for="(item, index) in colorTableData"
              :key="index"
              class="list-item"
              :style="{ marginRight: index % 2 === 0 ? '16px' : '0' }"
              @click="handleItemClick(index)"
            >
              <div
                class="img-box"
                :style="{ border: index === selectedIndex ? '2px solid #4080ff' : '' }"
              >
                <img class="item-img" style="width: 100%" :src="item?.url" alt="" />
              </div>
              <div class="w-full flex flex-row justify-between items-center mt-1">
                <div style="font-size: 12px">
                  {{ item.snapshotName }}
                </div>
                <div style="font-size: 12px">
                  {{ item.userName }}
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <ElEmpty description="还没有模型快照" class="empty">
              <template #image>
                <img src="~~/assets/images/empty-box.png" alt="" />
              </template>
            </ElEmpty>
          </template>
        </div>
      </ElScrollbar>
    </div>
  </ViewerLayoutPanel>
</template>
<script setup lang="ts">
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { getSnapshot, removeSnapshot } from '~~/lib/auth/services/model'
import { MinusIcon, PlusIcon } from '@heroicons/vue/24/outline'
import { Vector3 } from 'three'
const { instance } = useInjectedViewer()
const {
  ui: { colorTableData, columnColor },
  resources: {
    response: { resourceItems }
  }
} = useInjectedViewerState()

const selectedIndex = ref(-1)
const handleItemClick = (index: number) => {
  selectedIndex.value = index
}

const getList = async () => {
  let list = [] as any
  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const res = await getSnapshot({ commitId: resouceID })
    list = [...list, ...res]
  }
  colorTableData.value = list
  console.log(list)
}

const setObjectColors = () => {
  const { colorData, modelData, cameraData } = colorTableData.value[selectedIndex.value]
  const snapshotList = JSON.parse(colorData)
  const modelDataList = JSON.parse(modelData)
  const camera = JSON.parse(cameraData)
  console.log(modelDataList, snapshotList, camera)

  // 设置位置快照
  instance.selection.setObjectPosition(modelDataList)
  // 设置颜色快照
  instance.selection.setUserObjectColors(snapshotList)

  instance
    .getRenderer()
    ?.speckleCamera?.controls?.fromPositionAndTarget(
      new Vector3(camera.position.x, camera.position.y, camera.position.z),
      new Vector3(camera.target.x, camera.target.y, camera.target.z)
    )

  //   instance
  //     .getRenderer()
  //     ?.speckleCamera?.controls?.setLookAt(
  //       camera.position.x,
  //       camera.position.y,
  //       camera.position.z,
  //       camera.target.x,
  //       camera.target.y,
  //       camera.target.z,
  //       true
  //     )
}

const removeObjectColors = async () => {
  const { id } = colorTableData.value[selectedIndex.value]
  const res = await removeSnapshot({ ids: id })
  if (res.code === 200) {
    ElMessage({
      message: '删除成功',
      type: 'success'
    })
    getList()
  } else {
    ElMessage({
      message: res.msg || '删除失败',
      type: 'warning'
    })
  }
}

// 重置
const resetObjectColors = () => {
  instance.selection.resetColor()
  instance.selection.clearChangedColorObj()
  instance.selection.resetAllObject()

  columnColor.value = []
}

onMounted(async () => {
  getList()
})
</script>

<style scoped>
@import '~~/assets/css/public.css';

:deep() {
  .cell {
    font-size: 10px;
  }
}

.list-item {
  display: flex;
  width: 47%;
  height: 100px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-top: 6px;
}

.img-box {
  width: 100%;
  height: 80px;
  overflow: hidden;
  position: relative;
  border-radius: 8px;
  /* border: 2px solid #4080ff; */
}
.item-img {
  width: 100%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
</style>
