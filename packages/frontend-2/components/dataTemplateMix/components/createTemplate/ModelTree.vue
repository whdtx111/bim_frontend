<template>
  <div class="model-tree">
    <section class="tree-all">
      <div class="title">
        <span class="label">所有构件</span>
        <span class="num">
          {{ `${treeLeft.checkedElementsLen}/${treeLeft.totalElementsLen}` }}
        </span>
      </div>
      <div class="flex items-center justify-between gap-2 py-3">
        <ElInput
          v-model="treeLeft.search"
          placeholder="搜索名称"
          size="default"
          @input="(val) => handleTreeSearch(val, treeLeftRef)"
        >
          <template #prefix>
            <ElIcon class="el-input__icon">
              <Search />
            </ElIcon>
          </template>
        </ElInput>
        <CommonCollapse @collapse="handleCollapseLeft" />
      </div>
      <div class="tree">
        <ElAutoResizer>
          <template #default="{ height }">
            <ElTreeV2
              ref="treeLeftRef"
              :data="treeLeft.data"
              v-loading="treeLeft.loading"
              node-key="id"
              class="!bg-transparent max-h-full h-full"
              show-checkbox
              check-on-click-node
              :filter-method="handleFilterNodeLeft"
              :empty-text="'未搜索到匹配结果'"
              :height="height"
              @check-change="handleCheckChangeLeft"
            ></ElTreeV2>
          </template>
        </ElAutoResizer>
      </div>
    </section>
    <section class="px-8">
      <ElButton
        size="default"
        type="primary"
        :disabled="treeRight.checkedElementsLen < 1"
        @click="handleRemove"
      >
        移除
      </ElButton>
      <ElButton
        size="default"
        type="primary"
        :disabled="treeLeft.checkedElementsLen < 1"
        @click="handleAdd"
      >
        添加
      </ElButton>
    </section>
    <section class="tree-select">
      <div class="title">
        <span class="label">已添加构件</span>
        <span class="num">{{ treeRight.totalElementsLen }}</span>
      </div>
      <div class="flex items-center justify-between gap-2 py-3">
        <ElInput
          v-model="treeRight.search"
          placeholder="搜索名称"
          size="default"
          @input="(val) => handleTreeSearch(val, treeRightRef)"
        >
          <template #prefix>
            <ElIcon class="el-input__icon">
              <Search />
            </ElIcon>
          </template>
        </ElInput>
        <CommonCollapse @collapse="handleCollapseRight" />
      </div>
      <div class="tree">
        <ElAutoResizer>
          <template #default="{ height }">
            <ElTreeV2
              ref="treeRightRef"
              :data="treeRight.data"
              node-key="id"
              class="!bg-transparent max-h-full"
              show-checkbox
              check-on-click-node
              :filter-method="handleFilterNodeRight"
              :empty-text="'未搜索到匹配结果'"
              :height="height"
              @node-expand="handleNodeExpandRight"
              @node-collapse="handleNodeCollapseRight"
              @check-change="handleCheckChangeRight"
            ></ElTreeV2>
          </template>
        </ElAutoResizer>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElTreeV2 } from 'element-plus'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { listToTree, treeToList } from '~/lib/core/helpers/tree'
import { cloneDeep } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const dataTemplateMixStore = useDataTemplateMixStore()

const treeLeftRef = ref()
const treeRightRef = ref()

const treeLeft = ref({
  data: [],
  listData: [],
  search: '',
  loading: false,
  totalElementsLen: 0,
  checkedElementsLen: 0
})

const treeRight = ref({
  data: [],
  listData: [],
  expandNodeKeys: [],
  search: '',
  checkedElementsLen: 0,
  totalElementsLen: 0
})

const handleGetModelTreeData = async () => {
  try {
    treeLeft.value = {
      ...unref(treeLeft),
      loading: true
    }

    const { data: commitId } = await dataTemplateMixStore.getResourceId()
    const params = {
      commitId,
      streamId: useRoute().params.id
    }
    const url = `/bff/psql/assembly/tree`
    const { code, data } = (await fetchService.get(url, params)) as any
    if (code === 200) {
      const modelPartList = data
        .filter((item: any) => Number(item.level) < 2)
        .filter((item: any) => item.id?.toLowerCase() !== 'others')
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const treeData = listToTree(cloneDeep(modelPartList) as any, {
        pid: 'parentId',
        id: 'id'
      })
      const listData = modelPartList ?? ([] as any)
      treeLeft.value = {
        ...unref(treeLeft),
        data: treeData,
        listData,
        totalElementsLen: listData?.filter((item: any) => Number(item.level) === 1)
          ?.length
      }
    }
  } finally {
    treeLeft.value = {
      ...unref(treeLeft),
      loading: false
    }
  }
}

const handleGetBindPartTreeById = async (templateId: string) => {
  const params = {
    templateId
  }
  const url = `/sp/newTemplate/getElementByTemplateId.do`
  const { success, data } = (await fetchService.get(url, params)) as any
  if (success) {
    const { element } = data
    treeRight.value = {
      ...unref(treeRight),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      data: listToTree(cloneDeep(element), { pid: 'parentId' }),
      listData: element,
      totalElementsLen: element.filter((item: any) => Number(item.level) === 1)?.length
    }
  }
}

const handleTreeSearch = (query: string, el) => {
  el?.filter(query)
}

const handleFilterNodeLeft = (query: string, node: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return query ? node.label.includes(query) : true
}

const handleCheckChangeLeft = (data) => {
  const leftNodes = treeLeftRef.value.getCheckedNodes(true)
  const leftNodesAll = treeLeft.value.listData?.filter(
    (item: any) => Number(item.level) === 1
  )
  treeLeft.value = {
    ...unref(treeLeft),
    totalElementsLen: leftNodesAll?.length,
    checkedElementsLen: leftNodes?.length
  }
}

const handleCollapseLeft = (expand: boolean) => {
  const listTree = treeLeft.value.listData
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const expandIds = expand ? listTree.map((item: any) => item.id) : []
  treeLeftRef.value.setExpandedKeys(expandIds)
}

const handleAdd = () => {
  const { getHalfCheckedKeys, getCheckedKeys } = treeLeftRef.value
  const selectTreeKeys = [...new Set([...getHalfCheckedKeys(), ...getCheckedKeys()])]
  const listTree = treeLeft.value.listData
  const selectTreeNodes = listTree.filter((item: any) =>
    selectTreeKeys.includes(item.id)
  )
  treeRight.value = {
    ...unref(treeRight),
    data: listToTree(cloneDeep(selectTreeNodes), { pid: 'parentId' }),
    listData: selectTreeNodes,
    totalElementsLen: selectTreeNodes.filter((item: any) => Number(item.level) === 1)
      ?.length
  }
  nextTick(() => {
    // handleCollapseRight(true)
  })
}
const handleRemove = () => {
  const { listData, expandNodeKeys } = treeRight.value
  const { getCheckedKeys, setExpandedKeys, setCheckedKeys } = treeRightRef.value
  const checkedKeys = getCheckedKeys()
  const remainListData = listData.filter((item: any) => !checkedKeys.includes(item.id))
  treeRight.value = {
    ...unref(treeRight),
    data: listToTree(cloneDeep(remainListData), { pid: 'parentId' }),
    listData: remainListData,
    checkedElementsLen: 0,
    totalElementsLen: remainListData.filter((item: any) => Number(item.level) === 1)
      ?.length
  }
  nextTick(() => {
    setExpandedKeys(expandNodeKeys)
    setCheckedKeys([])
  })
}

const handleFilterNodeRight = (query: string, node: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return query ? node.label.includes(query) : true
}

const handleCollapseRight = (expand: boolean) => {
  const { data } = treeRight.value
  const listTree = treeToList(data)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const expandIds = expand ? listTree.map((item: any) => item.id) : []
  treeRightRef.value.setExpandedKeys(expandIds)
}

const handleCheckChangeRight = (data) => {
  const rightNodes = treeRightRef.value.getCheckedNodes(true)
  treeRight.value = {
    ...unref(treeRight),
    checkedElementsLen: rightNodes?.length
  }
}

const handleNodeExpandRight = (data) => {
  const { expandNodeKeys } = treeRight.value
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  expandNodeKeys.push(data.id)
}
const handleNodeCollapseRight = (data) => {
  const { expandNodeKeys } = treeRight.value
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const findIndex = expandNodeKeys.findIndex(data.id)
  expandNodeKeys.splice(findIndex, 1)
}

onMounted(() => {
  handleGetModelTreeData()
})

defineExpose({
  handleGetModelTreeData,
  handleGetBindPartTreeById,
  treeRight
})
</script>

<style scoped lang="scss">
.model-tree {
  display: flex;
  align-items: center;
  .tree-all {
    flex-grow: 1;
    background-color: #f2f4f7;
    padding: 12px 16px;
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      > .label {
        color: #000000;
        font-size: 16px;
        font-weight: 600;
      }
      > .num {
        color: #98a2b3;
        font-size: 12px;
        font-weight: 500;
      }
    }
    .tree {
      height: 390px;
    }
  }
  .tree-select {
    flex-grow: 1;
    background-color: #f2f4f7;
    padding: 12px 16px;
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      > .label {
        color: #000000;
        font-size: 16px;
        font-weight: 600;
      }
      > .num {
        color: #98a2b3;
        font-size: 12px;
        font-weight: 500;
      }
    }
    .tree {
      height: 390px;
    }
  }
}
</style>
