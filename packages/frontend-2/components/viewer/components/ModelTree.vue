<template>
  <div class='model-list'>
    <section class="model-list-title">
      <span>焊缝列表</span>
    </section>
    <section class="model-list-filter pb-2">
      <div class="mb-3">
        <ElInput v-model="tree.label" placeholder="请输入搜索内容" clearable></ElInput>
      </div>
      <div class="flex">
        <span class="text">筛选</span>
        <ElSelect multiple collapse-tags :max-collapse-tags="1" clearable v-model="tree.status"
                  @change="handleFilterChange">
          <ElOption v-for="({label,value}) in select.status" :key="value" :value="value" :label="label"></ElOption>
        </ElSelect>
      </div>
    </section>
    <section class="model-list-tree">
      <ElAutoResizer>
        <template #default="{ height }">
          <ElButton type = "text" @click="handleCheckedChange(false)" class = "check-all">取消全选</ElButton>
<!--          <ElCheckbox v-model="tree.checkAll" class="check-all" @change="handleCheckedChange(false)">取消全选</ElCheckbox>-->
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
                    <span @click="zoomElement(node)">{{ node.data.label }}</span>
                  </span>
                  <span class="dot-container">
                    <span class="w-[6px] h-[6px] rounded-full inline-block"
                          :style="{'background-color' : bgColorMap[node.data.checkStatus || '3']}"></span>
                  </span>
              </span>
            </template>
          </ElTreeV2>
        </template>
      </ElAutoResizer>
    </section>
    <ViewerComponentsProblemSnapshot ref="problemSnapshotRef" @success="handleSuccess"/>
  </div>
</template>

<script lang="ts" setup>
import {findNodeAll, treeToList} from "~/lib/core/helpers/tree";
import {useFilterUtilities, useSelectionUtilities} from "~/lib/viewer/composables/ui";
import {useAppStore} from "~/lib/core/helpers/pinia";
import type Node from "element-plus/es/components/tree/src/model/node";
import {useInjectedViewerState} from "~/lib/viewer/composables/setup";
import {FetchService} from "~/lib/server/fetch/service";
import {em} from "polished";

const {
  filters: {isolatedObjectIds, hiddenObjectIds}
} = useFilterUtilities()

const {
  viewer: {instance},
  ui: {
    treeData,
  },
  resources: {
    response: {resourceItems, project}
  }
} = useInjectedViewerState()

const {setSelectionFromObjectIds} = useSelectionUtilities()

const emits = defineEmits(['getWeldCheckedData'])
const appStore = useAppStore()
const fetchService = new FetchService();

const treeRef = ref()
const problemSnapshotRef = ref()

const tree = ref({
  data: [],
  props: {
    label: 'label',
    value: 'id'
  },
  checkAll: false,
  label: '',
  status: [],
  currentNode: {},
})

const select: any = ref({
  status: [
    {label: '合格', value: '1'},
    {label: '不合格', value: '2'},
    {label: '待检查', value: '3'},
  ]
})

const bgColorMap: any = {
  1: '#3DE9C0',
  2: '#F5B13E',
  3: '#B1B1B1',
}

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => tree.value.label, (val) => {
  treeRef.value?.filter(val)
  nextTick(() => {
    console.log('treeRef.value.getCheckedNodes()', treeRef.value.getCheckedNodes())
  })
})
watch(() => tree.value.status, (val) => {
  treeRef.value?.filter(val)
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
  return [] // unref(treeList).map((item: any) => item.id)
})

const handleOpen = (data: any) => {
  const projectIds = [data.objectId]
  setSelectionFromObjectIds(projectIds)
  instance.zoom(projectIds)
  problemSnapshotRef.value.handleOpen(data)
}
const handleFilterChange = () => {

}

const filterNode = (value: string, data: any) => {
  if (!value) return true
  if (Array.isArray(value)) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return value.length ? value.includes(data.checkStatus) : true
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data.label.includes(value)
}

const handleGetNodeAllObjIds = (node: any) => {
  const {isLeaf, data: {objId}} = node
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const findAllElementItem = findNodeAll(Array.isArray(node) ? node : [node], (item: any) => item.data.objId)
  const objIds = isLeaf ? [objId] : findAllElementItem.reduce((acc, cur) => {
    acc.push(cur.data.objId)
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
  /*const projectIds = handleGetNodeAllObjIds(node)
  setSelectionFromObjectIds(projectIds)*/
}

const handleGetWeldCheckedData = (checkedNodes: any) => {
  const {status} = unref(select)
  const objectProps = checkedNodes.map((checkedNode: any) => {
    const {id, label, weldNum, checkStatus} = checkedNode
    return {
      objectId: id,
      objectName: label,
      problemStatus: checkStatus,
      problemStatusLabel: status.find((statusItem: any) => statusItem.value === checkStatus)?.label,
      color: bgColorMap[checkStatus],
      weldNum
    }
  })
  emits('getWeldCheckedData', objectProps)
}

const handleCheckedChange = (checked: boolean) => {
  const checkedKeys = unref(tree).data.map((item: any) => item.id)
  treeRef.value.setCheckedKeys(checked ? checkedKeys : [])
  nextTick(() => {
    handleGetCheckedKeys()
  })
}

const handleGetCheckedKeys = () => {
  const checkedNodes = treeRef.value.getCheckedNodes()
  handleGetWeldCheckedData(checkedNodes)
}

const zoomElement = (node: Node) => {
  if (node.isLeaf) {
    const projectIds = [node.data.id]
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    setSelectionFromObjectIds(projectIds)
    instance.zoom(projectIds)
  }
}

const handleGetComponentTree = async () => {
  const {data: commitId} = await appStore.getResourceId() as any
  const params = {
    commitId,
    streamId: appStore.projectId,
  }
  const {code, data} = await fetchService.get('/bff/psql/weldTree', params) as any
  if (code === 200) {
    tree.value = {
      ...unref(tree),
      data
    }
  }
}

const handleSuccess = async () => {
  await handleGetComponentTree()
  await nextTick(() => {
    handleGetWeldCheckedData(treeRef.value.getCheckedNodes())
  })

}

onMounted(() => {
  handleGetComponentTree()
})

defineExpose({
  handleOpen
})

</script>

<style scoped lang="scss">
.model-list {
  position: absolute;
  right: 0;
  bottom: 0;
  top: 56px;
  width: 20%;
  background-color: #fff;
  box-shadow: -8px 0px 0px 0px #E2E8F0;

  &-title {
    height: 44px;
    line-height: 44px;
    background-color: #F2F4F7;
    font-size: 16px;
    text-align: center;
  }

  &-filter {
    padding: 0.8rem;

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
    height: calc(100vh - 214px);

    .check-all {
      padding-left: 24px;
    }
  }

  .custom-tree-node {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .dot-container {
      margin-right: 10%;
      display: flex;
      align-items: center;
    }
  }
}
</style>
