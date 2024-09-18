<template>
    <div class = 'model-list'>
      <section class = "model-list-title">
        <span>焊缝列表</span>
      </section>
      <section class="model-list-filter pb-2">
        <div class="mb-3">
          <ElInput v-model="tree.label" placeholder="请输入搜索内容" clearable></ElInput>
        </div>
        <div class="flex">
          <span class="text">筛选</span>
          <ElSelect multiple collapse-tags  :max-collapse-tags="1" clearable v-model="tree.status" @change="handleFilterChange">
            <ElOption v-for="({label,value}) in select.status" :key="value" :value="value" :label="label"></ElOption>
          </ElSelect>
        </div>
      </section>
      <section class="model-list-tree">
        <ElAutoResizer>
          <template #default="{ height }">
            <ElTreeV2
              ref="treeRef"
              :data="tree.data"
              :props="tree.props"
              highlight-current
              expand-on-click-node
              show-checkbox
              :filter-method="filterNode"
              :default-expanded-keys="defaultExpandKeys"
              :default-checked-keys="defaultCheckedKeys"
              :height="height"
              @current-change="handleCurrentChange"
              @check="handleGetCheckedKeys"
            >
              <template #default="{ node }">
               <span class="custom-tree-node">
                  <span class="label-container">
                    <span @dblclick="zoomElement(node)">{{ node.data.label }}</span>
                  </span>
              </span>
              </template>
            </ElTreeV2>
          </template>
        </ElAutoResizer>
      </section>
      <ViewerComponentsProblemSnapshot ref = "problemSnapshotRef"/>
    </div>
</template>

<script lang="ts" setup>
import {findNodeAll, treeToList} from "~/lib/core/helpers/tree";
import {useFilterUtilities, useSelectionUtilities} from "~/lib/viewer/composables/ui";
import {useAppStore} from "~/lib/core/helpers/pinia";
import type Node from "element-plus/es/components/tree/src/model/node";
import {useInjectedViewerState} from "~/lib/viewer/composables/setup";
const {
  filters: {isolatedObjectIds, hiddenObjectIds}
} = useFilterUtilities()

const {
  viewer: {instance},
  ui: {
    treeData,
    treeNodeDict,
    revitData
  },
} = useInjectedViewerState()

const {setSelectionFromObjectIds} = useSelectionUtilities()

const appStore = useAppStore()
const treeRef = ref()
const problemSnapshotRef = ref()

const tree = ref({
  data: [],
  props: {
    label: 'label',
    value: 'id'
  },
  label : '',
  status: [],
  currentNode: {},
})

const select: any = ref({
  status: [
    {label : '合格',value : '1'},
    {label : '不合格',value : '2'},
    {label : '待检查',value : '3'},
  ]
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => tree.value.label, (val) => {
  treeRef.value?.filter(val)
  //handleOpen()
})

const treeList = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return treeToList(unref(tree).data)
})
const defaultExpandKeys = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return []
})
const defaultCheckedKeys = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return unref(treeList).map((item: any) => item.id)
})

const handleOpen = () => {
  problemSnapshotRef.value.handleOpen(
    {problemLabel : '不合格',problemValue : '2'}
  )
}
const handleFilterChange = () => {

}

const filterNode = (value: string, data: any) => {
  if (!value) return true
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data.label.includes(value)
}

const handleGetNodeAllObjIds = (node: any) => {
  const {isLeaf,label} = node
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const findAllElementItem = findNodeAll([node], (item: any) => item.data.objId)
  const objIds = isLeaf ? [label] : findAllElementItem.reduce((acc, cur) => {
    if(cur.label){
      acc.push(cur.label)
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, [])
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return objIds
}

const handleCurrentChange = (data: any, node: any) => {
  tree.value = {
    ...unref(tree),
    currentNode: data
  }
  const projectIds = handleGetNodeAllObjIds(node)
  setSelectionFromObjectIds(projectIds)
}

const handleGetCheckedKeys = (node: any, checked: any) => {
  const {checkedKeys} = checked

  const checkedElementIds = handleGetCheckedElementIds(checkedKeys)
  const checkedProjectIds = handleGetProjectIdsByElementIds(checkedElementIds)

  const hideObjetIds = Object.keys(appStore.elementList).filter((projectId: any) => !checkedProjectIds.includes(projectId))
  hiddenObjectIds.value = hideObjetIds
}

const zoomElement = (node: Node) => {
  if (node.isLeaf) {
    debugger;
    const projectIds = [node.label]
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    setSelectionFromObjectIds(projectIds)
    instance.zoom(projectIds)
  }
}

const handleGetComponentTree = async () => {
  const data = await appStore.getElementTree() as never
  tree.value = {
    ...unref(tree),
    data
  }
}

onMounted(() => {
  handleGetComponentTree()
})

</script>

<style scoped lang="scss">
  .model-list{
    position: absolute;
    right : 0;
    bottom : 0;
    top : 56px;
    width : 20%;
    background-color: #fff;
    box-shadow: -8px 0px 0px 0px #E2E8F0;
    &-title{
      height: 44px;
      line-height: 44px;
      background-color: #F2F4F7;
      font-size : 16px;
      text-align: center;
    }
    &-filter {
      padding : 0.8rem;
      .text {
        font-size: 0.8rem;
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

    &-tree {
      height: calc(100vh - 188px);
    }

    .custom-tree-node {
      width: 100%;
      display: flex;
      align-items: center;
      position: relative; /* 添加相对定位 */
    }
  }
</style>
