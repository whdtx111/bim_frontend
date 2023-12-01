<template>
  <div>
    <ElInput v-model="filterText" type="text" placeholder="请输入搜索内容" />
  </div>
  <div class="transition simple-scrollbar overflow-y-auto w-full flex-1 mt-1 bg-white">
    <ElTree
      ref="treeRef"
      :data="treeData"
      :props="defaultProps"
      :highlight-current="true"
      :expand-on-click-node="true"
      :show-checkbox="true"
      :default-checked-keys="setDefaultCheckedKeys"
      node-key="id"
      :default-expanded-keys="defaultExpandedKeys"
      :filter-node-method="filterNode"
      @node-click="handleNodeClick"
      @check="getCheckedKeys"
    >
      <template #default="{ node }">
        <span class="custom-tree-node">
          <span class="label-container" style="width: 64px">
            <span @dblclick="zoomElement(node)">{{ node.label }}</span>
          </span>
          <span class="button-container">
            <span v-if="node.data.level == 'category'">
              <button @click.stop="setTreeVisible(node)">
                <img
                  src="~~/assets/images/filter.svg"
                  class="h-3 w-3 mr-2 cursor-pointer"
                  style="width: 15px; height: 15px; padding-top: 2px; margin-right: 3px"
                  alt="unfold"
                />
              </button>
            </span>
            <span v-if="node.data.level !== 'model'">
              <!-- <button @click.stop="setElementVisible()">
              <ElIcon>
                <img
                  v-if="!elementVisible"
                  src="~~/assets/images/unhidden.png"
                  class="h-3 w-3 mr-2 cursor-pointer"
                  alt="unhidden"
                />
                <img
                  v-if="elementVisible"
                  src="~~/assets/images/hidden.png"
                  class="h-3 w-3 mr-2 cursor-pointer"
                  alt="hidden"
                />
              </ElIcon>
            </button> -->
              <button @click.stop="setIsolate()">
                <ElIcon>
                  <img
                    v-if="!isIsolate"
                    src="~~/assets/images/unisolated.png"
                    class="h-3 w-3 mr-2 cursor-pointer"
                    alt="unisolated"
                  />
                  <img
                    v-if="isIsolate"
                    src="~~/assets/images/isolated.png"
                    class="h-3 w-3 mr-2 cursor-pointer"
                    alt="isolated"
                  />
                </ElIcon>
              </button>
            </span>
          </span>
        </span>
      </template>
    </ElTree>
  </div>

  <DialogTreeIDialog
    v-model:visible="dialogTreeVisible"
    :resource-i-d="resourceID"
    :category="category"
    :tree-item="treeItem"
  />
</template>

<script lang="ts" setup>
import { isEqual } from 'lodash-es'

import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import type Node from 'element-plus/es/components/tree/src/model/node'
import { ref, watch } from 'vue'
import { ElTree } from 'element-plus'
import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'
import { getAllIds } from '~~/lib/viewer/helpers/comments'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'

const {
  public: { NUXT_PUBLIC_API_WBE }
} = useRuntimeConfig()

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
const setDefaultCheckedKeys = ref<string[]>([])
const setAllobjId = ref<string[]>([])
let currentResourceIDs = <string[]>[]

let flagSet: { [key: string]: string } = {}
let elemntList: { [key: string]: TreeNode } = {}
const elemntIdList: { [key: string]: string } = {}
let treeItem = {}
let setSaveCheck: TreeNode | {} = {}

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

      // 设置全选
      setDefaultCheckedKeys.value = getAllIds(trees, 'id') || []

      setAllobjId.value = getAllIds(trees, 'objId')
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
          setTimeout(() => {
            let node = document.querySelector(`[data-key="${nodeId}"]`)
            if (node) {
              node.scrollIntoView({ block: 'center', behavior: 'smooth' }) // 通过scrollIntoView方法将对应的dom元素定位到可见区域 【block: 'center'】这个属性是在垂直方向居中显示
            }
          }, 500)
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
  const url = `${NUXT_PUBLIC_API_WBE}/sp/bim/bimCategoryTreeList-new3?${queryString}`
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

const getBothArrays = (array1: any, array2: any) => {
  const uniqueToBothArrays1 = array1.filter((x: any) => {
    return !array2.includes(x)
  })
  const uniqueToBothArrays12 = uniqueToBothArrays1.concat(
    array2.filter((x: any) => !array1.includes(x))
  )
  return uniqueToBothArrays12
}

const getCheckedKeys = (_checkedNodes: any, checkedKeys: any) => {
  hiddenObjectIds.value = getBothArrays(
    setAllobjId.value,
    getAllIds(checkedKeys.checkedNodes, 'objId')
  )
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
const handleNodeClick = (node: TreeNode, _TreeNode: any, _a: any, _b: any) => {
  //判断当前状态是选中还是取消选中
  if (setSaveCheck === node) {
    highlightedObjectIds.value = []
    setSaveCheck = {}
    return
  }
  setSaveCheck = node
  highlightedObjectIds.value = getNodeAllObjId(node)
}

const zoomElement = (node: Node) => {
  //
  if (node.childNodes && node.childNodes.length > 0) {
    return
  }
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
<style scoped lang="scss">
@import '~~/assets/css/public.css';
.custom-tree-node {
  width: 100%;
  display: flex;
  align-items: center;
  position: relative; /* 添加相对定位 */
}

.label-container {
  flex: 1;
  overflow: hidden; /* 超出部分隐藏 */
  white-space: nowrap; /* 防止文字换行 */
  text-overflow: ellipsis; /* 超出显示省略号 */
  position: relative; /* 添加相对定位 */
  z-index: 1; /* 提高层级，确保文字在上方 */
  padding-right: 4px;
  width: 100px;
}

.button-container {
  margin-top: 4px;
  margin-left: auto; /* 靠右对齐 */
  position: relative; /* 添加相对定位 */
  z-index: 2; /* 提高层级，确保按钮在上方 */
}
</style>
