<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="数据列表预筛选"
    width="850px"
    align-center
    @close="closeDialog"
    @open="getList"
  >
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center">
        <div class="text-gray-800 font-bold text-lg">{{ treeItem.data.name }}</div>
        <div class="text-base ml-4">选择要加载的属性</div>
      </div>
      <ElButton type="primary" round @click="confirm">应用到列表</ElButton>
    </div>
    <ElTransfer
      v-model="SelectValue"
      v-loading="loading"
      style="text-align: left; display: inline-block"
      filterable
      target-order="push"
      :render-content="renderFunc"
      :titles="['所有属性：', '预选属性：']"
      :button-texts="['删除', '添加']"
      :right-default-checked="getRghtDefault"
      :format="{
        noChecked: '${total}',
        hasChecked: '${checked}/${total}'
      }"
      :data="data"
      width="800px"
      class="treeDialog"
      @change="handleChange"
      @right-check-change="rightCheck"
    >
      <template #left-footer></template>
      <template #right-footer>
        <ElButton class="transfer-footer" size="small" @click="upFuc">
          <ElIcon>
            <Top />
          </ElIcon>
          上移动
        </ElButton>
        <ElButton class="transfer-footer" size="small" @click="downFuc">
          <ElIcon>
            <Bottom />
          </ElIcon>
          下移动
        </ElButton>
      </template>
    </ElTransfer>
  </ElDialog>
</template>
<script setup lang="ts">
import type { VNode, VNodeProps } from 'vue'
import { TtreeItem } from '~~/lib/common/helpers/sceneExplorer'
import {
  getObjParameterListWithBff,
  getIFCObjParameterListWithBff
} from '~~/lib/auth/services/model'
import { isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { treeToList } from '~/lib/core/helpers/tree'

const route = useRoute()
const tourStage = useTourStageState()

const fetchService = new FetchService()
const store = useAppStore()

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
}>()
const projectId = computed(() => route.params.id as string)

interface Option {
  key: number
  label: string
}

const data = ref([])
const SelectValue = ref([]) as Ref<any[]>
const selectArr = ref([])

const tableData = useModelTableData().value
const loading = ref(false)
const getRghtDefault = ref([]) as Ref<any[]>

const props = withDefaults(
  defineProps<{
    visible: boolean
    treeItem: TtreeItem
    resourceID: string
    category: string
    //弹窗类型 模型树弹窗 wbs树弹窗
    type: string
  }>(),
  { visible: false, treeItem: undefined, type: undefined }
)

const { category, treeItem } = toRefs(props)

const getVisible = computed({
  get: () => props.visible,
  set: (newVal) => emit('update:visible', newVal)
})

const renderFunc = (
  h: (type: string, props: VNodeProps | null, children?: string) => VNode,
  option: Option
) => {
  return h('span', null, option.label)
}
const handleChange = (
  value: number | string,
  direction: 'left' | 'right',
  movedKeys: string[] | number[]
) => {}
const upFuc = () => {
  let selectIndex = 0
  const selectValue = SelectValue.value
  if (selectArr && selectArr.value.length > 1) {
    ElMessage({
      message: '只能选择移动一项',
      type: 'warning'
    })
    return
  }
  selectValue.forEach((item, index) => {
    if (item === selectArr.value[0]) {
      selectIndex = index
    }
  })
  if (selectIndex === 0) {
    ElMessage({
      message: '没有上移空间！',
      type: 'warning'
    })
  } else {
    const changeItem = JSON.parse(JSON.stringify(selectValue[selectIndex - 1]))
    selectValue.splice(selectIndex - 1, 1)
    selectValue.splice(selectIndex, 0, changeItem)
  }
}
const downFuc = () => {
  let selectIndex = 0
  const selectValue = SelectValue.value
  if (selectArr && selectArr.value.length > 1) {
    ElMessage({
      message: '只能选择移动一项',
      type: 'warning'
    })
    return
  }
  SelectValue.value.forEach((item, index) => {
    if (item === selectArr.value[0]) {
      selectIndex = index
    }
  })
  if (selectIndex === selectValue.length - 1) {
    ElMessage({
      message: '没有下移空间！',
      type: 'warning'
    })
  } else {
    const changeItem = JSON.parse(JSON.stringify(selectValue[selectIndex + 1]))
    selectValue.splice(selectIndex + 1, 1)
    selectValue.splice(selectIndex, 0, changeItem)
  }
}
const rightCheck = (selectList: any, changeArr: any) => {
  // selectList 当前被选中的元素的 key 数组、changeArr选中状态发生变化的元素的 key 数组
  selectArr.value = JSON.parse(JSON.stringify(selectList))
}

// 关闭回调
const closeDialog = () => {
  emit('update:visible', false)
  loading.value = false
}
// 点击启用
const confirm = () => {
  if (SelectValue.value.length === 0) {
    ElMessage({
      message: '请选择预选表头后提交!',
      type: 'warning'
    })
    return
  }
  loading.value = true
  const headerVOList = tableData.tableHeader
  const selectValue = SelectValue.value

  // 过滤后的表头
  const filterHeader: any = selectValue.map((item: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return headerVOList.find((head: any) => head.value === item || head.prop === item)
  })
  tourStage.value.isShowTable = true
  tourStage.value.isShowModelExcelTable = false
  nextTick(() => {
    tableData.filterHeader = filterHeader

    closeDialog()
  })
}

watch(category, (val) => {
  if (val) {
    getList()
  }
})

const handleModelPropertyList = async () => {
  loading.value = true
  SelectValue.value = []
  selectArr.value = []
  if (props.resourceID && props.category) {
    const isIFC = (props.treeItem.data.type || '').startsWith('IFC')
    const { headerVOList, parameterData } = isIFC
      ? await getIFCObjParameterListWithBff({
          commitId: props.resourceID,
          expressId: props.treeItem.data.elementId,
          streamId: projectId.value
        })
      : await getObjParameterListWithBff({
          resourceId: props.resourceID,
          category: props.category,
          streamId: projectId.value
        })
    // const { headerVOList, parameterData } = gpcData.data
    tableData.tableHeader = headerVOList
    tableData.tableList = parameterData

    data.value = headerVOList.map((item: any) => {
      return {
        key: item.value,
        label: item.name
      }
    })
    SelectValue.value = isIFC ? ['type', 'id'] : ['family', 'type']
  }
  loading.value = false
}

const handleGetWbsPropertyList = async () => {
  try {
    loading.value = true
    SelectValue.value = []
    selectArr.value = []
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const { attributes, columns } = await handleGetTableColumnByCode(
      toRaw(unref(treeItem))
    )

    if (attributes) {
      const { tableData: tableList } = await handleGetTableDataByHeaderProp(attributes)
      tableData.tableHeader = columns
      tableData.tableList = tableList
    }
    data.value = columns.map((item: any) => {
      return {
        key: item.prop,
        label: item.label
      }
    })
    SelectValue.value = ['elementId', 'category', 'type']
  } finally {
    loading.value = false
  }
}

const getAllWbsCode = (treeItem: any) => {
  const treeList = treeToList([treeItem])
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return treeList.filter((item: any) => !item.isLeaf).map((item: any) => item.key)
}

const getLink = async (wbsCode: string) => {
  const params = {
    tempId: store.templateId,
    wbsCode
  }
  const {
    data: { librarys = [], parameters = [] }
  } = (await fetchService.get('/sp/library/getlink.do', params)) as any
  return {
    librarys,
    parameters
  }
}

const getLinks = async (wbsCodes: any) => {
  const params = {
    tempId: store.templateId,
    wbsCodes
  }
  const { data } = (await fetchService.post('/sp/library/getlinks.do', params)) as any
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

const getHeadSetByAttrs = ({ librarys = [], parameters = [] }: any) => {
  //更加name + category 去重
  const headerSet = [...parameters, ...librarys].reduce((acc, cur) => {
    const contain = acc.some(
      (item: any) => item.name === cur.name && item.category === cur.category
    )
    if (!contain) {
      acc.push(cur)
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, [])
  const attributes = {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    librarys: librarys.map((item: any) => item.id),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    parameters: parameters.map((item: any) => item.id)
  }
  const columns = [
    ...tableData.disabledEditColumns,
    ...headerSet.map((item: any) => {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      return {
        prop: `${item.category}_${item.name}`,
        label: item.name,
        minWidth: '120'
      }
    })
  ]
  return {
    columns,
    attributes
  }
}

const handleGetTableColumnByCode = async (partData: any) => {
  const allWbsCode = getAllWbsCode(partData)

  const columnsRaw = await getLinks(allWbsCode)
  const { librarys, parameters } = columnsRaw.reduce((acc: any, cur: any) => {
    if (isEmpty(acc)) {
      cur.librarys = cur.librarys.filter(Boolean)
      cur.parameters = cur.parameters.filter(Boolean)
      acc = cur
    } else {
      acc?.librarys.push(...cur.librarys.filter(Boolean))
      acc?.parameters.push(...cur.parameters.filter(Boolean))
    }
    return acc
  }, {})
  const { columns, attributes } = getHeadSetByAttrs({ librarys, parameters })

  return {
    columns,
    attributes
  }
}

const getAllElementProp = (data: any) => {
  return new Promise((resolve, reject) => {
    fetchService.post('/bff/psql/elementsv2', data).then((res: any) => {
      // resolve(res);
      if (res.code === 200) {
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}

const handleGetTableDataByElements = async (elementIds: any, attributes: any) => {
  const data = {
    elementIds,
    streamId: projectId.value,
    branchId: store.modelId,
    attributes
  }
  return await getAllElementProp(data)
}

const handleGetTableDataByHeaderProp = async (attributes: any) => {
  const allLink: any = await fetchService.get('/sp/library/getAllElementWbs.do', {
    branchId: store.modelId,
    tempId: store.templateId
  })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const elementIds = allLink.data.map((item: any) => item.elementId)
  if (!isEmpty(attributes)) {
    const elementProp = await Promise.all(
      elementIds.map((elementIds: any) => {
        return handleGetTableDataByElements(elementIds, attributes)
      })
    )
    const tableData: any = elementProp.reduce((acc, cur) => {
      if (!acc.header) {
        acc.header = cur.header
      }
      if (!acc.tableData) {
        acc.tableData = cur.tableData
      } else {
        acc.tableData.push(...cur.tableData)
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    }, {})

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return tableData
  } else {
    return []
  }
}

const getList = async () => {
  if (props.type === 'wbs') {
    await handleGetWbsPropertyList()
  } else {
    await handleModelPropertyList()
  }
}

// onMounted(async () => {
//   getList()
// })
</script>

<style scoped>
@import '~~/assets/css/public.css';

.treeDialog {
  :deep() {
    .el-transfer-panel {
      width: 300px;
    }
  }
}
</style>
