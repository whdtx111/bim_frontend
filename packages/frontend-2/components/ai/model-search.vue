<template>
  <ElDialog
    title="智能搜索结果"
    width="500px"
    v-model="visible"
    append-to-body
    :modal="false"
    draggable
    :close-on-click-modal="false"
    class="ai-custom-dialog"
    modal-class="related-drawing"
    @close="visible = false"
  >
    <ElTable
      :data="searchResult"
      v-if="searchResult.length > 0"
      ref="aiTable"
      :height="400"
      size="default"
    >
      <el-table-column type="selection" width="55" />
      <ElTableColumn label="elementId" width="100" prop="elementId">
        <template #default="scope">
          <ElTag type="primary">{{ scope.row.elementId }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn label="category" width="100" prop="category"></ElTableColumn>
      <ElTableColumn label="type" width="160" prop="type"></ElTableColumn>
    </ElTable>
    <ElEmpty
      v-else-if="loading"
      class="loading-empty"
      :image="AiImg"
      description="正在检索模型..."
    ></ElEmpty>
    <ElEmpty
      v-else-if="searchResult.length === 0"
      description="没有搜索到相关构件，修改内容条件以重新搜索"
    ></ElEmpty>
    <template #footer>
      <div class="dialog-footer" v-if="searchResult.length > 0">
        <label>
          共
          <span style="color: #4080ff">
            {{ aiTable?.getSelectionRows().length }}
          </span>
          项
        </label>
        <div>
          <ElButton @click="saveCollection" size="default">存为选择集</ElButton>
          <ElButton type="primary" @click="selectElements" size="default">
            选中构件
          </ElButton>
        </div>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { AIQuery, getElementsParameter } from '~~/lib/auth/services/ai'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { findUsefulIds } from '~~/lib/viewer/helpers/three'
import AiImg from 'assets/gif/ai-robots.gif'
import { FetchService } from '~~/lib/server/fetch/service'

const fetchService = new FetchService()

const appStore = useAppStore()
const route = useRoute()

const visible = ref(false)
const loading = ref(false)
const aiTable = ref()

const projectId = computed(() => route.params.id as string)
const branchId = computed(() => {
  const matchModel = route.params.modelId
  return matchModel
})
const searchResult = ref<Array<any>>([])
const { data: singleCommitId } = await appStore.getResourceId()

const {
  ui: {
    categoryTreeWidth,
    vjWidth,
    tableHeight,
    treeData,
    isMeasure,
    isMoveEnabled,
    isPackEnabled,
    decomposeObjectIds,
    revitData
  },
  viewer: { instance },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const commitId = resourceItems.value.map((item: any, index: number) => {
  return resourceItems.value[index].versionId as string
})
const submitAi = async (AiKeyword: string) => {
  searchResult.value = []
  loading.value = true
  visible.value = true

  const res = await AIQuery({ question: AiKeyword, type: 0 })
  if (res.length) {
    const list = await getElementsParameter({
      streamId: projectId.value,
      commitId: singleCommitId,
      elementIds: res
    })
    searchResult.value = list.map((item) => {
      const { type, category, elementId } = item
      return { type, category, elementId }
    })
    nextTick(() => {
      searchResult.value.forEach((row) => {
        aiTable.value?.toggleRowSelection(row, true)
      })
    })
  }
  loading.value = false
}

const selectElements = () => {
  const objectIds = aiTable.value.getSelectionRows().map((item: any) => {
    return revitData.value.revitId2Id[item.elementId]
  })
  instance.selection.removeSelection()
  instance.selection.selectObjects(objectIds)
}

const saveCollection = () => {
  const nodes = instance.selection.selectedNodes
  const res = nodes.map((node) => {
    const elementId = findUsefulIds(node, revitData.value)
    if (elementId) return elementId
  })

  const elementIds = Array.from(new Set(res)).map((item) => {
    return revitData.value.id2RevitId[item]
  })
  const param = {
    commitIds: commitId,
    streamId: projectId.value,
    elementIds,
    conditions: [],
    modifyUser: 'admin',
    name: '',
    color: '',
    selectIds: []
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
const emit = defineEmits<{
  (e: 'submitAi', v: string): void
}>()

defineExpose({
  submitAi
})
</script>
<style lang="scss">
.ai-custom-dialog {
  pointer-events: auto;
  padding: 0;

  header {
    padding: 16px;
    background: linear-gradient(to bottom, #d9e6ff, #fff);

    .el-dialog__title {
      font-size: 20px;
      font-weight: 500;
    }
  }

  .el-dialog__body {
    padding: 0 16px;
  }

  footer {
    padding: 16px;
  }

  .loading-empty {
    .el-empty__image {
      width: 100px;
      height: 100px;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: space-between;
  }
}
</style>
