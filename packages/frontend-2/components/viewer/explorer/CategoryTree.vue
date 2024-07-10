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
import { getCategoryTreeList } from '~~/lib/auth/services/model'
import { componentTree } from '~~/lib/auth/services/template'

import { getNodeAllObjId } from '~~/lib/viewer/helpers/comments'
import { isNonNullable } from '~~/lib/common/helpers/utils'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const {
  public: { NUXT_PUBLIC_API_WBE }
} = useRuntimeConfig()

const {
  metadata: { worldTree }
} = useInjectedViewer()
const {
  viewer: { instance },
  ui: {
    filters: { selectedObjects },
    decomposeObjectIds,
    treeData,
    treeNodeDict,
    revitData
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const { setSelectionFromObjectIds } = useSelectionUtilities()
console.log('resourceItems:', resourceItems)
const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()
const route = useRoute()
const projectId = computed(() => route.params.id as string)

const filterText = ref('')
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

const CATEGORY_BLACK_LIST = ['RVT 链接']

watch(resourceItems, async () => {
  if (resourceItems.value && resourceItems.value.length > 0) {
    await refresh()
  }
})

const refresh = async () => {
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

    decomposeObjectIds.value['all'] = []
    decomposeObjectIds.value['family'] = []
    revitData.value = {
      id2RevitId: {},
      revitId2Id: {}
    }

    treeNodeDict.value = {} as { [key: string]: { category: string } }
    // 计算一下, 从trees中获取每一个type下的第一个元素的id, 放到数组decomposeList中
    for (const model of trees) {
      // model层
      if (model.children && model.children.length > 0) {
        for (const category of model.children) {
          //"category"层
          const categoryName = category.name
          if (category.children && category.children.length > 0) {
            for (const family of category.children) {
              // "family"层
              let flag = false
              if (family.children && family.children.length > 0) {
                for (const type of family.children) {
                  // "type"层
                  if (type.children && type.children.length > 0) {
                    for (const element of type.children) {
                      decomposeObjectIds.value['all'].push({
                        id: element.objId,
                        category: categoryName
                      })
                      Object.assign(treeNodeDict.value, {
                        [element.objId as string]: {
                          category: categoryName
                        }
                      })
                      revitData.value.id2RevitId[element.objId] = element.name
                      revitData.value.revitId2Id[element.name] = element.objId
                      if (!flag) {
                        decomposeObjectIds.value['family'].push({
                          id: element.objId,
                          category: categoryName
                        })
                        flag = true
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  //如果treeData.value list只有一个对象 则默认展开
  if (treeData.value.length === 1) {
    defaultExpandedKeys.value = [treeData.value[0].id]
  } else {
    defaultExpandedKeys.value = []
  }
}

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

const selectedIds = ref([] as string[])

emit.on(MessageType.FOCUS_TREE, () => {
  if (selectedObjects.value && selectedObjects.value.length > 0) {
    const id = selectedObjects.value[selectedObjects.value.length - 1].id as string
    const nodeId = elemntList[id] ? elemntList[id].id : null
    if (nodeId) {
      treeRef.value?.setCurrentKey(nodeId)
      nextTick().then(() => {
        setTimeout(() => {
          const node = document.querySelector(`[data-key="${nodeId}"]`)
          if (node) {
            node.scrollIntoView({ block: 'center', behavior: 'smooth' }) // 通过scrollIntoView方法将对应的dom元素定位到可见区域 【block: 'center'】这个属性是在垂直方向居中显示
          }
        }, 500)
      })
      selectedIds.value = selectedObjects.value.map((o) => o.id).filter(isNonNullable)
    }
  }
})

// watch(
//   selectedObjects,
//   () => {
//     if (selectedObjects.value && selectedObjects.value.length > 0) {
//       const id = selectedObjects.value[selectedObjects.value.length - 1].id as string
//       const nodeId = elemntList[id] ? elemntList[id].id : null
//       if (nodeId) {
//         treeRef.value?.setCurrentKey(nodeId)
//         nextTick().then(() => {
//           setTimeout(() => {
//             const node = document.querySelector(`[data-key="${nodeId}"]`)
//             if (node) {
//               node.scrollIntoView({ block: 'center', behavior: 'smooth' }) // 通过scrollIntoView方法将对应的dom元素定位到可见区域 【block: 'center'】这个属性是在垂直方向居中显示
//             }
//           }, 500)
//         })
//         // console.log('selectedObjects watch toggle')
//         selectedIds.value = selectedObjects.value.map((o) => o.id).filter(isNonNullable)
//       } else {
//         //TODO: 先保留这个debug
//         // console.log('id为:  ' + id + '  的元素在结构树中不存在')
//       }
//     }
//   },
//   { immediate: true, flush: 'sync' }
// )

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

const filterNode = (
  value: string,
  data: TreeNode,
  node: { parent: any; label: any; level: number }
) => {
  let parentNode = node.parent // 父级node
  let labels = [node.label] // 当前node的名字
  let level = 1 // 层级
  while (level < node.level) {
    labels = [...labels, parentNode.label] // 当前node名字，父级node的名字
    parentNode = parentNode.parent
    level++
  }
  return labels.some((d) => d.indexOf(value) !== -1)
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
  const params = {
    commitId: resourceId,
    streamId: projectId.value
  }
  elemntList = {}
  const body = await componentTree(params)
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
  //这里过滤掉所有x.id在 CATEGORY_BLACK_LIST 中的以及元素
  const rootList = data
    .filter((x) => x.parentId === '0')
    .filter((x) => !CATEGORY_BLACK_LIST.includes(x.label))

  for (const root of rootList) {
    root.name = root.label
    items.push(root)
  }
  return items
}

onMounted(async () => {
  await refresh()

  // 在组件挂载时监听事件
  emit.on(MessageType.REFRESH_CATEGORY_TREE, async () => {
    await refresh()
  })
})

onUnmounted(() => {
  // 在组件销毁时移除事件监听
  emit.off(MessageType.REFRESH_CATEGORY_TREE)
})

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
  if (selectedIds.value.length > 0) {
    if (elementVisible.value) {
      hiddenObjectIds.value = []
    } else {
      hiddenObjectIds.value = selectedIds.value
    }
  }
  elementVisible.value = !elementVisible.value
}

const setIsolate = () => {
  if (selectedIds.value.length > 0) {
    if (isIsolate.value) {
      isolatedObjectIds.value = []
    } else {
      isolatedObjectIds.value = selectedIds.value
    }
  }
  isIsolate.value = !isIsolate.value
}

//当tree的node被点击时触发
const handleNodeClick = (node: TreeNode, _TreeNode: any, _a: any, _b: any) => {
  //判断当前状态是选中还是取消选中
  if (setSaveCheck === node) {
    selectedIds.value = []
    selectedObjects.value = []
    setSaveCheck = {}
    return
  }
  setSaveCheck = node
  selectedIds.value = getNodeAllObjId(node)
  console.log('selectIds:', selectedIds.value)
  setSelectionFromObjectIds(selectedIds.value)
}

const zoomElement = (node: Node) => {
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
