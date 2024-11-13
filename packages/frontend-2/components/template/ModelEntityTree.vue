<template>
  <div class="page-dialog-project-body flex justify-between align-center">
    <div class="page-dialog-project-left p-3">
      <div class="page-dialog-project-item flex flex-col">
        <div class="flex justify-between items-center mb-2">
          <span class="title">模型结构</span>
          <span class="select-part">已选{{ leftCheckedCount }}个构件</span>
        </div>
        <div class="flex items-center justify-between gap-2">
          <ElInput
            v-model="subitemName"
            placeholder="搜索名称"
            size="default"
            clearable
          >
            <template #prefix>
              <ElIcon class="el-input__icon">
                <Search />
              </ElIcon>
            </template>
          </ElInput>
          <CommonCollapse @collapse="handleCollapseLeft" />
        </div>
        <TemplateComponentDividerModelTree
          v-if="checkCategoryRelated.length"
          ref="dividerModelTreeRef"
          :data="dividerModelTree"
          @check-change="handleCheckChange"
        />
        <TemplateComponentModelTree
          v-else
          ref="modelTreeRef"
          class="!h-[390px]"
          :tree-data="leftTreeData"
          @check-change="handleCheckChange"
        />
      </div>
    </div>
    <div
      class="page-dialog-project-center flex flex-col justify-center items-center px-4 gap-2"
    >
      <div class="manual">
        <ElButton class="bind" size="default" @click="handleRelation(true)">
          关联
        </ElButton>
        <ElButton class="un-bind" size="default" @click="handleUnRelation">
          解除
        </ElButton>
      </div>
      <div class="auto">
        <ElTooltip content="通过构建编码和语义匹配关联">
          <ElButton size="default" type="primary" class="w-full" @click="handleAiMatch">
            <ElImage :src="ai" class="w-[24px]"></ElImage>
            <span class="ml-2">智能匹配关联</span>
          </ElButton>
        </ElTooltip>
      </div>
    </div>
    <div class="page-dialog-project-right p-3">
      <div class="page-dialog-project-item flex flex-col">
        <div class="title mb-2">工程实体结构</div>
        <div class="flex items-center justify-between gap-2">
          <ElInput
            v-model="entityName"
            style="width: 100%"
            placeholder="搜索名称"
            size="default"
            clearable
          >
            <template #prefix>
              <ElIcon class="el-input__icon">
                <Search />
              </ElIcon>
            </template>
          </ElInput>
          <CommonCollapse @collapse="handleCollapseRight" />
        </div>
        <ElScrollbar>
          <div class="page-dialog-project-tree">
            <ElRadioGroup
              v-model="checkedLeaf"
              class="w-full"
              @change="handleWbsChange"
            >
              <TemplateComponentDividerEntityTree
                v-if="relatedWbsNode.length"
                ref="dividerEntityTreeRef"
                :data="dividerEntityTree"
                :checked-leaf="checkedLeaf"
                @refresh-component-tree="getComponentsTree"
              />
              <TemplateComponentEntityTree
                v-else
                ref="entityTreeRef"
                :tree-data="rightTreeData"
                :checked-leaf="checkedLeaf"
                @refresh-component-tree="getComponentsTree"
              />
            </ElRadioGroup>
          </div>
        </ElScrollbar>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { FetchService } from '~~/lib/server/fetch/service'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import ai from '~~/assets/images/ai.png'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'
import { cloneDeep, head, omit } from 'lodash-es'

interface Tree {
  label: string
  checked: boolean
  children?: Tree[]
}

const modelTable = useModelTableData().value
const wbsContext = useWbsContext().value
const store = useAppStore()

const { $eventBus } = useNuxtApp()
const fetchService = new FetchService()
const route = useRoute()

const subitemName = ref<string>('')
const entityName = ref<string>('')

const leftCheckedCount = ref<number>(0)
const checkedLeaf = ref<string>('')

const leftTreeData = ref<Tree[]>([])
const rightTreeData = ref<Tree[]>([])

const dividerModelTreeRef = ref()
const modelTreeRef = ref()
const dividerEntityTreeRef = ref()
const entityTreeRef = ref()

const dividerModelTree: any = ref([
  { title: '映射关系匹配', name: 'related', tree: [] },
  { title: '无映射关系', name: 'unrelated', tree: [] }
])

const dividerEntityTree: any = ref([
  { title: '映射关系匹配', name: 'related', tree: [] },
  { title: '无映射关系', name: 'unrelated', tree: [] }
])

const handleCheckChange = (...data: any) => {
  const typeNode = (modelTreeRef.value || dividerModelTreeRef.value)
    .getCheckedNodes()
    .filter((item: any) => item.level === 'elementId')
  leftCheckedCount.value = typeNode?.length || 0
  handleGetDividerEntityTree()
}

const handleGetUnRelatedTree = (relatedWbsList: any) => {
  const [{ children: omitParentTreeData }] = cloneDeep(rightTreeData.value)
  const omitParentTreeList = store.wbsTree.filter((item: any) => item.wbsLv !== '0')
  let result = cloneDeep(omitParentTreeList)
  //获取关联的叶子节点
  const treeLeafList = relatedWbsList.filter((item: any) => item.children?.length === 0)
  const treeLeafIdsList = treeLeafList.map((item: any) => item.id)
  treeLeafList.forEach((leafItem: any) => {
    //判断该叶子节点上一级 children 是否全部关联
    const ids = relatedWbsList
      .find((findItem: any) => findItem.id === leafItem.pid)
      ?.children?.map((mapItem: any) => mapItem.id)
    if (ids.every((id: any) => treeLeafIdsList.includes(id))) {
      //全部关联 移除所有父级
      const parentTreeList: any = []
      findParent(omitParentTreeData, leafItem, parentTreeList)
      const parentTreeIds = parentTreeList.map(
        (parentTreeItem: any) => parentTreeItem.id
      )
      result = result.filter(
        (omitParentTreeItem: any) => !parentTreeIds.includes(omitParentTreeItem.id)
      )
    } else {
      //移除该叶子节点
      result = result.filter((resultItem: any) => resultItem.id !== leafItem.id)
    }
  })
  return result
}

const handleGetDividerEntityTree = () => {
  const [{ children: omitParentTreeData }] = cloneDeep(rightTreeData.value)
  const relatedWbsList = relatedWbsNode.value
    .reduce((acc, cur) => {
      const result: any = []
      findParent(omitParentTreeData, cur, result)
      //保证输出节点唯一
      const relatedIds = acc.map((item: any) => item.id)
      result.forEach((item: any) => {
        if (!relatedIds.includes(item.id)) {
          acc.unshift(item)
        }
      })
      return acc
    }, [])
    .filter((item: any) => item.wbsLv !== '0')

  const unRelatedWbsList = handleGetUnRelatedTree(relatedWbsList)

  const unTreeLeafList = relatedWbsList.map((item: any) => {
    delete item.children
    return item
  })

  const relatedTree = listToTree(unTreeLeafList)
  const unRelatedTree = listToTree(unRelatedWbsList)
  dividerEntityTree.value = [
    { title: '映射关系匹配', name: 'related', tree: relatedTree },
    { title: '无映射关系', name: 'unrelated', tree: unRelatedTree }
  ]
}

// 将模型属性和实体关联
const handleRelation = async (isRelate: boolean) => {
  const leftCheckedNode = (modelTreeRef.value || dividerModelTreeRef.value)
    .getCheckedNodes()
    .filter((item: any) => item.level === 'elementId')
  if (!leftCheckedNode.length || !checkedLeaf.value) {
    ElMessage({
      type: 'warning',
      message: '请选择模型结构及WBS结构'
    })
    return
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const elementId = leftCheckedNode.map((item: any) => item.label)
  const data = {
    branchId: modelId.value,
    elementId,
    wbsCode: checkedLeaf.value,
    tempId: store.templateId || ''
  }
  const apiUrl = isRelate
    ? '/sp/library/linkElementWbs.do'
    : '/sp/library/unlinkElementWbs.do'
  const { success } = (await fetchService.bodyPost(apiUrl, data)) as never
  if (success) {
    leftCheckedNode?.map((item: any) => {
      item.isRelation = isRelate
    })
  }
  handleReset()

  ElMessage({
    type: 'success',
    message: isRelate ? '关联成功' : '解绑成功'
  })

  await getWbsTree()
  await handleExpandCurrent()

  // closeDialog();
  // ($eventBus as any).emit('changeRow', data);
}

const handleReset = () => {
  ;(modelTreeRef.value || dividerModelTreeRef.value).setCheckedKeys([])
  leftCheckedCount.value = 0
}

const handleExpandCurrent = async () => {
  await nextTick(() => {
    ;(dividerEntityTreeRef.value || entityTreeRef.value).setCurrentKey(
      checkedLeaf.value
    )
  })
}

const handleUnRelation = () => {
  handleRelation(false)
}

const projectId = computed(() => (route.params.id || '') as string)
const modelId = computed(() => (route.params.modelId || '') as string)

const checkedCategory = computed(() => {
  const checkedWbsCode = checkedLeaf.value
  if (checkedWbsCode) {
    return store.wbsTree.find((item) => item.wbsCode === checkedWbsCode)?.category
  }
  return []
})

const checkCategoryRelated = computed(() => {
  return [] //dividerModelTree.value.find((item : any)=>item.name === 'related')?.tree
})

const topNodeNames = computed(() => {
  const checkedNodes = (
    modelTreeRef.value || dividerModelTreeRef.value
  )?.getCheckedNodes()
  /*const halfCheckedNodes = (
    modelTreeRef.value || dividerModelTreeRef.value
  )?.getHalfCheckedNodes()
  debugger*/
  return (
    checkedNodes
      ?.filter((item: any) => item.parentId === '0')
      ?.map((item: any) => item.label) || []
  )
})

const relatedWbsNode = computed(() => {
  return store.wbsTree.filter((wbsTreeItem: any) => {
    if (
      wbsTreeItem.category?.some((categoryItem: string) =>
        unref(topNodeNames).includes(categoryItem)
      )
    ) {
      return wbsTreeItem
    }
  })
})

watch(subitemName, (query) => {
  ;(modelTreeRef.value || dividerModelTreeRef.value).filter(query)
})

watch(entityName, (query) => {
  ;(dividerEntityTreeRef.value || entityTreeRef.value).filter(query)
})

//data：要遍历的数据， target：查找目标， result用于装查找结果的数组
const findParent = (data: any, target: any, result: any) => {
  for (let i in data) {
    let item = data[i]
    if (target.id === item.id) {
      //将查找到的目标数据加入结果数组中
      result.unshift(item)
      return true
    }
    if (item.children && item.children.length > 0) {
      let ok = findParent(item.children, target, result)
      if (ok) {
        result.unshift(item)
        return true
      }
    }
  }
  //走到这说明没找到目标
  return false
}

const handleCollapseLeft = (expand: boolean) => {
  const elementTree = store.elementTree
  const listTree: any = treeToList(elementTree, { pid: 'parentId' })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const expandIds = expand ? listTree.map((item: any) => item.id) : []
  ;(modelTreeRef.value || dividerModelTreeRef.value).setExpandedKeys(expandIds)
}

const handleCollapseRight = (expand: boolean) => {
  const nodes = (dividerEntityTreeRef.value || entityTreeRef.value).getAllNodes()
  nodes.map((item: any) => {
    item.expanded = expand
  })
}

const handleWbsChange = () => {
  const relatedTree: any = []
  const unRelatedTree: any = []
  leftTreeData.value.forEach((topItem: any) => {
    if (checkedCategory.value.includes(topItem.label)) {
      relatedTree.push(topItem)
    } else {
      unRelatedTree.push(topItem)
    }
  })
  dividerModelTree.value = [
    { title: '映射关系匹配', name: 'related', tree: relatedTree },
    { title: '无映射关系', name: 'unrelated', tree: unRelatedTree }
  ]
}

const getComponentsTree = async () => {
  leftTreeData.value = (await store.getElementTree('')) as never
}
const getWbsTree = async () => {
  const wbsTree = await store.getWbsTree()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  rightTreeData.value = listToTree(cloneDeep(wbsTree))
}

const handleExpandTree = () => {
  const { wbsCode } = wbsContext
  if (wbsCode) {
    checkedLeaf.value = wbsCode
    handleExpandCurrent()
  }
}

const splitTreeByWbsCodes = (tree: any, wbsCodes: any) => {
  debugger
  // 辅助函数：检查节点是否为叶子节点
  function isLeaf(node: any) {
    return 'elementId' in node // 修改后的判断逻辑：只要包含elementId属性即可
  }
  function hasValidLeaf(node: any) {
    if (isLeaf(node)) return true
    if (!node.children || node.children.length === 0) return false
    return node.children.some((child: any) => hasValidLeaf(child))
  }

  function clone(obj: any) {
    return JSON.parse(JSON.stringify(obj))
  }

  function splitNode(node: any) {
    if (!node.children || node.children.length === 0) {
      if (wbsCodes.includes(node.wbsCode)) {
        return {
          included: node,
          excluded: null
        }
      } else {
        return {
          included: null,
          excluded: node
        }
      }
    }

    const includedChildren = []
    const excludedChildren = []

    node.children.forEach((child) => {
      const splitResult = splitNode(child)
      if (splitResult.included && hasValidLeaf(splitResult.included)) {
        includedChildren.push(splitResult.included)
      }
      if (splitResult.excluded && hasValidLeaf(splitResult.excluded)) {
        excludedChildren.push(splitResult.excluded)
      }
    })

    let includedNode = null
    if (includedChildren.length > 0) {
      includedNode = clone(node)
      includedNode.children = includedChildren
    }

    let excludedNode = null
    if (excludedChildren.length > 0) {
      excludedNode = clone(node)
      excludedNode.children = excludedChildren
    }

    return {
      included: includedNode,
      excluded: excludedNode
    }
  }

  const result = splitNode(tree)
  return {
    includedTree: result.included,
    excludedTree: result.excluded
  }
}

const handleAiMatch = async () => {
  const typeNode = (modelTreeRef.value || dividerModelTreeRef.value)
    .getCheckedNodes()
    .filter((item: any) => item.level === 'elementId')
  const checkedElementIds = typeNode.map((item: any) => item.label)
  const matchWbsCodes = [
    ...new Set(
      store.aiMatchElementWbsList
        .filter((item: any) => checkedElementIds.includes(item.elementId))
        .reduce((acc: any, cur: any) => {
          acc = acc.concat(cur.wbsCode)
          return acc
        }, [])
    )
  ]
  const { includedTree = [], excludedTree = [] } = splitTreeByWbsCodes(
    head(unref(rightTreeData)),
    matchWbsCodes
  )
  dividerEntityTree.value = [
    { title: '映射关系匹配', name: 'related', tree: includedTree },
    { title: '无映射关系', name: 'unrelated', tree: excludedTree }
  ]
  debugger
}

const handleGetAIMatch = async () => {
  await store.getAIMatch()
}

const getList = async () => {
  await getComponentsTree()
  await getWbsTree()
  await handleGetAIMatch()
  handleExpandTree()
}

onMounted(() => {})

defineExpose({
  getList
})
</script>

<style scoped lang="scss">
.page-dialog-project-tree {
  .el-radio-group {
    display: block;
  }
}
</style>
