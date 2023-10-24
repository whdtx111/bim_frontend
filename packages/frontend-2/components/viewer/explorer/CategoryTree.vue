<template>
  <ElInput v-model="filterText" type="text" placeholder="请输入搜索内容" />
  <hr />
  <ElTree
    ref="treeRef"
    :data="treeData"
    :props="defaultProps"
    :highlight-current="true"
    :expand-on-click-node="false"
    node-key="id"
    :filter-node-method="filterNode"
    @node-click="handleNodeClick"
  >
    <template #default="{ node }">
      <span class="custom-tree-node">
        <span style="margin-right: 6px">
          <button
            v-if="node.data.level == 'category'"
            @click.stop="setTreeVisible(node)"
          >
            <ElIcon><Tickets /></ElIcon>
          </button>
        </span>
        <span style="margin-right: 6px">
          <button @click.stop="setElementVisible()">
            <ElIcon>
              <View v-if="!elementVisible" />
              <Hide v-if="elementVisible" />
            </ElIcon>
          </button>
          <button @click.stop="setIsolate()">
            <ElIcon>
              <Location v-if="!isIsolate" />
              <LocationFilled v-if="isIsolate" />
            </ElIcon>
          </button>
        </span>
        <span @dblclick="zoomElement(node)">{{ node.label }}</span>
      </span>
    </template>
  </ElTree>

  <DialogTreeIDialog
    v-model:visible="dialogTreeVisible"
    :resource-i-d="resourceID"
    :category="category"
    :treeItem= "treeItem"
  />
</template>

<script lang="ts" setup>
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { ref, watch } from 'vue'
import { ElTree } from 'element-plus'
import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'

const {
  viewer: { instance },
  ui: { filters, highlightedObjectIds },
  resources
} = useInjectedViewerState()
const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const filterText = ref('')
const treeData = ref<TreeNode[]>([])
const treeRef = ref<InstanceType<typeof ElTree>>()
const dialogTreeVisible = ref(false)
const elementVisible = ref(false)
const isIsolate = ref(false)

let flagSet: { [key: string]: string } = {}
let elemntList: { [key: string]: TreeNode } = {}
const elemntIdList: { [key: string]: string } = {}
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
})

watch(
  filters.selectedObjects,
  () => {
    if (filters.selectedObjects.value && filters.selectedObjects.value.length > 0) {
      const id = filters.selectedObjects.value[filters.selectedObjects.value.length - 1]
        .id as string
      const nodeId = elemntList[id] ? elemntList[id].id : null
      if (nodeId) {
        treeRef.value?.setCurrentKey(nodeId)
        nextTick().then(() => {
          const node = document.querySelector('.is-current') // 通过Id获取到对应的dom元素
          if (node) {
            node.scrollIntoView({ block: 'center' }) // 通过scrollIntoView方法将对应的dom元素定位到可见区域 【block: 'center'】这个属性是在垂直方向居中显示
          }
        })
      } else {
        //TODO: 先保留这个debug
        console.log('id为:  ' + id + '  的元素在结构树中不存在')
      }
    }
  },
  { immediate: true, flush: 'sync' }
)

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

const filterNode = (value: string, data: TreeNode) => {
  if (!value) return true
  return flagSet[data.id].includes(value)
}

async function getTreeList() {
  //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
  const currentParams: Record<string, string> = {
    resourceId: resourceID.value
  }
  elemntList = {}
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
    data: TreeNode[]
  }

  const data: TreeNode[] = body.data

  const items: TreeNode[] = []
  const nodeList: { [key: string]: TreeNode } = {}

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
    if (one.objId) {
      elemntList[one.objId] = one
      elemntIdList[one.id] = one.objId
    }
  }

  const rootList = data.filter((x) => x.parentId === '0')
  for (const root of rootList) {
    root.name = root.label
    items.push(root)
  }
  return items
}

function calculateFlagSet(data: TreeNode[]): { [key: string]: string } {
  const nodeFlagSet: { [key: string]: string } = {}
  for (const node of data) {
    calculateFlagSetHelper(node, nodeFlagSet)
  }
  return nodeFlagSet
}

function calculateFlagSetHelper(
  node: TreeNode,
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

const setTreeVisible = (node: TreeNode) => {
  category = node.label
  treeItem = node
  centerDialogVisible.value = !centerDialogVisible.value
}

const setElementVisible = () => {
  if (highlightedObjectIds.value.length > 0) {
    if (elementVisible.value) {
      hiddenObjectIds.value = []
    } else {
      hiddenObjectIds.value = highlightedObjectIds.value
    }
  }
  elementVisible.value = !elementVisible.value
}

const setIsolate = () => {
  if (highlightedObjectIds.value.length > 0) {
    if (isIsolate.value) {
      isolatedObjectIds.value = []
    } else {
      isolatedObjectIds.value = highlightedObjectIds.value
    }
  }
  isIsolate.value = !isIsolate.value
}

//当tree的node被点击时触发
const handleNodeClick = (node: TreeNode) => {
  highlightedObjectIds.value = getNodeAllObjId(node)
}

const zoomElement = (node: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  const objId = (node.data as TreeNode).objId
  if (objId) {
    highlightedObjectIds.value = [objId]
    instance.zoom([objId])
  }
}

//通过一个DataNode对象, 获取他的children以及他的children的children(如果有)的所有objId
const getNodeAllObjId = (node: TreeNode): string[] => {
  const objIds: string[] = []
  if (node.objId) {
    objIds.push(node.objId)
  }
  if (node.children) {
    for (const child of node.children) {
      objIds.push(...getNodeAllObjId(child))
    }
  }
  return objIds
}

const defaultProps = {
  children: 'children',
  label: 'label'
}
</script>
