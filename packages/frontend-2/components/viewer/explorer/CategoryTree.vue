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
    :default-expanded-keys="defaultExpandedKeys"
    :filter-node-method="filterNode"
    @node-click="handleNodeClick"
  >
    <template #default="{ node }">
      <span class="custom-tree-node">
        <span @dblclick="zoomElement(node)">{{ node.label }}</span>

        <span style="margin-right: 6px">
          <button
            v-if="node.data.level == 'category'"
            @click.stop="setTreeVisible(node)"
          >
            <ElIcon><Tickets /></ElIcon>
          </button>
        </span>
        <span v-if="node.data.level !== 'model'" style="margin-right: 6px">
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
      </span>
    </template>
  </ElTree>

  <DialogTreeIDialog
    v-model:visible="dialogTreeVisible"
    :resource-i-d="resourceID"
    :category="category"
    :tree-item="treeItem"
  />
</template>

<script lang="ts" setup>
import { isEqual, keys } from 'lodash-es'

import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import type Node from 'element-plus/es/components/tree/src/model/node'
import { ref, watch } from 'vue'
import { ElTree } from 'element-plus'
import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'

const {
  metadata: { worldTree }
} = useInjectedViewer()
const {
  viewer: { instance },
  ui: { filters, highlightedObjectIds },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const { setSelectionFromObjectIds } = useSelectionUtilities()

const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const filterText = ref('')
const treeData = ref<TreeNode[]>([])
const treeRef = ref<InstanceType<typeof ElTree>>()
const dialogTreeVisible = ref(false)
const elementVisible = ref(false)
const isIsolate = ref(false)
const resourceID = ref('')
const category = ref('')
const defaultExpandedKeys = ref<string[]>([])
let currentResourceIDs = <string[]>[]

let flagSet: { [key: string]: string } = {}
let elemntList: { [key: string]: TreeNode } = {}
const elemntIdList: { [key: string]: string } = {}
let treeItem = {}

watch(resourceItems, async () => {
  if (resourceItems.value && resourceItems.value.length > 0) {
    const list = resourceItems.value.map((x) => x.versionId as string)
    if (!isEqual(currentResourceIDs, list)) {
      currentResourceIDs = [...list]
      const trees = <TreeNode[]>[]
      for (let index = 0; index < resourceItems.value.length; index++) {
        const resouceID = resourceItems.value[index].versionId as string
        const temp = await getTreeList(resouceID)
        const modelId = resourceItems.value[index].modelId as string
        let label = modelId
        //如果modelNames数组中能取出resouceID对应的值,则 label为 modelNames[resouceID] 反之则为resouceID
        if (modelNames.value && modelNames.value[modelId]) {
          label = modelNames.value[modelId]
        }
        trees.push({
          id: modelId,
          label,
          name: label,
          level: 'model',
          children: [...temp]
        })
      }
      treeData.value = trees
      flagSet = calculateFlagSet(treeData.value)
    }
    //如果treeData.value list只有一个对象 则默认展开
    if (treeData.value.length === 1) {
      defaultExpandedKeys.value = [treeData.value[0].id]
    } else {
      defaultExpandedKeys.value = []
    }
  }
})

const modelNames = computed(() => {
  if (project && project.value?.models && project.value?.models.items) {
    const nameObj: { [key: string]: string } = {}
    project.value?.models.items.map((item) => {
      if (item.name === 'main') {
        nameObj[item.id] = '主分支'
      } else {
        nameObj[item.id] = item.name
      }
    })
    for (const one of treeData.value) {
      if (nameObj[one.id]) {
        nameObj.label = nameObj[one.id]
      }
    }
    return nameObj
  }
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

const filterNode = (value: string, data: TreeNode) => {
  if (!value) return true
  return flagSet[data.id].includes(value)
}

const isObjectIdsexisted = (objectIds: string[]) => {
  const res = worldTree.value
    ? worldTree.value.findAll((node) => {
        const t = node.model as Record<string, unknown>
        const raw = t.raw as Record<string, unknown>
        const id = raw.id as string
        if (!raw || !id) return false
        if (objectIds.includes(id)) return true
        return false
      })
    : []
  return res.length > 0
}

async function getTreeList(resourceId: string) {
  //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
  const currentParams: Record<string, string> = {
    resourceId
  }
  elemntList = {}
  // 将参数添加到 URL 查询字符串中
  const queryString = Object.keys(currentParams)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(currentParams[key])}`
    )
    .join('&')

  // 构建包含参数的完整 URL
  const url = `http://10.5.58.132:30318/sp/bim/bimCategoryTreeList-new3?${queryString}`
  // const url = `http://10.5.120.150/sp/bim/bimCategoryTreeList-new3?${queryString}`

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
    one.resourceId = resourceId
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

const setTreeVisible = (node: Node) => {
  category.value = node.label
  resourceID.value = (node.data as TreeNode).resourceId as string
  treeItem = node
  dialogTreeVisible.value = !dialogTreeVisible.value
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

const zoomElement = (node: Node) => {
  const objId = (node.data as TreeNode).objId
  if (objId) {
    if (isObjectIdsexisted([objId])) {
      console.log(objId)
      setSelectionFromObjectIds([objId])
      instance.zoom([objId])
    } else {
      ElMessage({
        message: '改元素三维模型中无对应=> objId: ' + objId,
        type: 'warning'
      })
    }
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
<style scoped lang="css">
.custom-tree-node {
  display: block; /* 将span设置为块级元素 */
  width: 100%; /* 使span的宽度与其父div相同 */
}

.custom-tree-node-button {
  display: block; /* 将span设置为块级元素 */
  margin-right: 10px; /* 使span的宽度与其父div相同 */
}
</style>
