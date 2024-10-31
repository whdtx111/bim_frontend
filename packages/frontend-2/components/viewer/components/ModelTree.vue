<template>
  <div class="model-list">
    <section class="model-list-title">
      <span>焊缝列表</span>
    </section>
    <section class="model-list-filter pb-2">
      <div class="mb-3">
        <ElInput
          v-model="tree.label"
          placeholder="请输入搜索内容"
          clearable
          @input="debounceSearch"
        ></ElInput>
      </div>
      <div class="flex">
        <span class="text">筛选</span>
        <ElSelect
          v-model="tree.status"
          multiple
          collapse-tags
          :max-collapse-tags="1"
          clearable
          @change="handleFilterChange"
        >
          <ElOption
            v-for="{ label, value } in select.status"
            :key="value"
            :value="value"
            :label="label"
          ></ElOption>
        </ElSelect>
      </div>
    </section>
    <section class="model-list-tree">
      <ElAutoResizer>
        <template #default="{ height }">
          <ElCheckbox
            v-if="tree.data?.length"
            v-model="tree.checkAll"
            class="check-all"
            @change="handleCheckedChange"
          >
            全选
          </ElCheckbox>
          <ElTreeV2
            ref="treeRef"
            v-loading="tree.loading"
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
                <span v-if="node.isLeaf" class="action-container">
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
                  <span class="dot-container">
                    <span
                      class="w-[6px] h-[6px] rounded-full inline-block"
                      :style="{
                        'background-color': bgColorMap[node.data.checkStatus || '3']
                      }"
                    ></span>
                  </span>
                </span>
              </span>
            </template>
          </ElTreeV2>
        </template>
      </ElAutoResizer>
    </section>
    <ViewerComponentsProblemSnapshot
      ref="problemSnapshotRef"
      @success="handleSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import { findNodeAll, eachTree, treeToList } from '~/lib/core/helpers/tree'
import { useFilterUtilities, useSelectionUtilities } from '~/lib/viewer/composables/ui'
import { useAppStore } from '~/lib/core/helpers/pinia'
import type Node from 'element-plus/es/components/tree/src/model/node'
import { useInjectedViewerState } from '~/lib/viewer/composables/setup'
import { FetchService } from '~/lib/server/fetch/service'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { cloneDeep, isEmpty, debounce } from 'lodash-es'
import { ViewerEvent } from '@speckle/viewer'
import { until } from '@vueuse/core'
import { timeoutAt, TimeoutError } from '@speckle/shared'
import { useViewerEventListener } from '~/lib/viewer/composables/viewer'

const {
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const {
  viewer: { instance },
  ui: {
    columnColor,
    isOnlyWeld,
    filters: { selectedObjects }
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()

const { setSelectionFromObjectIds } = useSelectionUtilities()

const emits = defineEmits(['getWeldCheckedData'])
const route = useRoute()
const appStore = useAppStore()
const fetchService = new FetchService()

const treeRef = ref()
const problemSnapshotRef = ref()

const tree = ref({
  data: [],
  dataClone: [],
  dataMap: {},
  props: {
    label: 'label',
    value: 'id',
    children: 'children'
  },
  loading: false,
  checkAll: false,
  label: '',
  status: [],
  currentTag: {},
  currentNode: {}
})

const select: any = ref({
  status: [
    { label: '合格', value: '1' },
    { label: '不合格', value: '2' },
    { label: '待检查', value: '3' },
    { label: '整改后合格', value: '4' }
  ]
})

const bgColorMap: any = {
  1: '#3DE9C0',
  2: '#F5B13E',
  3: '#B1B1B1',
  4: '#3E9DF5'
}

const debounceSearch = debounce(() => handleGetComponentTree(), 300)

watch(
  () => treeRef.value?.getCheckedKeys(),
  (checkedKeys) => {
    const { data } = unref(tree)
    const treeList = treeToList(data)
    if (treeList.length === checkedKeys.length) {
      tree.value = {
        ...unref(tree),
        checkAll: true
      }
    } else {
      tree.value = {
        ...unref(tree),
        checkAll: false
      }
    }
  }
)

watch(
  () => selectedObjects,
  (objs, prev) => {
    if (objs.value.length > 0) {
      const [{ id }] = unref(objs)
      if (objs.value.length === 1) {
        handleGetObjInfoById(id)
      }
    } else {
      //instance.selection.resetColor()
      //instance.selection.clearChangedColorObj()
      // emits('getWeldCheckedData', [])
    }
  },
  { deep: true }
)

useViewerEventListener(ViewerEvent.LoadComplete, () => {
  setTimeout(() => handleSetWeldColor(), 40)
})

watch(resourceItems, async () => {
  if (resourceItems.value?.length) {
    await handleGetComponentTree()
    await handleGetComponentTreeMap()
  }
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

//data：要遍历的数据， target：查找目标， result用于装查找结果的数组
const findParent = (data: any, target: any, result: any) => {
  for (const i in data) {
    const item = data[i]
    if (target.id === item.id) {
      //将查找到的目标数据加入结果数组中
      result.unshift(item)
      return true
    }
    if (item.children && item.children.length > 0) {
      const ok = findParent(item.children, target, result)
      if (ok) {
        result.unshift(item)
        return true
      }
    }
  }
  //走到这说明没找到目标
  return false
}

const weldSelectDeb = debounce((objectIds) => {
  const objectPropArray = []
  /*instance.selection.resetColor()
  instance.selection.clearChangedColorObj()*/
  for (const objectId of objectIds) {
    const { dataMap } = unref(tree) as any
    if (dataMap[objectId]) {
      const { label, checkStatus } = dataMap[objectId]
      const { status } = unref(select)
      const objectProps = {
        objectId,
        objectName: label,
        problemStatus: checkStatus,
        problemStatusLabel: status.find(
          (statusItem: any) => statusItem.value === checkStatus
        )?.label,
        color: bgColorMap[checkStatus]
      }
      objectPropArray.push(objectProps)
      /*instance.selection.setUserObjectColors([
        { objectIds: [objectId], color: 'ffa500', opacity: 1 }
      ])*/
    }
  }
  treeRef.value.setCheckedKeys(objectIds)
  emits('getWeldCheckedData', objectPropArray)
}, 30) // 300ms 的防抖时间
emit.on(MessageType.ONLY_WELD, weldSelectDeb)

emit.on(MessageType.ISOLATE_WELD, (current) => {
  if (current) {
    eachTree(unref(tree).data, (item: any, _parent: any) => {
      if (!isEmpty(_parent)) {
        item.isIsolate = true
      }
    })
    isolatedObjectIds.value = [...appStore.grids, ...Object.keys(tree.value.dataMap)]
  } else {
    eachTree(unref(tree).data, (item: any, _parent: any) => {
      if (!isEmpty(_parent)) {
        item.isIsolate = false
      }
    })
    isolatedObjectIds.value = []
  }
  handleSetWeldColor()
})
const handleOpen = (data: any) => {
  const projectIds = [data.objectId]
  setSelectionFromObjectIds(projectIds)
  instance.zoom(projectIds)
  problemSnapshotRef.value.handleOpen(data)
  //设置当前焊缝颜色
  instance.selection.setUserObjectColors([
    {
      objectIds: projectIds,
      color: data.color
    }
  ])
  tree.value = {
    ...unref(tree),
    currentTag: data
  }
}

const handleFilterChange = () => {
  handleGetComponentTree()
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

const handleCurrentChange = (data: any, node: any) => {
  tree.value = {
    ...unref(tree),
    currentNode: data
  }
}

const handleGetObjInfoById = (objectId: any) => {
  const { dataMap } = unref(tree) as any
  if (dataMap[objectId]) {
    const { label, checkStatus } = dataMap[objectId]
    const { status } = unref(select)
    const objectProps = {
      objectId,
      objectName: label,
      problemStatus: checkStatus,
      problemStatusLabel: status.find(
        (statusItem: any) => statusItem.value === checkStatus
      )?.label,
      color: bgColorMap[checkStatus]
    }
    emits('getWeldCheckedData', [objectProps])
    treeRef.value.setCheckedKeys([objectId])
    /*instance.selection.resetColor()
    instance.selection.clearChangedColorObj()
    instance.selection.setUserObjectColors([
      { objectIds: [objectId], color: 'ffa500', opacity: 1 }
    ])*/
    //补充逻辑  调到对应tree的位置
    const result: any = []
    findParent(unref(tree).data, { id: objectId }, result)
    const parentIds = result
      .filter((item: any) => !item.isLeaf)
      .map((item: any) => item.id)

    if (objectId) {
      treeRef.value?.setExpandedKeys(parentIds)
      treeRef.value?.scrollToNode(objectId, 'center')
      treeRef.value?.setCurrentKey(objectId)
    }
  }
}

const handleGetWeldCheckedData = (checkedNodes: any) => {
  const { status } = unref(select)
  const objectProps = checkedNodes
    .filter((item: any) => item.isLeaf)
    .map((checkedNode: any) => {
      const { id, label, weldNum, checkStatus } = checkedNode
      return {
        objectId: id,
        objectName: label,
        problemStatus: checkStatus,
        problemStatusLabel: status.find(
          (statusItem: any) => statusItem.value === checkStatus
        )?.label,
        color: bgColorMap[checkStatus],
        weldNum
      }
    })
  emits('getWeldCheckedData', objectProps)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return objectProps
}

const handleCheckedChange = (checked: boolean) => {
  const checkedKeys = treeToList(cloneDeep(unref(tree).data))
    .filter((item: any) => item.isLeaf)
    .map((item: any) => item.id)
  treeRef.value.setCheckedKeys(checked ? checkedKeys : [])
  nextTick(() => {
    handleGetCheckedKeys()
  })
}

const handleGetCheckedKeys = () => {
  const checkedNodes = treeRef.value.getCheckedNodes()
  handleGetWeldCheckedData(checkedNodes)
}

const setIsolate = (node: any) => {
  const { data } = unref(tree)
  const isolatedNodes = [
    ...findNodeAll(data, (nodeItem: any) => {
      if (nodeItem.isLeaf) {
        return nodeItem.isIsolate
      }
    }),
    { id: node.key }
  ]

  // eslint-disable-next-line prefer-const
  if (node.data.isIsolate) {
    isolatedObjectIds.value = []

    isOnlyWeld.value = false
    eachTree(unref(tree).data, (item: any, _parent: any) => {
      if (!isEmpty(_parent)) {
        item.isIsolate = false
      }
    })
  } else {
    isolatedObjectIds.value = [
      ...appStore.grids,
      ...isolatedNodes.map((item: any) => item.id)
    ]
    node.data.isIsolate = !node.data.isIsolate
  }
  handleSetWeldColor()
}

const zoomElement = (node: Node) => {
  if (node.isLeaf) {
    const projectIds = [node.data.id]
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    setSelectionFromObjectIds(projectIds)
    instance.zoom(projectIds)
    instance.selection.setUserObjectColors([
      {
        objectIds: projectIds,
        color: bgColorMap[node.data.checkStatus]
      }
    ])
  }
}

const handleGetComponentTree = async () => {
  try {
    tree.value = {
      ...unref(tree),
      loading: true
    }
    const { status, label } = unref(tree)
    const params = {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      commitId: resourceItems.value.map((item: any) => item.versionId).join(','),
      streamId: project.value?.id || useRoute().params?.id,
      checkStatus: status.join(','),
      label
    }
    const { code, data } = (await fetchService.get('/bff/psql/weldTree', params)) as any
    if (code === 200) {
      tree.value = {
        ...unref(tree),
        data
      }
      //没有过滤条件 clone 一份完全数据
      if (isEmpty(status) && !label) {
        tree.value = {
          ...unref(tree),
          dataClone: cloneDeep(data)
        }
      }
    }
  } finally {
    tree.value = {
      ...unref(tree),
      loading: false
    }
  }
}

const handleGetComponentTreeMap = async () => {
  const params = {
    commitId: resourceItems.value.map((item: any) => item.versionId).join(','),
    streamId: project.value?.id || useRoute().params?.id
  }
  const { code, data } = (await fetchService.get('/bff/psql/allWeld', params)) as any
  if (code === 200) {
    const dataMap = {}
    appStore.grids = []
    for (const key of Object.keys(data)) {
      if (!data[key].isGrid) {
        dataMap[key] = data[key]
      } else {
        appStore.grids.push(key)
      }
    }
    tree.value = {
      ...unref(tree),
      dataMap
    }
    appStore.weldIds = new Set(Object.keys(data))
  }
}

// eslint-disable-next-line @typescript-eslint/require-await
const handleSetWeldColor = async () => {
  console.log('setColor')
  const { dataClone } = unref(tree)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const userObjectColors = treeToList(dataClone)
    .filter((item: any) => item.isLeaf)
    .reduce((acc, cur) => {
      if (isEmpty(acc)) {
        acc.push({
          objectIds: [cur.id],
          color: bgColorMap[cur.checkStatus],
          opacity: 1,
          checkStatus: cur.checkStatus
        })
      } else {
        const findItem = acc.find((item: any) => item.checkStatus === cur.checkStatus)
        if (findItem) {
          findItem.objectIds.push(cur.id)
        } else {
          acc.push({
            objectIds: [cur.id],
            color: bgColorMap[cur.checkStatus],
            opacity: 1,
            checkStatus: cur.checkStatus
          })
        }
      }
      return acc
    }, [])

  //instance.selection.resetColor()
  instance.selection.clearChangedColorObj()
  instance.selection.setUserObjectColors(userObjectColors)
  instance.requestRender()
}

const handleSuccess = async () => {
  //防止筛选条件 在拉取树之前获取选中
  const checkedNodes = treeRef.value.getCheckedNodes()

  await handleGetComponentTree()
  await handleGetComponentTreeMap()

  await nextTick(() => {
    const [{ id, ...res }] = checkedNodes
    const { dataMap } = unref(tree) as any
    const { checkStatus } = dataMap[id] as any
    const [objectProps] = handleGetWeldCheckedData([{ id, ...res, checkStatus }])
    setTimeout(() => {
      //保持窗口开着
      handleOpen(objectProps)
    }, 50)
  })
}

const handleListener = () => {
  emit.on('reset-models-state', () => {
    eachTree(unref(tree).data, (item: any, _parent: any) => {
      if (!isEmpty(_parent)) {
        item.isIsolate = false
      }
    })
  })
}

onMounted(() => {
  //handleGetComponentTree()
  //handleGetComponentTreeMap()
  handleListener()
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
  width: 320px;
  background-color: #fff;
  box-shadow: -8px 0px 0px 0px #e2e8f0;

  &-title {
    height: 44px;
    line-height: 44px;
    background-color: #f2f4f7;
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

    .action-container {
      margin-right: 10%;
      display: flex;
      gap: 20px;
      align-items: center;

      .dot-container {
        display: flex;
        align-items: center;
      }
    }
  }
}
</style>
