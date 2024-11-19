<template>
  <div class="w-full h-full overflow-hidden">
    <div v-if="!tree.data.length || isCreate" class="w-full h-full">
      <el-empty description="还没有关联WBS" class="mt-40">
        <template #image>
          <img src="~~/assets/images/empty-box.png" alt="" />
        </template>
      </el-empty>
    </div>
    <el-scrollbar class="w-full h-full py-2" v-else>
      <el-tree
        ref="treeRef"
        :data="tree.data"
        class="px-3 text-black tree-line"
        node-key="wbsCode"
        v-model:default-expanded-keys="tree.defaultExpandedKeys"
        empty-text="暂无数据"
        @node-click="handleNodeClick"
        @node-expand="handleNodeExpand"
        @node-collapse="handleNodeCollapse"
      >
        <template #default="scope">
          <div :class="['text-black', 'truncate']" :title="scope.data.wbsName">
            <span>{{ scope.data.wbsName }}</span>
          </div>
        </template>
      </el-tree>
    </el-scrollbar>
  </div>
</template>
<script setup lang="ts">
import { FetchService } from '~~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { listToTree, treeToList } from '~/lib/core/helpers/tree'
import { emit } from '~/lib/common/helpers/emitter'

const appStore = useAppStore()

const wbsContext = useWbsContext().value
const emits = defineEmits<{
  (e: 'part-collapse'): void
}>()

//是否是新建
const isCreate = computed(() => {
  return appStore.templateSelect?.type !== 'template'
})

const expandNodeKeys = () => {
  treeRef.value?.getExpandedKeys()
}
const fetchService = new FetchService()

const treeRef = ref()
const tree = ref({
  data: [],
  defaultExpandedKeys: [appStore.wbsGroupCode || '']
})

const isPenultimateLevel = (node) => {
  return appStore.wbsLvList[appStore.wbsLvList.length - 2]?.code === node.wbsLv
}

// 获取最后一个层级的父节点
const getElementParent = (arr: any = []) => {
  const res: any = []
  for (const item of arr) {
    if (item.elements && item.elements.length) {
      res.push(item)
    } else {
      const data = getElementParent(item.children || [])
      res.push(...data)
    }
  }
  return res
}

const handleNodeClick = async (...data: any) => {
  const [object] = data
  if (object.wbsLv === '0') {
    return
  }
  //根据层级获取对应的 名字
  const {
    data: [{ nameCn }]
  } = await fetchService.get('/sp/backend/filterWbsLv.do', {
    code: object.wbsLv,
    wbsId: object.wbsId
  })
  emits('part-collapse')

  wbsContext.wbsCode = object.wbsCode
  wbsContext.wbsName = object.wbsName || 'file'
  wbsContext.wbsIndex = data[1]
  wbsContext.partIsLeaf = !(object.children || object.elements)
  wbsContext.nodeId = object.id
  wbsContext.wbsId = object.wbsId
  wbsContext.nameCn = nameCn
  wbsContext.wbsTreeCurrent = object
  // 由于part组件是通过v-if控制的，首次渲染时无法监听到事件，所以在下一个节点进行事件发送
  nextTick(() => {
    const obj = [toRaw(object)]
    const elements = getElementParent(obj)
    emit.emit('partTree-change', elements)
  })
}

const handleNodeExpand = (data: any, node, self) => {
  const { defaultExpandedKeys } = unref(tree)
  defaultExpandedKeys.push(data.wbsCode)
}
const handleNodeCollapse = (data: any, node, self) => {
  const { defaultExpandedKeys } = unref(tree)
  //收缩子节点
  const childWbsCodeList = [
    ...new Set([
      data.wbsCode,
      ...treeToList(data.children).map((item: any) => item.wbsCode)
    ])
  ]
  tree.value = {
    ...unref(tree),
    defaultExpandedKeys: defaultExpandedKeys.filter(
      (expandKey: any) => !childWbsCodeList.includes(expandKey)
    )
  }
}

const treeEach = (treeData: any) => {
  treeData.forEach((node: any) => {
    if (node.children?.length) {
      if (isPenultimateLevel(node)) {
        node.elements = node.children
        delete node.children
        treeEach(node.elements)
      } else {
        treeEach(node.children)
      }
    }
  })
  return treeData
}

const init = async () => {
  const wbsTree = await appStore.getWbsTree()
  //console.log('treeEach(listToTree(wbsTree))', treeEach(listToTree(wbsTree)))
  //treeData.value = listToTreeChangeLevelElement(wbsTree)
  tree.value = {
    ...unref(tree),
    data: treeEach(listToTree(wbsTree))
  }
}

const handleFlushTree = async () => {
  await init()
  await nextTick(() => {
    // treeRef.value.getCurrentNode()  有bug 获取不到最新node数据 还是上一次得
    handleNodeClick(treeRef.value.getNode(treeRef.value.getCurrentKey())?.data)
  })
}

onMounted(() => {
  init()
})

defineExpose({
  handleFlushTree
})
</script>
<style lang="scss" scoped>
.tree-line {
  :deep() {
    .el-tree-node {
      position: relative;
      padding-left: 16px; // 缩进量
    }
    .el-tree-node__children {
      padding-left: 16px; // 缩进量
    }
    .el-tree-node__content {
      padding-left: 0 !important;
    }
    .is-current > .el-tree-node__content {
      background-color: #ecf5ff;
      span {
        color: #157dec;
      }
    }
    // 竖线
    .el-tree-node::before {
      content: '';
      height: 100%;
      width: 1px;
      position: absolute;
      left: -3px;
      top: -26px;
      border-width: 1px;
      border-left: 1px dotted #eaecf0;
    }
    // 当前层最后一个节点的竖线高度固定
    .el-tree-node:last-child::before {
      height: 38px; // 可以自己调节到合适数值
    }

    // 横线
    .el-tree-node::after {
      content: '';
      width: 24px;
      position: absolute;
      left: -3px;
      top: 12px;
      border-width: 1px;
      border-top: 1px dotted #eaecf0;
    }

    // 去掉最顶层的虚线，放最下面样式才不会被上面的覆盖了
    & > .el-tree-node::after {
      border-top: none;
      border-bottom: none;
    }
    & > .el-tree-node::before {
      border-left: none;
      border-right: none;
    }

    i.is-leaf {
      padding: 6px 0;
    }

    // 展开关闭的icon
    .el-tree-node__expand-icon {
      font-size: 16px;
      // 叶子节点（无子节点）
      &.is-leaf {
        color: transparent;
        // display: none; // 也可以去掉
      }
    }
  }
}
</style>
