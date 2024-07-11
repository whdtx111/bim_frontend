<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      class="page-dialog-project"
      @open="getList"
      @close="closeDialog"
    >
      <template #header>
        <div class="flex flex-row justify-between items-center">
          <p class="h5 font-semibold">工程分解结构关联</p>
          <ElIcon class="cursor-pointer" @click="closeDialog"><Close /></ElIcon>
        </div>
      </template>
      <div class="page-dialog-project-body flex justify-between align-center">
        <div class="page-dialog-project-left p-3">
          <div class="page-dialog-project-item flex flex-col">
            <div class="flex justify-between items-center">
              <h3 style="padding: 10px 0; color: #000">模型结构</h3>
              <span>已选{{ leftCheckedCount }}个构件</span>
            </div>
            <div class="flex items-center justify-between">
              <ElInput
                v-model="subitemName"
                style="width: 100%"
                placeholder="搜索名称"
                size="default"
              >
                <template #prefix>
                  <ElIcon class="el-input__icon"><Search /></ElIcon>
                </template>
              </ElInput>
              <!-- <span style="color: #000;" class="inline-block select-none cursor-pointer" @click="handleLeftRotate">
                                <div :class="{ 'page-dialog-project-rotate180': isLeftCollapse, 'page-dialog-project-rotate0': !isLeftCollapse, 'inline-block': true }">
                                    <i class="iconfont icon-zhedie" style="font-size: 16px;"></i>
                                </div>
                                <span class="align-text-bottom pl-1">{{ isLeftCollapse ? '全部折叠' : '全部展开' }}</span>
                            </span> -->
            </div>
            <ElScrollbar>
              <ElTree
                ref="leftTree"
                :data="leftTreeData"
                node-key="id"
                class="pl-3 py-3"
                style="background-color: transparent"
                show-checkbox
                :filter-node-method="filterLeftNode"
                :empty-text="'未搜索到匹配结果'"
                @check-change="handleLeftCheck"
              >
                <template #default="scope">
                  <div
                    class="flex flex-row justify-between items-center"
                    @click="handleNodeClick(scope)"
                  >
                    <div class="w-[140px] truncate" :title="scope.node.label">
                      {{ scope.node.label }}
                    </div>
                    <span
                      v-if="scope.data.isRelation && scope.node.isLeaf"
                      class="page-dialog-project-relation"
                    >
                      已关联
                    </span>
                  </div>
                </template>
              </ElTree>
            </ElScrollbar>
          </div>
        </div>
        <div
          class="page-dialog-project-center flex flex-col justify-center items-center px-8"
        >
          <div>
            <ElButton size="default" type="primary" @click="handleRelation">
              关联
            </ElButton>
          </div>
          <div class="mt-5">
            <ElButton size="default" type="danger">解除</ElButton>
          </div>
        </div>
        <div class="page-dialog-project-right p-3">
          <div class="page-dialog-project-item flex flex-col">
            <h3 style="padding: 10px 0; color: #000">工程实体分解结构</h3>
            <div class="flex items-center justify-between">
              <ElInput
                v-model="entityName"
                style="width: 100%"
                placeholder="搜索名称"
                size="default"
              >
                <template #prefix>
                  <ElIcon class="el-input__icon"><Search /></ElIcon>
                </template>
              </ElInput>
              <!-- <span style="color: #000;" class="inline-block select-none cursor-pointer" @click="handleRightRotate">
                                <div :class="{ 'page-dialog-project-rotate180': isRightCollapse, 'page-dialog-project-rotate0': !isRightCollapse, 'inline-block': true }">
                                    <i class="iconfont icon-zhedie" style="font-size: 16px;"></i>
                                </div>
                                <span class="align-text-bottom pl-1">{{ isRightCollapse ? '全部折叠' : '全部展开' }}</span>
                            </span> -->
            </div>
            <ElScrollbar>
              <div class="page-dialog-project-tree py-3">
                <ElRadioGroup v-model="checkedLeaf">
                  <ElTree
                    ref="rightTree"
                    :data="rightTreeData"
                    node-key="id"
                    style="background-color: transparent"
                    :filter-node-method="filterRightNode"
                    :default-expanded-keys="[0]"
                    :empty-text="'未搜索到匹配结果'"
                  >
                    <template #default="scope">
                      <template v-if="scope.node.isLeaf">
                        <ElRadio
                          :label="scope.data.wbsName"
                          :value="scope.data.wbsCode"
                        />
                        <div v-if="scope.data.elementId?.length">
                          <ElTooltip placement="right" effect="light" trigger="click">
                            <template #content>
                              <ElScrollbar class="max-h-[500px]">
                                <div
                                  v-for="(item, index) in scope.data.elementId"
                                  :key="item.id"
                                  class="bg-slate-200 px-3 py-1 my-1 rounded flex items-center"
                                >
                                  <span>{{ item }}</span>
                                  <i
                                    class="iconfont icon-guanbi pl-1 cursor-pointer hover:text-primary"
                                    @click="handleRemoveBinding(scope.data, index)"
                                  ></i>
                                </div>
                              </ElScrollbar>
                            </template>
                            <span
                              class="inline-block rounded-full bg-slate-200 w-5 h-5 text-center hover:bg-blue-500 hover:text-white cursor-pointer"
                            >
                              {{ scope.data.elementId?.length }}
                            </span>
                          </ElTooltip>
                        </div>
                      </template>
                      <template v-else>
                        <div class="w-[140px] truncate">
                          {{ scope.data.wbsName }}
                        </div>
                      </template>
                    </template>
                  </ElTree>
                </ElRadioGroup>
              </div>
            </ElScrollbar>
          </div>
        </div>
      </div>
    </ElDialog>
  </ClientOnly>
</template>

<script setup lang="ts">
import '~/assets/css/dialog/project.scss'
import { subData, treeBasicData } from './project'
import { getAllIds } from '~~/lib/viewer/helpers/comments'
import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'
import { componentTree } from '~~/lib/auth/services/template'
import { FetchService } from '~~/lib/server/fetch/service'
import { resolveDirective } from 'vue-demi'
import { StringLiteralLike } from 'typescript'
import { useAppStore } from '~~/lib/core/helpers/pinia'

const props = withDefaults(
  defineProps<{
    projectVisible: boolean
  }>(),
  { projectVisible: false }
)

const emit = defineEmits<{
  (e: 'update:projectVisible', val: boolean): void
}>()

interface SubItem {
  value: string
  isRelated: boolean
  relation: string
}

interface Tree {
  label: string
  checked: boolean
  children?: Tree[]
}

const modelTable = useModelTableData().value;
const wbsContext = useWbsContext().value
const store = useAppStore()
const { $eventBus } = useNuxtApp()
const fetchService = new FetchService()
const route = useRoute()

const allIds: string[] = []

const loading = ref<boolean>(false)
const subitemName = ref<string>('')
const entityName = ref<string>('')
const activeNumber = ref<number>(-1)
const activeTxt = ref<string>('')
const isLeftCollapse = ref<boolean>(false)
const isRightCollapse = ref<boolean>(false)
const leftCheckedCount = ref<number>(0)
const checkedLeaf = ref<string>('')

const subItem = ref<SubItem[]>(subData)
const leftTreeData = ref<Tree[]>([])
const rightTreeData = ref<Tree[]>([])
const allElementNode = ref<any>()

const tableCol = ref<any>([])

const leftTree = ref()
const rightTree = ref()

const parseTree = (arr: any) => {
  const res: any = []
  if (Array.isArray(arr)) {
    for (const item of arr) {
      const data = { ...item }
      data.isRelation = false
      data.children = parseTree(data.chilren)
      res.push(data)
    }
  }
  return res
}

const handleLeftCheck = (...data: any) => {
  console.log('checked data:', data)
  const node = data[0]
  const typeNode = leftTree.value
    .getCheckedNodes()
    .filter((item: any) => item.level === 'elementId')
  leftCheckedCount.value = typeNode?.length || 0
}

const handleRightCheck = (...data: any) => {
  const typeNode = rightTree.value
    .getCheckedNodes()
    .filter((item: any) => !item.children || !item.children.length)
  console.log('right typeNode:', typeNode)
}

const handleNodeClick = (scope: any) => {
  console.log('scope:', scope)
}

const handleLeftRotate = () => {
  isLeftCollapse.value = !isLeftCollapse.value
}

const handleRightRotate = () => {
  isRightCollapse.value = !isRightCollapse.value
}

const getLibrary = (code: string = '') => {
    const tempId = store.templateId;
    return new Promise((resolve, reject) => {
        fetchService
            .get('/sp/library/getLibrarysByWbs.do', { wbsCode: code, tempId })
            .then((res: any) => {
                if(res.code === 200){
                    resolve(res.data);
                }else{
                    resolve(res.msg);
                }
            })
    }).catch((err) => {
        console.error('err:', err);
    })
}

const getAllElementProp = (data: any) => {
    return new Promise((resolve, reject) => {
        fetchService
            .post('/bff/psql/elements', data)
            .then((res: any) => {
                // resolve(res);
                if(res.code === 200){
                    resolve(res.data);
                }else{
                    ElMessage({
                        type: 'warning',
                        message: res.msg
                    });
                    reject(res.msg);
                }
            })
    })
}

// 将模型属性和实体关联
const handleRelation = async () => {
  const leftCheckedNode = leftTree.value
    .getCheckedNodes()
    .filter((item: any) => item.level === 'elementId')
  if (!leftCheckedNode.length || !checkedLeaf.value) {
    ElMessage({
      type: 'warning',
      message: '请选择模型结构及WBS结构'
    })
    return
  }

  const elementId = leftCheckedNode.map((item: any) => item.label)
  const data = {
    branchId: modelId.value,
    elementId,
    wbsCode: checkedLeaf.value,
    tempId: store.templateId || ''
  }

  console.log('request data:', data);

  console.log(
    'leftTreeData:',
    leftTreeData.value,
    'rightTreeData:',
    rightTreeData.value
  )

  const linkWbs = await fetchService.bodyPost('/sp/library/linkElementWbs.do', data);
  leftCheckedNode.map((item: any) => {
    item.isRelation = true
  })

  const column: any = await getLibrary(checkedLeaf.value);
  const colName: any = column.map((item: any) => item.name);

  modelTable.filterHeader = column.map((item: any) => {
      return { prop: item.name, label: item.name, value: item.name, name: item.name, type: 'input', editable: false };
  })
  
  if(modelTable.filterHeader.length){
    modelTable.filterHeader = [ { prop: 'elementId', label: 'elementId', value: 'elementId', name: 'elementId', type: 'input', editable: false }, { prop: 'category', label: '类别', value: 'category', name: 'category', type: 'input', editable: false }, { prop: 'type', label: '类型', value: 'type', name: 'type', type: 'input', editable: false }, ...modelTable.filterHeader ]
    const data = { elementIds: elementId, streamId: projectId.value, attributes: [ ...colName ] };
    const tableList = await getAllElementProp(data);
    modelTable.tableList = tableList;
  }else{
      modelTable.tableList = [];
  }

  closeDialog();
  // ($eventBus as any).emit('changeRow', data);
}

const handleNode = (scope: any) => {
  console.log('scope:', scope)
}

const handleRemoveBinding = (item: any, index: any) => {
  const elementId = [...item.elementId]
  elementId.splice(index, 1)

  const data = {
    wbsCode: item.wbsCode,
    branchId: modelId.value,
    tempId: store.templateId,
    elementId
  }

  fetchService.bodyPost('/sp/library/linkElementWbs.do', data).then((res: any) => {
    if (res.code === 200) {
      item.elementId.splice(index, 1)
    }
  })
}

// 关闭回调
const closeDialog = () => {
  emit('update:projectVisible', false)
  loading.value = false
}

const filterLeftNode = (val: string, data: any) => {
  if (!val) return true
  return data.label.includes(val)
}

const filterRightNode = (val: string, data: any) => {
  if (!val) return true
  return data.wbsName.includes(val)
}

const extractData = (data: any) => {
  const res: any = []
  let wbsLvOne = [],
    wbsLvTwo = [],
    wbsLvThree = [],
    wbsLvFour = []
  wbsLvOne = data.filter((item: any) => item.wbsLv === 1)
  wbsLvTwo = data.filter((item: any) => item.wbsLv === 2)
  wbsLvThree = data.filter((item: any) => item.wbsLv === 3)
  wbsLvFour = data.filter((item: any) => item.wbsLv === 4)

  for (let i = 0; i < wbsLvFour.length; ++i) {
    const four = wbsLvFour[i]
    for (let j = 0; j < wbsLvThree.length; ++j) {
      const three = wbsLvThree[j]
      if (four.wbsCode.includes(three.wbsCode)) {
        if (three.children) {
          wbsLvThree[j].children.push(four)
        } else {
          wbsLvThree[j].children = [four]
        }
        break
      }
    }
  }

  for (let i = 0; i < wbsLvThree.length; ++i) {
    const three = wbsLvThree[i]
    for (let j = 0; j < wbsLvTwo.length; ++j) {
      const two = wbsLvTwo[j]
      if (three.wbsCode.includes(two.wbsCode)) {
        if (two.children) {
          wbsLvTwo[j].children.push(three)
        } else {
          wbsLvTwo[j].children = [three]
        }
        break
      }
    }
  }

  for (let i = 0; i < wbsLvTwo.length; ++i) {
    const two = wbsLvTwo[i]
    for (let j = 0; j < wbsLvOne.length; ++j) {
      const one = wbsLvOne[j]
      if (two.wbsCode.includes(one.wbsCode)) {
        if (one.children) {
          wbsLvOne[j].children.push(two)
        } else {
          wbsLvOne[j].children = [two]
        }
        break
      }
    }
  }

  res.push({ wbsName: '长沙涌北闸', id: 0, children: wbsLvOne })
  return res
}

let elemntList: { [key: string]: TreeNode } = {}
const elemntIdList: { [key: string]: string } = {}

const projectId = computed(() => (route.params.id || '') as string)
const modelId = computed(() => (route.params.modelId || '') as string)

async function getTreeList(resourceId: StringLiteralLike, elementId: any = []) {
  //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
  const params = {
    resourceId,
    streamId: projectId.value
  }
  console.log('params:', params)
  elemntList = {}
  const body = await componentTree(params)
  const data: TreeNode[] = body.data

  const items: TreeNode[] = []
  const nodeList: { [key: string]: TreeNode } = {}

  for (const one of data) {
    nodeList[one.id] = one
    one.resourceId = resourceId
    one.isRelation = elementId.includes(one.label)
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

watch(subitemName, (newVal) => {
  leftTree.value.filter(newVal)
})

watch(entityName, (newVal) => {
  rightTree.value.filter(newVal)
})

watch(isLeftCollapse, (newVal) => {
  const nodes = leftTree.value.store._getAllNodes()
  nodes.map((item: any) => {
    item.expanded = newVal
  })
})

watch(isRightCollapse, (newVal) => {
  const nodes = rightTree.value.store._getAllNodes()
  nodes.map((item: any) => {
    item.expanded = newVal
  })
})

watch(checkedLeaf, (newVal) => {})

const getVisible = computed(() => props.projectVisible)

const getList = async () => {
  console.log('open project dialog...')
  const allWbs: any = await fetchService.get('/sp/library/getAllWbs.do')

  let allWbsElement: any = await fetchService.get('/sp/library/getAllElementWbs.do', {
    branchId: modelId.value,
    tempId: store.templateId
  })
  allWbsElement = allWbsElement.data

  const commitId: any = await fetchService.get('/sp/library/searchResouceId.do', {
    branchId: modelId.value
  })

  let allElementId: string[] = []
  let allWbsId: string[] = []
  allWbsElement.forEach((item: any) => {
    allElementId.push(...item.elementId)
  })
  allElementId = [...new Set(allElementId)]
  allWbsId = allWbsElement.map((item: any) => item.id)

  const allElement = await getTreeList(commitId.data, allElementId)

  leftTreeData.value = allElement as any

  allWbsElement = allWbs.data.map((item: any) => {
    const data = { ...item }
    for (const wbs of allWbsElement) {
      if (item.wbsCode === wbs.wbsCode) {
        data.elementId = wbs.elementId
      }
    }
    return data
  })

  const wbsTree = extractData(allWbsElement)
  rightTreeData.value = wbsTree
}

onMounted(() => {
  // rightTreeData.value = treeBasicData;
  // rightTreeData.value = [
  //     {
  //         id: 0,
  //         label: '长沙涌水闸项目',
  //         children: wbsContext.menu
  //     }
  // ] as any;
})

defineExpose({
  closeDialog
})
</script>
