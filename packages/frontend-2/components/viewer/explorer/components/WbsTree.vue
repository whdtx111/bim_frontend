<template>
  <div class="template px-4">
    <section class="template-select pb-2">
      <span class="text">数据模板</span>
      <ElSelect v-model="tree.templateId" @change="handleTemplateChange">
        <ElOption
          v-for="{ id, name } in select.templateList"
          :key="id"
          :value="id"
          :label="name"
        ></ElOption>
      </ElSelect>
    </section>
    <section class="template-tree">
      <ElAutoResizer>
        <template #default="{ height }">
          <ElTreeV2
            ref="treeRef"
            v-loading="tree.loading"
            :data="tree.data"
            :props="tree.props"
            highlight-current
            expand-on-click-node
            :show-checkbox="!data.isAddColor"
            :filter-method="filterNode"
            :default-expanded-keys="defaultExpandKeys"
            :default-checked-keys="defaultCheckedKeys"
            :height="height"
            @current-change="handleCurrentChange"
            @check="handleGetCheckedKeys"
          >
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span
                  v-if="node.level !== 1 && node.data.color && !node.data.isElementId"
                  class="color-container"
                >
                  <ElColorPicker
                    v-model="node.data.color"
                    :predefine="randomColorList"
                    @change="handleColorChange(node, data)"
                  ></ElColorPicker>
                </span>
                <span class="label-container">
                  <span @dblclick="zoomElement(node)">{{ node.data.wbsName }}</span>
                </span>
                <span v-if="!node.isLeaf" class="button-container">
                  <button class="flex" @click.stop="setTreeVisible(node)">
                    <img
                      src="~~/assets/images/filter.svg"
                      class="h-3 w-3 mr-2 cursor-pointer"
                      alt="unfold"
                    />
                  </button>
                  <template v-if="node.data.level !== 'model'">
                    <button class="flex" @click.stop="setIsolate(node)">
                      <ElIcon>
                        <img
                          v-if="node.data.isIsolate"
                          src="~~/assets/images/isolated.png"
                          class="h-3 w-3 mr-2 cursor-pointer"
                          alt="isolated"
                        />
                        <img
                          v-else
                          src="~~/assets/images/unisolated.png"
                          class="h-3 w-3 mr-2 cursor-pointer"
                          alt="unisolated"
                        />
                      </ElIcon>
                    </button>
                  </template>
                </span>
              </span>
            </template>
          </ElTreeV2>
        </template>
      </ElAutoResizer>
    </section>
    <DialogTreeIDialog
      v-model:visible="dialog.visible"
      :resource-i-d="dialog.resourceID"
      :category="dialog.category"
      :tree-item="dialog.treeItem"
      type="wbs"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  eachTree,
  findNodeAll,
  findNode,
  listToTreeWithPushElementIdToChild,
  treeToList,
  findParentNodes
} from '~/lib/core/helpers/tree'
import { useAppStore } from '~/lib/core/helpers/pinia'
import type Node from 'element-plus/es/components/tree/src/model/node'
import { useFilterUtilities, useSelectionUtilities } from '~/lib/viewer/composables/ui'
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { getTemplateList } from '~/lib/auth/services/template'
import { isEmpty, last, sample } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const emits = defineEmits(['update:data', 'switch-loading'])
const props: any = defineProps({
  data: {
    type: Object
  }
})

const appStore = useAppStore()
const route = useRoute()

const {
  viewer: { instance },
  ui: {
    treeData,
    treeNodeDict,
    revitData,
    columnColor,
    filters: { selectedObjects }
  }
} = useInjectedViewerState()
// debugger;
const { setSelectionFromObjectIds } = useSelectionUtilities()

const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

import { emit } from '~/lib/common/helpers/emitter'
import { watch } from 'vue'

const randomColorList = [
  '#ff4d4f',
  '#ffa940',
  '#bae637',
  '#4096ff',
  '#f759ab',
  '#36cfc9',
  '#b37feb',
  '#ad8b00',
  '#6B7785'
]

const treeRef = ref()

const tree = ref({
  data: [],
  props: {
    label: 'wbsName',
    value: 'wbsCode'
  },
  templateId: '',
  currentNode: {},
  unRelatedTree: {},
  loading: false
})

const dialog: any = ref({
  visible: false,
  resourceID: '',
  category: '',
  treeItem: {}
})

const select: any = ref({
  templateList: []
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  () => props?.data.wbsName,
  (val) => {
    treeRef.value?.filter(val)
  }
)

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  () => props?.data.isAddColor,
  (val: boolean) => {
    handleIsAddColor(val)
  }
)

watch(
  selectedObjects,
  () => {
    if (selectedObjects.value?.length) {
      const { id, elementId } = last(unref(selectedObjects))
      const { data } = unref(tree)
      if (data?.length) {
        const { wbsCode } = findNode(
          data,
          (treeItem: any) => treeItem.wbsName === elementId
        )
        const parentNodes = findParentNodes(data, elementId, 'wbsName')
        const parentWbsCodes = parentNodes?.map((item: any) => item.wbsCode)
        if (elementId) {
          treeRef.value?.setExpandedKeys(parentWbsCodes)
          nextTick(() => {
            treeRef.value?.scrollToNode(wbsCode, 'center')
            treeRef.value?.setCurrentKey(wbsCode)
          })
        } else {
          //TODO: 先保留这个debug
          // console.log('id为:  ' + id + '  的元素在结构树中不存在')
        }
      }
    }
  },
  { immediate: true, flush: 'sync' }
)

const treeList = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return treeToList(unref(tree).data)
})
const defaultExpandKeys = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return [unref(treeList).find((item: any) => item.wbsLv === '0')?.wbsCode]
})
const defaultCheckedKeys = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return unref(treeList).map((item: any) => item.wbsCode)
})

const wbsGroup = computed(() => {
  const { templateId } = unref(tree)
  const { templateList } = unref(select)
  return templateList?.find((item: any) => item.id === templateId)?.wbsGroup
})

const handleGetProjectIdsByElementIds = (elementIds: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return Object.values(appStore.elementList)
    .filter((item: any) => elementIds.includes(item.label))
    .map((item: any) => item.objId)
}

const handleGetNodeAllElementIds = (node: any) => {
  const { isLeaf, label } = node
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const findAllElementItem = findNodeAll([node], (item: any) => item.data.elementId)
  const elementIds = isLeaf
    ? [label]
    : findAllElementItem.reduce((acc, cur) => {
        acc.push(...cur.data.elementId)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return acc
      }, [])
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return elementIds
}

const handleColorChange = async (node: any, data: any) => {
  try {
    tree.value = {
      ...unref(tree),
      loading: true
    }
    const elementIds = handleGetNodeAllElementIds(node)
    const projectIds = handleGetProjectIdsByElementIds(elementIds)
    // instance.selection.changeOpacity(Object.keys(appStore.elementList), 1)
    const columnColorMap = projectIds.reduce((acc: any, projectId: string) => {
      acc[projectId] = node.data.color
      return acc
    }, {})
    handleAddRandomColor([data])
    // columnColor.value = columnColorMap
    instance.selection.setUserObjectColors([
      { objectIds: projectIds, color: node.data.color, alpha: 1 }
    ])
    await handleCommitTreeWithColors([data])
  } finally {
    tree.value = {
      ...unref(tree),
      loading: false
    }
  }
}

const handleSetObjectColorsByNode = (node: any) => {
  const elementObjectMap: any = Object.values(appStore.elementList).reduce(
    (acc: any, cur: any) => {
      acc[cur.label] = cur.objId
      return acc
    },
    {}
  )
  const treeLeafs = findNodeAll([node], (item: any) => item.isLeaf)
  const elementIds = Object.keys(elementObjectMap)
  const projectIdColorMaps = treeLeafs
    .filter((treeLeaf: any) => elementIds.includes(treeLeaf.data.wbsName))
    .map((treeLeaf: any) => {
      const {
        data: { wbsName, color }
      } = treeLeaf
      const projectId = elementObjectMap[wbsName]
      if (projectId) {
        return {
          projectId,
          color
        }
      }
    })
  const userObjectColors = projectIdColorMaps.reduce((acc: any, cur: any) => {
    if (isEmpty(acc)) {
      acc.push({
        objectIds: [cur.projectId],
        color: cur.color,
        alpha: 1
      })
    } else {
      const findItem = acc.find((item: any) => item.color === cur.color)
      if (findItem) {
        findItem.objectIds.push(cur.projectId)
      } else {
        acc.push({
          objectIds: [cur.projectId],
          color: cur.color,
          alpha: 1
        })
      }
    }
    return acc
  }, [])

  const columnColorMap = projectIdColorMaps.reduce((acc: any, cur: any) => {
    acc[cur.projectId] = cur.color
    return acc
  }, {})

  //instance.selection.resetColor()
  //instance.selection.clearChangedColorObj()
  columnColor.value = columnColorMap
  instance.selection.setUserObjectColors(userObjectColors)
}

const zoomElement = (node: Node) => {
  if (node.isLeaf) {
    const projectIds = handleGetProjectIdsByElementIds([node.label])
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    setSelectionFromObjectIds(projectIds)
    instance.zoom(projectIds)
  }
}

const setTreeVisible = (node: Node) => {
  dialog.value = {
    ...unref(dialog),
    category: node.label,
    resourceID: node.data.resourceId,
    treeItem: node,
    visible: true
  }
}

const setIsolate = (node: any) => {
  const elementIds = handleGetNodeAllElementIds(node)
  const projectIds = handleGetProjectIdsByElementIds(elementIds)
  // eslint-disable-next-line prefer-const
  if (node.data.isIsolate) {
    const { data } = unref(tree)
    const {
      data: { isAddColor }
    } = props
    isolatedObjectIds.value = []
    if (isAddColor) {
      const [{ wbsCode }] = data
      nextTick(() => {
        handleSetObjectColorsByNode(treeRef.value?.getNode(wbsCode))
      })
    }
  } else {
    isolatedObjectIds.value = projectIds
  }
  node.data.isIsolate = !node.data.isIsolate
}

const filterNode = (value: string, data: any) => {
  if (!value) return true
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data.wbsName.includes(value)
}

const handleCurrentChange = (data: any, node: any) => {
  tree.value = {
    ...unref(tree),
    currentNode: data
  }
  const elementIds = handleGetNodeAllElementIds(node)
  const projectIds = handleGetProjectIdsByElementIds(elementIds)
  setSelectionFromObjectIds(projectIds)
}

const handleGetAllElements = () => {
  const { data } = unref(tree)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return findNodeAll(data, (treeItem) => !treeItem.children)
}

const handleGetCheckedElementIds = (checkedKeys: any) => {
  const allElements = handleGetAllElements()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return allElements
    .filter((allElementsItem: any) => checkedKeys.includes(allElementsItem.wbsCode))
    .reduce((acc: any, cur: any) => {
      acc = acc.concat(cur.wbsName)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    }, [])
}

const handleGetCheckedKeys = (node: any, checked: any) => {
  const { checkedKeys } = checked

  const checkedElementIds = handleGetCheckedElementIds(checkedKeys)
  const checkedProjectIds = handleGetProjectIdsByElementIds(checkedElementIds)

  const hideObjetIds = Object.keys(appStore.elementList).filter(
    (projectId: any) => !checkedProjectIds.includes(projectId)
  )
  hiddenObjectIds.value = hideObjetIds
}

const handleIsAddColor = async (isAdd: boolean) => {
  const { data } = unref(tree)
  try {
    tree.value = {
      ...unref(tree),
      loading: true
    }
    emits('switch-loading', true)
    if (isAdd) {
      const [{ wbsCode }] = data
      //从后台获取 wbsCode 与 颜色关系
      const wbsWithColors = await handleGetWbsCodeColorRelated()
      const treeWithColors = handleAddRandomColor(data, wbsWithColors)
      await handleCommitTreeWithColors(treeWithColors)
      await nextTick(() => {
        handleSetObjectColorsByNode(treeRef.value?.getNode(wbsCode))
      })
    } else {
      handleDeleteRandomColor(data)
      emit.emit('trackAndResetFilters')
    }
  } finally {
    tree.value = {
      ...unref(tree),
      loading: false
    }
    emits('switch-loading', false)
  }
}

const handleDeleteRandomColor = (data: any) => {
  data.forEach((treeItem: any) => {
    if (treeItem.children) {
      delete treeItem.color
      handleDeleteRandomColor(treeItem.children)
    }
    delete treeItem.color
  })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  tree.value = {
    ...unref(tree),
    data
  }
}

const handleAddRandomColor = (data: any, wbsWithColors: any = []) => {
  const findOrderColorByWbsCode = (code: string) => {
    const [{ wbsCode, children }] = data
    const wbsCodeList = children.map((item: any) => item.wbsCode)
    wbsCodeList.unshift(wbsCode)
    const findIndex = wbsCodeList.findIndex((wbsCode: string) => wbsCode === code)
    return randomColorList[findIndex] ?? sample(randomColorList)
  }

  eachTree(data, (current: any, parent: any) => {
    const apiColor: any = wbsWithColors?.find(
      (wbsColorItem: any) => wbsColorItem.wbsCode === current.wbsCode
    )?.color //后台存储颜色

    if (Number(current.wbsLv) <= 1) {
      //current.defaultColor  未关联预设颜色 不入库
      current.color =
        apiColor ||
        current.color ||
        current.defaultColor || //未关联默认颜色
        findOrderColorByWbsCode(current.wbsCode)
    } else {
      current.color = apiColor || parent.color || current.color
    }
  })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

const handleGetWbsTree = async () => {
  const wbsTree = await appStore.getWbsTree()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const { tree: data, unRelatedTree } = listToTreeWithPushElementIdToChild(
    wbsTree
  ) as any
  tree.value = {
    ...unref(tree),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    data,
    unRelatedTree
  }
  await nextTick(() => {
    treeRef.value.setExpandedKeys(unref(defaultExpandKeys))
    handleIsAddColor(props?.data.isAddColor)
  })
}

const handleGetWbsCodeColorRelated = async () => {
  const params = {
    wbsId: unref(wbsGroup)
  }
  const { success, data } = (await fetchService.get(
    '/sp/backend/getAllWbsParametersCopyColorByWbsId.do',
    params
  )) as any
  if (success) {
    return data
  }
  return []
}

const handleCommitTreeWithColors = async (data: any) => {
  //过滤掉未关联 / 最下级为elementId 项
  const omitElementIdWbsCodeList = findNodeAll(
    data,
    (treeItem) => treeItem.wbsCode && !treeItem.isElementId && !treeItem.defaultColor
  )
  const params = omitElementIdWbsCodeList.map((item: any) => {
    return {
      wbsCode: item.wbsCode,
      color: item.color,
      wbsId: unref(wbsGroup)
    }
  })

  const { success } = (await fetchService.post(
    '/sp/backend/addWbsParametersCopyColorList.do',
    params
  )) as any
  if (success) {
  }
}

const handleTemplateChange = async () => {
  const { templateId } = unref(tree)
  appStore.templateId = templateId
  //获取所有关联过的wbs
  await appStore.getAllElementWbs()
  await handleGetWbsTree()
}

const handleGetTemplate = async () => {
  const {
    params: { modelId: branchId, id: streamId }
  } = route
  const { success, data } = await getTemplateList({ branchId, streamId })
  if (success) {
    const templateList = data.filter((item: any) => item.type === 'template')
    const [{ id: templateId, wbsGroup }] = templateList
    if (!templateId) {
      ElMessage.error('请先创建模板')
      return false
    }
    select.value = {
      ...unref(select),
      templateList
    }
    tree.value = {
      ...unref(tree),
      templateId
    }
    appStore.templateId = templateId
    appStore.wbsGroup = wbsGroup
    //获取所有关联过的wbs
    await appStore.getAllElementWbs()
    await appStore.getElementTree('')
    //得到 wbsCode 给树默认展开第一级
    await appStore.getWbsById(wbsGroup)
    await handleGetWbsTree()
  }
}

const handleListener = () => {
  emit.on('reset-models-state', () => {
    emits('update:data', { ...props.data, isAddColor: false })
  })
}

onMounted(() => {
  handleGetTemplate()
  handleListener()
})

defineExpose(tree)
</script>

<style scoped lang="scss">
.template {
  &-select {
    display: flex;

    .text {
      font-size: 14px;
      font-weight: 600;
      line-height: 22px;
      text-align: left;
      color: #606266;
      flex: none;
      display: flex;
      align-items: center;
      padding-right: 16px;
    }
  }

  .template-tree {
    height: calc(100vh - 333px);
  }

  .custom-tree-node {
    width: 100%;
    display: flex;
    align-items: center;
    position: relative; /* 添加相对定位 */

    :deep .color-container {
      .el-color-picker {
        &__trigger {
          border: none;

          .el-color-picker__icon {
            display: none;
          }
        }
      }
    }

    .label-container {
      flex: 1;
      overflow: hidden;
      /* 超出部分隐藏 */
      white-space: nowrap;
      /* 防止文字换行 */
      text-overflow: ellipsis;
      /* 超出显示省略号 */
      position: relative;
      /* 添加相对定位 */
      z-index: 1;
      /* 提高层级，确保文字在上方 */
      padding-right: 4px;
      width: 100px;
    }

    .button-container {
      margin-top: 4px;
      margin-left: auto;
      /* 靠右对齐 */
      position: relative;
      /* 添加相对定位 */
      z-index: 2;
      /* 提高层级，确保按钮在上方 */
      display: flex;
    }
  }
}
</style>
