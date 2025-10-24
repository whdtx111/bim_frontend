<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="clearfix">
        <ElButton type="primary" link size="default" @click="dialogVisible = true">
          <div class="div-center" style="flex-direction: row">
            <ElIcon :size="16" color="#409EFF" icon="PlusIcon"><Plus /></ElIcon>
            <div style="font-size: 12px; color: #475467; margin-left: 2px">新增</div>
          </div>
        </ElButton>
        <ElButton type="primary" link size="default" @click="deleteCollection()">
          <div class="div-center" style="flex-direction: row">
            <ElIcon :size="16" color="#F56C6C"><DeleteFilled /></ElIcon>
            <div style="font-size: 12px; color: #475467; margin-left: 2px">删除</div>
          </div>
        </ElButton>
      </div>
    </template>

    <div class="flex flex-col">
      <ElScrollbar width="300px" style="padding: 10px 0px">
        <div class="relative">
          <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
          <template v-if="collectionList?.length > 0">
            <div
              v-for="(collectionItem, collectionIndex) in collectionList"
              :key="collectionIndex"
              class="group rounded-md border-l-4 transition hover:shadow-md hover:border-primarycursor-pointer"
              :class="`${
                collectionIndex === selectCollectionIndex
                  ? 'shadow-md border-primary'
                  : ' border-transparent '
              }`"
              style="width: 90%; margin-left: 10px; margin-bottom: 10px"
            >
              <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
              <div
                class="w-full bg-foundation sticky top-0 z-20 flex h-20 items-center justify-between space-x-2 p-2 transition"
                :class="`${
                  collectionIndex === selectCollectionIndex ? 'bg-primary-muted' : ''
                }`"
              >
                <div class="w-full flex items-center justify-between">
                  <div>
                    <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
                    <div
                      class="w-full flex items-center justify-start"
                      @click="collectionItemClick(collectionIndex)"
                    >
                      <span style="font-size: 18px; font-weight: 500">
                        {{ collectionItem.name }}
                      </span>
                      <span class="object-ids-number">
                        {{ collectionItem.elementIds.length }}
                      </span>
                    </div>
                    <div style="color: #909399; font-size: 14px; margin-top: 8px">
                      {{ collectionItem.modifyTime.split(' ')[0] }}
                    </div>
                  </div>
                  <div class="flex item-center justify-center">
                    <ElButton
                      type="primary"
                      link
                      size="default"
                      @click="setFilterObjectColor(collectionItem, collectionIndex)"
                    >
                      <img
                        v-if="collectionIndex !== changeColorIndex"
                        style="width: 17px"
                        src="~~/assets/images/model/adjustment_normal.svg"
                        alt="Projection"
                      />
                      <img
                        v-if="collectionIndex === changeColorIndex"
                        style="width: 17px"
                        src="~~/assets/images/model/adjustment_selected.svg"
                        alt="Projection"
                      />
                    </ElButton>
                    <ElColorPicker
                      v-model="collectionItem.color"
                      style="margin: 0 8px"
                      color-format="hex"
                      show-alpha
                    />

                    <ElPopover
                      placement="right-start"
                      :virtual-ref="buttonRef"
                      trigger="click"
                      :width="100"
                    >
                      <template #reference>
                        <ElButton type="primary" link size="default">
                          <ElIcon color="#000000"><MoreFilled /></ElIcon>
                        </ElButton>
                      </template>
                      <template #default>
                        <div
                          v-for="(item, index) in moreFilledList"
                          :key="index"
                          class="more-filled-item"
                        >
                          <ElButton
                            type="primary"
                            link
                            @click="moreFilledEvent(item, collectionIndex)"
                          >
                            <div
                              :style="
                                item.value === '2' ? 'color:#F56C6C' : 'color:#000000'
                              "
                            >
                              {{ item.name }}
                            </div>
                          </ElButton>
                        </div>
                      </template>
                    </ElPopover>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <ElEmpty description="还没有选择集" class="empty">
              <template #image>
                <img src="~~/assets/images/empty-box.png" alt="" />
              </template>
            </ElEmpty>
          </template>
        </div>
      </ElScrollbar>
    </div>
  </ViewerLayoutPanel>
  <ElDialog v-model="dialogVisible" width="850px" append-to-body>
    <template #header>
      <span style="font-weight: 500">
        {{ collectionList[selectCollectionIndex].name }}
      </span>
    </template>
    <div
      class="w-full h-full flex justify-center items-start"
      style="flex-direction: row"
    >
      <!-- 左侧筛选器 -->
      <div style="width: 300px">
        <ViewerFiltersModelFilterMain ref="modelFilterMainRef" />
        <ElButton
          style="margin-left: 10px"
          type="primary"
          link
          @click="getCollectionResult"
        >
          筛选
        </ElButton>
      </div>
      <!-- 右侧id列表 -->
      <div
        class="h-full flex justify-between items-center"
        style="flex-direction: column"
      >
        <!-- 表格 -->
        <ElScrollbar height="500px">
          <div style="width: 500px; margin-left: 20px">
            <ElTable
              ref="collectionTable"
              :data="tableData"
              style="width: 100%"
              fixed
              :header-height="28"
              cache="10"
              size="small"
              :show-overflow-tooltip="true"
              :row-key="getRowKeys"
              empty-text="暂无数据"
              class="bg-white"
              @select="handleSelectionChange"
              @select-all="handleSelectionChange"
            >
              <ElTableColumn type="selection" width="55" />
              <ElTableColumn prop="category" label="Categoty" width="120" />
              <ElTableColumn prop="type" label="Type" width="120" />
              <ElTableColumn prop="elementId" label="element id" width="120" />

              <ElTableColumn label="操作">
                <template #default>
                  <ElButton style="position: relative; left: -4px" type="primary" link>
                    <div style="color: #f53f3f">删除</div>
                  </ElButton>
                </template>
              </ElTableColumn>
            </ElTable>
          </div>
        </ElScrollbar>

        <!-- 底部按钮 -->
        <div class="flex justify-between items-center" style="width: 90%">
          <span>共 {{ tableData.length }} 项</span>
          <div>
            <ElButton
              style="margin-left: 4px"
              type="primary"
              plain
              @click="buildNewCollection"
            >
              创建新的选择集
            </ElButton>
            <ElButton
              style="margin-left: 4px"
              type="primary"
              plain
              @click="updateCollection"
            >
              更新
            </ElButton>
          </div>
        </div>
      </div>
    </div>
  </ElDialog>
  <ElDialog
    v-model="changeNameVisible"
    width="300px"
    title="重命名选择集"
    append-to-body
  >
    <div class="flex" style="flex-direction: row">
      <ElInput
        v-model="collectionList[selectCollectionIndex].name"
        style="width: 100%"
        placeholder="请输入名称"
      />
      <ElButton style="margin-left: 4px" type="primary" plain @click="changeName">
        确认
      </ElButton>
    </div>
  </ElDialog>
</template>
<script setup lang="ts">
import { hexToAlpha } from '~~/lib/viewer/helpers/comments'
import { ElButton } from 'element-plus'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { FetchService } from '~~/lib/server/fetch/service'

const fetchService = new FetchService()
const route = useRoute()
import { useAppStore } from '~~/lib/core/helpers/pinia'
const appStore = useAppStore()
const moreFilledList = ref([
  { name: '重命名', value: '0' },
  { name: '编辑选择集', value: '1' },
  { name: '删除', value: '2' }
])

const {
  viewer: { instance },
  ui: {
    filters: { selectedObjects },
    treeData,
    treeNodeDict,
    revitData
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const streamId = computed(() => route.params.id as string)
const commitId = resourceItems.value.map((item: any, index: number) => {
  return resourceItems.value[index].versionId as string
})

const collectionList = ref<any>([])
const getCollectionList = () => {
  const param = {
    commitIds: commitId,
    streamId: streamId.value
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/sp/objects/searchSelectorFilter.do', param).then((res: any) => {
      if (res.code === 200) {
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}
collectionList.value = await getCollectionList()
instance.selection.resetColor()

const modelFilterMainRef = ref()

const collectionTable = ref<any>()

//用后端存的选择集条件和id列表 再去走node服务拿筛选结果
const getCollectionResult = async () => {
  const elementIdList = modelFilterMainRef.value.elementIdList
  const conditionList = modelFilterMainRef.value.conditionList
  const param = {
    commitId,
    streamId: streamId.value,
    elementIds: elementIdList,
    conditions: conditionList
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/bff/psql/filterFromParam', param).then((res: any) => {
      if (res.code === 200) {
        tableData.value = res.data
        collectionTable.value.toggleAllSelection()
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}

const dialogVisible = ref(false)
const changeNameVisible = ref(false)
const selectCollectionIndex = ref(-1)
const moreFilledEvent = (e: any, collectionIndex: any) => {
  selectCollectionIndex.value = collectionIndex
  switch (e.value) {
    case '0': //重命名
      changeNameVisible.value = true
      break
    case '1': //编辑选择集
      dialogVisible.value = true
      break
    case '2': {
      // 删除
      deleteCollection(collectionList.value[collectionIndex].id as string)
      break
    }
  }
}

//筛选器组件
watch(dialogVisible, (val) => {
  if (val) {
    nextTick(() => {
      modelFilterMainRef.value.setData(
        collectionList.value[selectCollectionIndex.value]
      )
      getCollectionResult()
    })
  }
})

const changeName = () => {
  const param = {
    id: collectionList.value[selectCollectionIndex.value].id,
    name: collectionList.value[selectCollectionIndex.value].name
  }
  return new Promise((resolve, reject) => {
    fetchService.bodyPost('/sp/objects/updateName.do', param).then((res: any) => {
      if (res.code === 200) {
        resolve(res.data)
        changeNameVisible.value = false
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}

const deleteCollection = (
  id: string = collectionList.value[selectCollectionIndex.value].id
) => {
  const param = {
    id
  }
  return new Promise((resolve, reject) => {
    fetchService
      .bodyPost('/sp/objects/deleteSelectorById.do', param)
      .then((res: any) => {
        if (res.code === 200) {
          resolve(res.data)
          collectionList.value.splice(selectCollectionIndex.value, 1)
        } else {
          ElMessage({
            type: 'warning',
            message: res.msg
          })
          reject(res.msg)
        }
      })
  })
}

const buildNewCollection = () => {
  const elementIdList = modelFilterMainRef.value.elementIdList
  const conditionList = modelFilterMainRef.value.conditionList
  console.log(elementIdList, conditionList)

  const selectIds = modelFilterMainRef.value.checkedNodes.map((item: any) => {
    return item.id as string
  })

  const param = {
    commitIds: commitId,
    streamId: streamId.value,
    elementIds: elementIdList,
    conditions: conditionList,
    modifyUser: 'admin',
    name: '',
    color: '',
    selectIds
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/sp/objects/addSelector.do', param).then((res: any) => {
      if (res.code === 200) {
        ElMessage.success('保存成功')
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}

const updateCollection = () => {
  const elementIdList = multipleSelection.value.map((item: any) => {
    return item.elementId
  })
  const conditionList = modelFilterMainRef.value.conditionList

  const selectIds = modelFilterMainRef.value.checkedNodes.map((item: any) => {
    return item.id as string
  })

  const param = {
    commitIds: commitId,
    streamId: streamId.value,
    elementIds: elementIdList,
    conditions: conditionList,
    modifyUser: 'admin',
    selectIds,
    id: collectionList.value[selectCollectionIndex.value].id
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/sp/objects/updateSelector.do', param).then((res: any) => {
      if (res.code === 200) {
        ElMessage.success('保存成功')
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}

const changeColorIndex = ref(-1)

//把elementIds转换成objectIds 再着色
const setFilterObjectColor = (collectionItem: any, collectionIndex: number) => {
  //   instance.selection.resetColor()
  //   instance.selection.removeSelection()
  if (changeColorIndex.value === collectionIndex) {
    changeColorIndex.value = -1
    instance.selection.resetColor()
    return
  } else {
    instance.selection.resetColor()
    instance.selection.removeSelection()
    changeColorIndex.value = collectionIndex
  }

  const objectId = collectionItem.elementIds.map((item: any) => {
    return revitData.value.revitId2Id[item]
  })
  const result = hexToAlpha(collectionItem.color)

  const groups = [{ objectIds: objectId, color: result.color, alpha: result.opacity }]
  instance.selection.setUserObjectColors(groups)
}

interface CollectionType {
  category: string
  family: string
  type: string
  objId: string
  elementId: string
}

const tableData = ref<CollectionType[]>([])

const multipleSelection = ref<CollectionType[]>([])
const handleSelectionChange = (val: any) => {
  multipleSelection.value = val
}

const collectionItemClick = (index: number) => {
  selectCollectionIndex.value = index
  const item = collectionList.value[index]
  const objectIds = item.elementIds.map((item: any) => {
    return revitData.value.revitId2Id[item]
  })
  instance.selection.removeSelection()
  instance.selection.selectObjects(objectIds)
}
</script>

<style scoped lang="scss">
.div-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
.child-div {
  width: 99%;
  height: 84px;
  border-radius: 6px 4px 4px 6px;
  background-color: #f2f7fe;
  overflow: hidden;
  position: absolute;
  left: 3px;
  top: 0;
  padding: 12px;
}
.object-ids-number {
  padding: 2px 8px 2px 8px;
  font-size: 14px;
  border-radius: 12px;
  background-color: #eaecf0;
  margin-left: 10px;
}
.more-filled-item {
  height: 36px;
  line-height: 36px;
  width: 100%;
  text-indent: 6px;
}
.more-filled-item:hover {
  background-color: #f5f7fa;
}

.dialogBody {
  width: 1000px;
  height: 380px;
  flex-direction: row;
}

.dialog-left {
  width: 250px;
  flex-direction: column;
}

:deep() {
  .cell {
    font-size: 10px;
  }

  .el-checkbox__label {
    width: 215px;
    overflow: hidden;
    -o-text-overflow: ellipsis;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.form-con {
  padding: 15px 20px 0px;
}

.title {
  display: flex;
  align-items: center;
  font-size: 13px;

  .left {
    margin-right: 6px;
  }

  padding-bottom: 10px;
  margin-bottom: 15px;
  border-bottom: 1px solid var(--el-border-color);
}

.px-1 {
  padding-left: 15px;
  padding-right: 15px;
}

.collbutton {
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: flex-end;
  padding: 15px 20px 15px 15px;
}

.seg-filter {
  padding: 5px 0px 0px;
}

.seg-filter .el-segmented {
  --el-segmented-item-selected-color: var(--el-text-color-primary);
  --el-segmented-item-selected-bg-color: #ffffff;
  --el-border-radius-base: 10px;
}

.model-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  max-width: 100%;
  //   max-height: 250px;
  //   overflow: overlay;
}

.model-checkbox-group .el-checkbox {
  width: 100%;
  margin-top: 5px;
}
:deep .el-color-picker {
  &__trigger {
    border: none;

    .el-color-picker__icon {
      display: none;
    }
  }
}
</style>
