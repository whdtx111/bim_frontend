<template>
  <div class="search-input">
    <ElInput v-model="filterText" type="text" placeholder="请输入搜索内容" />
  </div>
  <div
    ref="treeContainerRef"
    id="categorytreewrap"
    class="transition simple-scrollbar overflow-y-auto w-full flex-1 mt-1 bg-white"
  >
    <ElTreeV2
      ref="treeRef"
      :data="treeData"
      :props="defaultProps"
      :height="containerHeight"
      :highlight-current="true"
      :expand-on-click-node="true"
      :show-checkbox="true"
      :default-checked-keys="setDefaultCheckedKeys"
      node-key="id"
      :default-expanded-keys="defaultExpandedKeys"
      :filter-method="filterMethod"
      :check-on-click-leaf="false"
      @check="getCheckedKeys"
    >
      <template #default="{ node }">
        <span class="custom-tree-node">
          <span
            class="label-container"
            style="width: 64px"
            @click="handleNodeClick(node)"
            @dblclick="zoomElement(node)"
          >
            <span>{{ node.label }}</span>
          </span>
          <span class="button-container">
            <span v-if="node.data.level == 'category'">
              <button @click.stop="setTreeVisible(node)">
                <img
                  src="~~/assets/images/filter.svg"
                  class="h-3 w-3 mr-2 cursor-pointer"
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
              <button @click.stop="setIsolate(node)">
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
    </ElTreeV2>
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
import { ref, watch, computed } from 'vue'
import { ElTreeV2 } from 'element-plus'
import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'
import { getAllIds } from '~~/lib/viewer/helpers/comments'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'
import { assemblyTree } from '~~/lib/auth/services/template'
import { familySelectionMode } from '~/lib/viewer/composables/setup/selection'

import { getNodeAllObjId } from '~~/lib/viewer/helpers/comments'
import { isNonNullable } from '~~/lib/common/helpers/utils'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const {
  public: { SMARTLINK_API_JAVA }
} = useRuntimeConfig()
const tourState = useTourStageState()
watch(
  () => tourState.value.isStructure,
  (newVal) => {
    if (newVal) {
      nextTick(updateHeight)
    }
  }
)
const treeData = ref<TreeNode[]>([])
const {
  metadata: { worldTree }
} = useInjectedViewer()
const {
  viewer: { instance },
  ui: {
    filters: { selectedObjects },
    // decomposeObjectIds,
    treeNodeDict,
    revitData
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const { modelsAndVersionIds } = useInjectedViewerLoadedResources()
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'

const { setSelectionFromObjectIds } = useSelectionUtilities()
const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()
const route = useRoute()
const projectId = computed(() => route.params.id as string)

const filterText = ref('')
const treeRef = ref<InstanceType<typeof ElTreeV2>>()
const dialogTreeVisible = ref(false)
const elementVisible = ref(false)
const isIsolate = ref(false)
const resourceID = ref('')
const category = ref('')
const defaultExpandedKeys = ref<string[]>([])
const setDefaultCheckedKeys = ref<string[]>([])
const setAllobjId = ref<string[]>([])
const isManualUpdate = ref(false)
const isCheckUpdate = ref(false)
const containerHeight = ref(0)
const treeContainerRef = ref<HTMLElement | null>(null)

let currentResourceIDs = <string[]>[]

let flagSet: { [key: string]: string } = {}
let elemntList: { [key: string]: TreeNode } = {}
const elemntIdList: { [key: string]: string } = {}
let treeItem = {}

const CATEGORY_BLACK_LIST = ['RVT 链接', '标高']

const emits = defineEmits(['open-data-template-info'])

const filterMethod = (query: string, node: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return query ? node.label.includes(query) : true
}

const refresh = async () => {
  const list = resourceItems.value.map((x) => x.versionId as string)
  if (!isEqual(currentResourceIDs, list)) {
    currentResourceIDs = [...list]
    const trees = <TreeNode[]>[]
    elemntList = {}
    for (let index = 0; index < resourceItems.value.length; index++) {
      const resouceID = resourceItems.value[index].versionId as string
      const temp = await getTreeList(resouceID)
      const modelId = resourceItems.value[index].modelId as string
      let label = modelId
      //如果modelNames数组中能取出resouceID对应的值,则 label为 modelNames[resouceID] 反之则为resouceID
      if (modelNames && modelNames[modelId]) {
        label = modelNames[modelId]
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

    // decomposeObjectIds.value['all'] = []
    // decomposeObjectIds.value['family'] = []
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
                      // decomposeObjectIds.value['all'].push({
                      //   id: element.objId,
                      //   category: categoryName
                      // })
                      Object.assign(treeNodeDict.value, {
                        [element.objId as string]: {
                          category: categoryName
                        }
                      })
                      revitData.value.id2RevitId[element.objId] = element.name
                      revitData.value.revitId2Id[element.name] = element.objId
                      if (!flag) {
                        // decomposeObjectIds.value['family'].push({
                        //   id: element.objId,
                        //   category: categoryName
                        // })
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
    treeRef.value?.setExpandedKeys([treeData.value[0].id])
    defaultExpandedKeys.value = [treeData.value[0].id]
  } else {
    defaultExpandedKeys.value = []
  }
}
let modelNames: { [key: string]: string } = {}
const initModeNames = () => {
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
  modelNames = nameObj
}
initModeNames()
watch(project, async () => {
  if (project && project.value?.models && project.value?.models.items) {
    initModeNames()
    await refresh()
  }
})

const selectedIds = ref([] as string[])

emit.on(MessageType.FOCUS_TREE, () => {
  if (selectedObjects.value && selectedObjects.value.length > 0) {
    const id = selectedObjects.value[selectedObjects.value.length - 1].id as string
    const nodeId = elemntList[id] ? elemntList[id].id : null
    if (nodeId) {
      const parentNodes: Array<any> = []
      findParent(treeData.value, { id: nodeId }, parentNodes)
      const { id: parentId } = parentNodes.find(
        (item: any) => String(item.level) === '1'
      )
      treeRef.value?.setExpandedKeys(parentNodes.map((item) => item.id))
      treeRef.value?.scrollToNode(parentId, 'center')
      treeRef.value?.setCurrentKey(parentId)
      debugger
      //通知弹窗
      emits('open-data-template-info', { parentId })
    }
  }
})

watch(
  selectedObjects,
  () => {
    if (!props.isVisible || isManualUpdate.value || isCheckUpdate.value) {
      return
    }
    if (selectedObjects.value && selectedObjects.value.length > 0) {
      const id = selectedObjects.value[selectedObjects.value.length - 1].id as string
      const nodeId = elemntList[id] ? elemntList[id].id : null
      if (nodeId) {
        const parentNodes: Array<any> = []
        findParent(treeData.value, { id: nodeId }, parentNodes)
        treeRef.value?.setExpandedKeys(parentNodes.map((item) => item.id))
        nextTick(() => {
          const { id: parentId } = parentNodes.find(
            (item: any) => String(item.level) === '1'
          )
          treeRef.value?.scrollToNode(parentId, 'center')
          //设置父及节点选中
          treeRef.value?.setCurrentKey(parentId)

          //通知弹窗
          emits('open-data-template-info', { parentId })
        })
      } else {
        //TODO: 先保留这个debug
        // console.log('id为:  ' + id + '  的元素在结构树中不存在')
      }
    }
  },
  { immediate: true, flush: 'sync' }
)

watch(hiddenObjectIds, () => {
  if (!props.isVisible || isManualUpdate.value || isCheckUpdate.value) {
    return
  }
  //如果hiddenObjectIds.value为空 则 treeRef.value?.setChecked设置为默认  setDefaultCheckedKeys
  if (hiddenObjectIds.value.length === 0) {
    treeRef.value?.setCheckedKeys(setDefaultCheckedKeys.value)
    isIsolate.value = false
  } else {
    const ids = hiddenObjectIds.value.map((x) => elemntList[x].id)
    //轮询ids中的id 调用treeRef.value?.setChecked(id, false)
    for (const id of ids) {
      treeRef.value?.setChecked(id, false)
    }
  }
})

const findParent = (
  data: any,
  target: any,
  result: any,
  props: any = { value: 'id' }
) => {
  for (const i in data) {
    const item = data[i]
    if (target.id === item[props.value]) {
      //将查找到的目标数据加入结果数组中
      result.unshift(item)
      return true
    }
    if (item.children && item.children.length > 0) {
      const ok = findParent(item.children, target, result, props)
      if (ok) {
        result.unshift(item)
        return true
      }
    }
  }
  //走到这说明没找到目标
  return false
}

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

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
  const body = await assemblyTree(params)
  console.log(body, 'body')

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
const updateHeight = () => {
  const wrapper = document.querySelector('#categorytreewrap')
  console.log(wrapper, '#categorytreewrap')

  if (wrapper) {
    containerHeight.value = wrapper.clientHeight
  }
}
onMounted(() => {
  // 在组件挂载时监听事件
  emit.on(MessageType.REFRESH_CATEGORY_TREE, async () => {
    await refresh()
  })

  updateHeight()
  // 监听窗口大小变化
  window.addEventListener('resize', updateHeight)

  // 组件销毁时移除监听
  onUnmounted(() => {
    window.removeEventListener('resize', updateHeight)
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
  if (isManualUpdate.value) {
    return
  }
  isCheckUpdate.value = true
  hiddenObjectIds.value = getBothArrays(
    setAllobjId.value,
    getAllIds(checkedKeys.checkedNodes, 'objId')
  )
  nextTick(() => {
    isCheckUpdate.value = false
  })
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

const setIsolate = (node) => {
  isManualUpdate.value = true
  if (isIsolate.value) {
    isolatedObjectIds.value = []
    treeRef.value?.setCheckedKeys(setDefaultCheckedKeys.value)
  } else {
    selectedIds.value = getNodeAllObjId(node.data)
    isolatedObjectIds.value = selectedIds.value
    treeRef.value?.setCheckedKeys([node.key])
  }
  isIsolate.value = !isIsolate.value

  // 使用 nextTick 确保所有 DOM 更新完成后再重置标志
  nextTick(() => {
    isManualUpdate.value = false
  })
}

//当tree的node被点击时触发
const handleNodeClick = (node: TreeNode) => {
  selectedIds.value = getNodeAllObjId(node.data)

  // 判断是否为部件节点（有子节点）
  const hasChildren = node.data.children && node.data.children.length > 0

  if (familySelectionMode.value && hasChildren) {
    // 部件节点：选中所有子构件
    setSelectionFromObjectIds(selectedIds.value)
    console.log('部件选择 - 选中构件数:', selectedIds.value.length)
  } else {
    // 构件节点或非家族模式：只选中单个
    node.data.objId && setSelectionFromObjectIds([node.data.objId])
    console.log('构件选择 - 选中单个:', node.data.objId)
  }
}

const zoomElement = (node: Node) => {
  if (node.childNodes && node.childNodes.length > 0) {
    return
  }
  const objId = (node.data as TreeNode).objId
  if (objId) {
    if (isObjectIdsexisted([objId])) {
      console.log(objId)

      // 判断是否为部件节点（有子节点）
      const hasChildren =
        (node.data as TreeNode).children && (node.data as TreeNode).children.length > 0

      if (familySelectionMode.value && hasChildren) {
        // 部件节点：选中所有子构件并缩放
        const allObjIds = getNodeAllObjId(node.data as TreeNode)
        setSelectionFromObjectIds(allObjIds)
        instance.zoom(allObjIds)
        console.log('双击部件 - 缩放到家族构件数:', allObjIds.length)
      } else {
        // 构件节点或非家族模式：只选中单个并缩放
        setSelectionFromObjectIds([objId])
        instance.zoom([objId])
        console.log('双击构件 - 缩放到单个:', objId)
      }
    } else {
      ElMessage({
        message: '改元素三维模型中无对应=> objId: ' + objId,
        type: 'warning'
      })
    }
  }
}

const handleGetTreeCurrentSelect = () => {
  return treeRef.value?.getCurrentNode()
}

const defaultProps = {
  id: 'id',
  children: 'children',
  label: 'label'
}

const props = defineProps<{
  isVisible: boolean
}>()

defineExpose({
  handleGetTreeCurrentSelect,
  partTreeData: computed(() => treeData.value)
})
</script>
<style scoped lang="scss">
@import '~~/assets/css/public.css';
.search-input {
  background-color: #e5e7eb;
  padding-top: 2px;
  padding-bottom: 4px;
}

:deep .el-tree {
  height: 100%;
  .el-vl__wrapper {
    height: 100%;
    .el-tree-virtual-list {
      height: 100% !important;
    }
  }
}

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
  line-height: 25px;
  display: inline-block;
}

.button-container {
  margin-top: 4px;
  margin-left: auto; /* 靠右对齐 */
  position: relative; /* 添加相对定位 */
  z-index: 2; /* 提高层级，确保按钮在上方 */
}
</style>
