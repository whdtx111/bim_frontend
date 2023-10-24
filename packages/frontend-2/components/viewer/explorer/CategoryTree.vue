<template>
  <ElInput v-model="filterText" type="text" placeholder="请输入搜索内容" />
  <hr />
  <ElTree
    ref="treeRef"
    :data="treeData"
    :props="defaultProps"
    :expand-on-click-node="false"
    node-key="id"
    :filter-node-method="filterNode"
    @node-click="handleNodeClick"
  >
    <template #default="{ node }">
      <span class="custom-tree-node">
        <span style="margin-right: 6px">
          <!-- <button
            v-if="node.data.level == 'elementId'"
            @click.stop="isolateObjects(node)"
          >
            <ElIcon><Tickets /></ElIcon>
          </button> -->
          <button
            v-if="node.data.level == 'category'"
            @click.stop="setTreeVisible(node)"
          >
            <ElIcon><Tickets /></ElIcon>
          </button>
        </span>
        <span>{{ node.label }}</span>
      </span>
    </template>
  </ElTree>

  <DialogTreeIDialog
    v-model:visible="centerDialogVisible"
    :resource-i-d="resourceID"
    :category="category"
    :treeItem= "treeItem"
  />
</template>

<script lang="ts" setup>
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { ref, watch } from 'vue'
import { ElTree } from 'element-plus'
import { DataNode } from '~~/lib/common/helpers/sceneExplorer'

const {
  viewer: { instance },
  ui: { filters, highlightedObjectIds },
  resources
} = useInjectedViewerState()

const filterText = ref('')
const treeData = ref<DataNode[]>([])
let flagSet: { [key: string]: string } = {}
const treeRef = ref<InstanceType<typeof ElTree>>()
const centerDialogVisible = ref(false)
const selectIds: string[] = []
const nodeList: { [key: string]: DataNode } = {}
let category = ''
let treeItem = {}
const isolated = false

const resourceID = computed(() => {
  if (
    resources.response.resourceItems.value &&
    resources.response.resourceItems.value.length > 0
  ) {
    return resources.response.resourceItems.value[0].versionId as string
  }
  return ''
  // return resourceIdString.value.substring(resourceIdString.value.indexOf('@') + 1)
})

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

//当resourceID 的computed值变化时, 重新获取treeData
watch(
  resourceID,
  async () => {
    treeData.value = await getTreeList()
    flagSet = calculateFlagSet(treeData.value)
  },
  { immediate: true }
)

const filterNode = (value: string, data: DataNode) => {
  if (!value) return true
  return flagSet[data.id].includes(value)
}

async function getTreeList() {
  //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
  const currentParams: Record<string, string> = {
    resourceId: resourceID.value
  }

  // 将参数添加到 URL 查询字符串中
  const queryString = Object.keys(currentParams)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
    )
    .join('&')

  // 构建包含参数的完整 URL
  const url = `http://10.5.58.132:30318/sp/bim/bimCategoryTreeList?${queryString}`

  const res = await fetch(url)
  const body = (await res.json()) as {
    code: number
    msg?: string
    success?: boolean
    data: DataNode[]
  }

  const data: DataNode[] = body.data

  const items: DataNode[] = []
  const nodeList: { [key: string]: DataNode } = {}

  for (const one of data) {
    nodeList[one.id] = one
    const parent = data.find((x) => x.id === one.parentId)
    if (parent) {
      if (!parent.children) {
        parent.children = []
      }
      one.name = one.label
      parent.children.push(one)
    }
  }

  const rootList = data.filter((x) => x.parentId === '0')
  for (const root of rootList) {
    root.name = root.label
    items.push(root)
  }
  return items
}

function calculateFlagSet(data: DataNode[]): { [key: string]: string } {
  const nodeFlagSet: { [key: string]: string } = {}
  for (const node of data) {
    calculateFlagSetHelper(node, nodeFlagSet)
  }
  return nodeFlagSet
}

function calculateFlagSetHelper(
  node: DataNode,
  nodeFlagSet: { [key: string]: string }
) {
  let label = node.label
  if (node.children) {
    for (const child of node.children) {
      calculateFlagSetHelper(child, nodeFlagSet)
      label = label.concat(child.label)
    }
  }

  nodeFlagSet[node.id] = label
}

const setTreeVisible = (node: DataNode) => {
  category = node.label
  treeItem = node
  centerDialogVisible.value = !centerDialogVisible.value
}

//当tree的node被点击时触发
const handleNodeClick = (node: DataNode) => {
  if (node.objId) {
    highlightedObjectIds.value = [node.objId]
    instance.zoom([node.objId])

    // filters.isolatedObjectIds.value = [node.objId]
    // instance.isolateObjects([node.objId], 'default', true)
    // debugger
  }
}

const isolateObjects = (node: DataNode) => {
  if (node.objId) {
    instance.isolateObjects([node.objId], 'default', true)
  }
}

const defaultProps = {
  children: 'children',
  label: 'label'
}
</script>
