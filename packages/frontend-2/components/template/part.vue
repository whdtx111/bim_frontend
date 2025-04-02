<template>
  <div class="w-full h-full part">
    <div class="part-top">
      <div class="w-full flex flex-row justify-between items-center p-3">
        <span class="card-title">{{ wbsContext.nameCn + '列表' }}</span>
        <div v-if="userStore.hasPermission(['dataTemplate:2'])">
          <span class="icon-text mr-3" @click="handlePart">
            <i class="iconfont icon-plus-circle align-middle icon"></i>
            <span class="text">新增</span>
          </span>
          <span
            class="icon-text"
            :class="{ 'icon-disable': !wbsContext.partIsLeaf }"
            @click="handleDeleteLeafWbs"
          >
            <i class="iconfont icon-shanchu align-middle icon"></i>
            <span class="text">删除</span>
          </span>
        </div>
      </div>
      <el-scrollbar style="height: calc(100% - 54px)" class="p-2">
        <el-tree
          :data="treeData"
          default-expand-all
          highlight-current
          @node-click="(...node: any) => handlePartClick(node)"
        >
          <template #default="scope">
            <div :class="['truncate']" :title="scope.data.wbsName">
              <span>{{ scope.data.wbsName }}</span>
            </div>
          </template>
        </el-tree>
      </el-scrollbar>
    </div>
    <div class="h-[420px] part-bottom">
      <div class="w-full p-3 flex flex-row justify-between items-center">
        <span class="card-title">{{ wbsContext.nameCn + '属性' }}</span>
        <div v-if="userStore.hasPermission(['dataTemplate:2'])">
          <span class="icon-text mr-3" @click="handlePropShow({})">
            <i class="iconfont icon-plus-circle align-middle icon"></i>
            <span class="text">新增</span>
          </span>
          <span
            class="icon-text"
            :class="{ 'icon-disable': !table.currentRow }"
            @click="handleDelete"
          >
            <i class="iconfont icon-shanchu align-middle icon"></i>
            <span class="text">删除</span>
          </span>
        </div>
      </div>
      <div class="table w-full">
        <el-table
          v-loading="table.loading"
          :data="table.data"
          empty-text="暂无新增属性"
          highlight-current-row
          show-overflow-tooltip
          @current-change="handleCurrentChange"
        >
          <el-table-column label="序号" width="55" type="index" />
          <el-table-column label="属性名" prop="name" width="80" />
          <el-table-column label="属性值" prop="value" width="68" />
          <el-table-column label="单位" prop="unit" width="55" />
          <el-table-column label="操作" width="60">
            <template #default="scope">
              <i
                class="iconfont icon-bianji1 cursor-pointer hover:text-primary"
                @click="handleEdit(scope)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <DialogAddPropDialog ref="addPropDialogRef" @success="handleSuccess" />
  </div>
</template>
<script setup lang="ts">
import { FetchService } from '~~/lib/server/fetch/service'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { findNodeAll } from '~~/lib/core/helpers/tree'
import { isEmpty } from 'lodash-es'
import { emit } from '~/lib/common/helpers/emitter'
import { useUserStore } from '~/store/user'

const emits = defineEmits(['part-show', 'flush-wbsTree'])

const { $eventBus } = useNuxtApp() as any
const userStore = useUserStore()
const store = useAppStore()
const route = useRoute()

const modelTable: any = useModelTableData().value
const wbsContext = useWbsContext().value

const fetchService = new FetchService()

const addPropDialogRef = ref()

const treeData = ref<any>([])
const table = ref<any>({
  data: [],
  loading: false,
  currentRow: null
})

const handlePart = () => {
  emits('part-show')
}

const handlePropShow = (row: any) => {
  addPropDialogRef.value.handleOpen(row ?? {})
}

const handlePopClose = () => {
  addPropDialogRef.value.handleClose()
}

const handlePartClick = async (...data: any) => {
  const [object, node] = data[0]
  console.log('part node:', object, node)
  wbsContext.wbsCode = object.wbsCode
  wbsContext.wbsName = object.wbsName || 'file'
  wbsContext.wbsIndex = data[1]
  wbsContext.partIsLeaf = node.isLeaf
  wbsContext.nodeId = object.id
  wbsContext.wbsId = object.wbsId
  wbsContext.wbsTreeCurrent = object
  if (node.isLeaf) {
    try {
      modelTable.loading = true
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const params = await getLink(object.wbsCode)
      if (isEmpty(params)) {
        modelTable.tableList = []
        modelTable.filterHeader = []
        return
      }
      const { attributes, columns } = await handleGetTableColumnByLink(params)
      if (attributes) {
        const link: any = await fetchService.get('/sp/library/getElementWbs.do', {
          branchId: modelId.value,
          tempId: store.templateId,
          wbsCode: object.wbsCode
        })
        const elementIds = link?.data?.elementId || []
        if (elementIds?.length) {
          const { header, tableData, editable, isTemp } =
            (await handleGetTableDataByElements(elementIds, attributes)) as any
          modelTable.filterHeader = columns
          modelTable.tableList = tableData
          modelTable.header = header
          modelTable.tableCellEditable = editable
          modelTable.tableCellIsTemp = isTemp
        }
      } else {
        modelTable.tableList = []
      }
    } finally {
      modelTable.loading = false
      await handleGetLibParametersList()
    }
  }
}

const handleCurrentChange = (currentRow: any) => {
  table.value = {
    ...unref(table),
    currentRow
  }
}

const handleEdit = (scope: any) => {
  handlePropShow(scope.row)
}

const treeWalk = (arr: any) => {
  if (!(arr && arr.length > 0)) {
    return null
  }
  const res = arr.map((item: any) => {
    const data = { ...item }
    if (data.elements) {
      data.children = data.elements
      data.children = treeWalk(data.children)
      data.elements = null
      return data
    }
    data.children = treeWalk(data.children)
    return data
  })

  return res
}

const handleDeleteLeafWbs = () => {
  ElMessageBox.confirm('确定要删除该条记录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default',
    customClass: 'message-box'
  }).then(async () => {
    const { id } = wbsContext.wbsTreeCurrent
    const params = {
      tempId: store.templateId,
      id,
      wbsId: store.wbsGroup,
      streamId: store.projectId,
      branchId: store.modelId
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/template/deleteTemplateWbsParametersCopyById.do',
      params
    )) as any
    if (success) {
      ElMessage.success('删除成功')
      emits('flush-wbsTree')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleDelete = () => {
  ElMessageBox.confirm('确定要删除该条记录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default',
    customClass: 'message-box'
  }).then(async () => {
    const { currentRow } = unref(table)
    const { wbsCode } = wbsContext.wbsTreeCurrent
    const params = {
      ...currentRow,
      tempId: store.templateId,
      wbsCode
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/revit/deleteLibparameters.do',
      params
    )) as any
    if (success) {
      ElMessage.success('删除成功')
      await handleGetLibParametersList()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const getAllWbsCode = (arr: any, res = []) => {
  if (Array.isArray(arr)) {
    for (const item of arr) {
      if (
        (!item.children || !item.children.length) &&
        (!item.elements || !item.elements.length)
      ) {
        res.push(item)
      }
      if (item.elements && item.elements.length) {
        getAllWbsCode(item.elements, res)
      }
      if (item.children && item.children.length) {
        getAllWbsCode(item.children, res)
      }
    }
  }
  return res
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

const projectId = computed(() => (route.params.id || '') as string)
const modelId = computed(() => (route.params.modelId || '') as string)

const getLinks = async (wbsCodes: any) => {
  const params = {
    tempId: store.templateId,
    wbsCodes
  }
  const { data } = (await fetchService.post('/sp/library/getlinks.do', params)) as any
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

const getLink = async (wbsCode: any) => {
  const params = {
    tempId: store.templateId,
    wbsCode
  }
  const { data } = (await fetchService.get('/sp/library/getlink.do', params)) as any
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

const getClickWbsNodeLeafWbsCodeAll = () => {
  const elementsNode = findNodeAll([wbsContext.wbsTreeCurrent], (node) => node.elements)
  return elementsNode.reduce((acc, cur) => {
    acc = acc.concat(cur.elements.map((element: any) => element.wbsCode))
    return acc
  }, [])
}

const getHeadSetByAttrs = ({ librarys = [], parameters = [] }: any) => {
  //更加name + category 去重
  const headerSet = [...parameters.filter(Boolean), ...librarys.filter(Boolean)].reduce(
    (acc, cur) => {
      const contain = acc.some(
        (item: any) => item.name === cur.name && item.category === cur.category
      )
      if (!contain) {
        acc.push(cur)
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    },
    []
  )
  const attributes = {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    librarys: librarys.map((item: any) => item.id),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    parameters: parameters.map((item: any) => item.id)
  }
  const columns = [
    ...modelTable.disabledEditColumns,
    ...headerSet.map((item: any) => {
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      return {
        prop: `${item.category}_${item.name}`,
        label: item.name,
        minWidth: '120',
        dataType: item.dataTypeEn || 'Text'
      }
    })
  ]
  return {
    columns,
    attributes
  }
}
const handleGetTableColumnByLink = async (params: any) => {
  const { columns, attributes } = getHeadSetByAttrs(params)
  return {
    columns,
    attributes
  }
}

const handleGetTableColumnByCode = async (partData: any) => {
  const allWbsLeaf = getAllWbsCode(partData)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const allWbsCode = allWbsLeaf.map((item: any) => item.wbsCode || '')

  const columnsRaw = await getLinks(allWbsCode)
  const { librarys, parameters } = columnsRaw.reduce((acc: any, cur: any) => {
    if (isEmpty(acc)) {
      acc = cur
    } else {
      acc?.librarys.push(...cur.librarys)
      acc?.parameters.push(...cur.parameters)
    }
    return acc
  }, {})
  const { columns, attributes } = getHeadSetByAttrs({ librarys, parameters })

  return {
    columns,
    attributes
  }
}

const handleGetTableDataByElements = async (elementIds: any, attributes: any) => {
  const data = {
    elementIds,
    streamId: projectId.value,
    branchId: modelId.value,
    tempId: store.templateId,
    attributes
  }
  return await getAllElementProp(data)
}

const handleGetElementsByWbsCodes = async (wbsCodes: any) => {
  const { code, data } = (await fetchService.post('/bff/psql/wbsElements', {
    streamId: projectId.value,
    branchId: modelId.value,
    tempId: store.templateId,
    wbsCodes
  })) as any
  if (code === 200) {
    const { tableData, header, editable, isTemp } = data
    const columns = [
      ...modelTable.disabledEditColumns,
      ...Object.values(header).map((item: any) => {
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
        return {
          prop: `${item.category}_${item.name}`,
          label: item.name,
          minWidth: '120',
          dataType: item.data_type_en || 'Text'
        }
      })
    ]
    return {
      tableData,
      header,
      editable,
      isTemp,
      columns
    }
  }
}

const handleGetTableDataByHeaderProp = async (attributes: any) => {
  const { data: allLink } = (await fetchService.get('/sp/library/getAllElementWbs.do', {
    branchId: modelId.value,
    tempId: store.templateId
  })) as any

  const currentLink = getClickWbsNodeLeafWbsCodeAll()
    .map((wbsCode: string) => {
      return allLink.find((linkItem: any) => linkItem.wbsCode === wbsCode)
    })
    .filter(Boolean)

  if (!isEmpty(attributes) && currentLink?.length) {
    const elementProp = await Promise.all(
      currentLink.map((current: any) => {
        return handleGetTableDataByElements(current.elementId, attributes)
      })
    )
    const tableData: any = elementProp.reduce((acc, cur) => {
      if (!acc.header) {
        acc.header = cur.header
      }
      if (!acc.isTemp) {
        acc.isTemp = cur.isTemp
      } else {
        acc.isTemp.push(...cur.isTemp)
      }
      if (!acc.editable) {
        acc.editable = cur.editable
      } else {
        acc.editable.push(...cur.editable)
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

const handleSuccess = () => {
  handlePopClose()
  handleGetLibParametersList()
}
const handleGetLibParametersList = async () => {
  try {
    table.value = {
      ...unref(table),
      loading: true
    }
    const { wbsCode } = wbsContext.wbsTreeCurrent
    const params = {
      wbsCode,
      tempId: store.templateId
    }
    const { success, data } = (await fetchService.get(
      '/sp/revit/filterLibParameters.do',
      params
    )) as any
    if (success) {
      table.value = {
        ...unref(table),
        data
      }
    }
  } finally {
    table.value = {
      ...unref(table),
      loading: false,
      currentRow: null
    }
  }
}

onMounted(() => {
  emit.on('partTree-change', async (partData: any) => {
    // TODO: 目前wbs是预置的，没有id暂时使用静态id代替
    const extractData = treeWalk(partData)
    treeData.value = extractData
    wbsContext.wbsTree = extractData

    await handleGetLibParametersList()

    try {
      modelTable.loading = true

      const allWbsLeaf = getAllWbsCode(partData)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      const allWbsCode = allWbsLeaf.map((item: any) => item.wbsCode || '')

      /*
        const { attributes, columns } = await handleGetTableColumnByCode(partData)
        const { tableData, header, editable, isTemp } =
        await handleGetTableDataByHeaderProp(attributes)
      */

      const { tableData, header, editable, isTemp, columns } =
        await handleGetElementsByWbsCodes(allWbsCode)
      modelTable.filterHeader = columns
      modelTable.tableList = tableData
      modelTable.header = header
      modelTable.tableCellEditable = editable
      modelTable.tableCellIsTemp = isTemp
    } finally {
      modelTable.loading = false
    }
  })
})
</script>
<style scoped lang="scss">
.card-title {
  font-family: PingFang SC;
  font-size: 16px;
  font-weight: 600;
  color: rgba(16, 24, 40, 1);
}

.icon-text {
  cursor: pointer;
  color: rgba(0, 0, 0, 1);
  font-weight: 400;

  &.icon-disable {
    pointer-events: none;
    color: var(--el-text-color-disabled);
  }

  &:hover {
    color: var(--el-color-primary);
  }

  .icon {
    font-size: 18px;
    padding-right: 2px;
  }

  .text {
    font-size: 14px;
  }
}

.part {
  border-left: 1px solid #d0d5dd;

  &-top {
    height: calc(100% - 420px);
  }

  &-bottom {
    border-top: 1px solid #d0d5dd;

    .table {
      height: calc(100% - 54px);
    }
  }
}
</style>
