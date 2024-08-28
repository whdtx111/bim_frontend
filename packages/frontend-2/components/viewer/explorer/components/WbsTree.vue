<template>
  <div class="template px-4">
    <section class="template-select py-3">
      <span class="text">数据模板</span>
      <ElSelect v-model="tree.templateId" @change="handleTemplateChange">
        <ElOption v-for="({id,name}) in select.templateList" :key="id" :value="id" :label="name"></ElOption>
      </ElSelect>
    </section>
    <section class="template-tree">
      <ElAutoResizer>
        <template #default="{ height }">
          <ElTreeV2
            ref="treeRef"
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
            <template #default="{ node }">
             <span class="custom-tree-node">
              <span v-if="node.data.color" class="color-container">
                <ElColorPicker v-model="node.data.color" @change="handleColorChange(node)"></ElColorPicker>
              </span>
              <span class="label-container">
                <span @dblclick="zoomElement(node)">{{ node.data.wbsName }}</span>
              </span>
              <span class="button-container" v-if="!node.isLeaf">
                <button @click.stop="setTreeVisible(node)" class="flex">
                    <img
                      src="~~/assets/images/filter.svg"
                      class="h-3 w-3 mr-2 cursor-pointer"
                      alt="unfold"
                    />
                </button>
                <template v-if="node.data.level !== 'model'">
                  <button @click.stop="setIsolate(node)" class="flex">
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
import {findNodeAll, listToTreeWithPushElementIdToChild, treeToList} from "~/lib/core/helpers/tree";
import {useAppStore} from "~/lib/core/helpers/pinia";
import type Node from "element-plus/es/components/tree/src/model/node";
import {useFilterUtilities, useSelectionUtilities} from "~/lib/viewer/composables/ui";
import {useInjectedViewerState} from "~/lib/viewer/composables/setup";
import {getTemplateList} from "~/lib/auth/services/template";
import {sample} from 'lodash-es'

const props: any = defineProps({
  data: {
    type: Object
  }
})

const appStore = useAppStore()
const route = useRoute()

const {
  viewer: {instance},
  ui: {
    treeData,
    treeNodeDict,
    revitData
  },
} = useInjectedViewerState()
// debugger;
const {setSelectionFromObjectIds} = useSelectionUtilities()

const {
  filters: {isolatedObjectIds, hiddenObjectIds}
} = useFilterUtilities()

const randomColorList = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#303133', '#CDD0D6']

const treeRef = ref()

const tree = ref({
  data: [],
  props: {
    label: 'wbsName',
    value: 'wbsCode'
  },
  templateId: '',
  currentNode: {},
  unRelatedTree: {}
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
watch(() => props?.data.wbsName, (val) => {
  treeRef.value?.filter(val)
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => props?.data.isAddColor, (val: boolean) => {
  handleIsAddColor(val)
})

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

const handleGetProjectIdsByElementIds = (elementIds: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return Object.values(appStore.elementList).filter((item: any) => elementIds.includes(item.label)).map((item: any) => item.objId)
}

const handleGetNodeAllElementIds = (node: any) => {
  const {isLeaf, key} = node
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const findAllElementItem = findNodeAll([node], (item: any) => item.data.elementId)
  const elementIds = isLeaf ? [key] : findAllElementItem.reduce((acc, cur) => {
    acc.push(...cur.data.elementId)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, [])
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return elementIds
}
const handleColorChange = (node: any) => {
  const elementIds = handleGetNodeAllElementIds(node)
  const projectIds = handleGetProjectIdsByElementIds(elementIds)
  // instance.selection.changeOpacity(Object.keys(appStore.elementList), 1)
  instance.selection.setUserObjectColors([
    {objectIds: projectIds, color: node.data.color, alpha: 1}
  ])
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
    isolatedObjectIds.value = []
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
  const {unRelatedTree} = unref(tree)
  if (node.key === unRelatedTree.wbsCode) {
    const unRelatedElementIds = unRelatedTree.children.map((item: any) => item.wbsName)
    const unRelatedProjectIds = handleGetProjectIdsByElementIds(unRelatedElementIds)
    setSelectionFromObjectIds(unRelatedProjectIds)
  } else {
    const elementIds = handleGetNodeAllElementIds(node)
    const projectIds = handleGetProjectIdsByElementIds(elementIds)
    setSelectionFromObjectIds(projectIds)
  }
}

const handleGetCheckedElementIds = (checkedKeys: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return appStore.wbsAllRelated.filter((relatedItem: any) => checkedKeys.includes(relatedItem.wbsCode)).reduce((acc: any, cur: any) => {
    acc = acc.concat(cur.elementId)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, [])
}
const handleGetUnRelatedElementIds = (checkedKeys: any) => {
  const {unRelatedTree} = unref(tree)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return unRelatedTree.children.filter((item: any) => checkedKeys.includes(item.wbsCode)).map((item: any) => item.wbsName)
}

const handleGetCheckedKeys = (node: any, checked: any) => {
  const {checkedKeys} = checked
  const unRelatedElementIds = handleGetUnRelatedElementIds(checkedKeys)
  const unRelatedProjectIds = handleGetProjectIdsByElementIds(unRelatedElementIds)

  const checkedElementIds = handleGetCheckedElementIds(checkedKeys)
  const checkedProjectIds = handleGetProjectIdsByElementIds(checkedElementIds)

  const omitUnRelatedProjectIds = Object.keys(appStore.elementList).filter((projectId: any) => !unRelatedProjectIds.includes(projectId))
  const hideObjetIds = omitUnRelatedProjectIds.filter((projectId: any) => !checkedProjectIds.includes(projectId))
  hiddenObjectIds.value = hideObjetIds
}

const handleIsAddColor = (isAdd: boolean) => {
  if (isAdd) {
    handleAddRandomColor(unref(tree).data)
  } else {
    handleDeleteRandomColor(unref(tree).data)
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

const handleAddRandomColor = (data: any) => {
  data.forEach((treeItem: any) => {
    if (treeItem.children) {
      treeItem.color = sample(randomColorList)
      handleAddRandomColor(treeItem.children)
    }
    treeItem.color = sample(randomColorList)
  })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

const handleGetWbsTree = async () => {
  const wbsTree = await appStore.getWbsTree()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const {tree: data, unRelatedTree} = listToTreeWithPushElementIdToChild(wbsTree) as any
  tree.value = {
    ...unref(tree),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    data,
    unRelatedTree
  }
  await nextTick(() => {
    treeRef.value.setExpandedKeys(unref(defaultExpandKeys))
  })
}

const handleTemplateChange = async () => {
  const {templateId} = unref(tree)
  appStore.templateId = templateId;
  //获取所有关联过的wbs
  await appStore.getAllElementWbs()
  await handleGetWbsTree()
}

const handleGetTemplate = async () => {
  const {params: {modelId: branchId}} = route
  const {success, data} = await getTemplateList({branchId})
  if (success) {
    const templateList = data.filter((item: any) => item.type === 'template')
    const [{id: templateId, wbsGroup}] = templateList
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
    appStore.templateId = templateId;
    appStore.wbsGroup = wbsGroup
    //获取所有关联过的wbs
    await appStore.getAllElementWbs()
    await appStore.getElementTree()
    //得到 wbsCode 给树默认展开第一级
    await appStore.getWbsById(wbsGroup)
    await handleGetWbsTree()
  }
}

onMounted(() => {
  handleGetTemplate()
})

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
