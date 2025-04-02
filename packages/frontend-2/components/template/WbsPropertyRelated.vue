<template>
  <div class="property-related">
    <ElRow :gutter="16">
      <ElCol :span="7">
        <div class="wbs-tree-container">
          <div class="card-title">
            <span>WBS结构</span>
            <span class="wbs-select-num">
              {{ `已选择${data.wbsCodes?.length}个节点` }}
            </span>
          </div>
          <TemplateComponentWbsTree
            @current-change="handleCurrentChange"
            @check-change="handleCheckChange"
          />
        </div>
      </ElCol>
      <ElCol :span="17">
        <div class="property-container">
          <ElRow class="h-full">
            <ElCol :span="12" class="h-full border-r">
              <TemplateComponentPropertySelect
                ref="templateComponentPropertySelect"
                v-model:data="data"
                @tab-change="handleTabChange"
                @condition-change="handleConditionChange"
              />
            </ElCol>
            <ElCol :span="12" class="property-related-container">
              <div class="card-title p-4">已关联属性</div>
              <TemplateComponentPropertyRelated v-model:data="data" />
            </ElCol>
          </ElRow>
        </div>
      </ElCol>
    </ElRow>
  </div>
</template>

<script setup lang="ts">
import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useActiveUser } from '~/lib/auth/composables/activeUser'

const emits = defineEmits(['update:isSyncRevit', 'update:loading'])
const props = defineProps({
  isSyncRevit: Boolean,
  loading: Boolean
})
const modelTable: any = useModelTableData().value

const appStore = useAppStore()
const fetchService = new FetchService()

const { activeUser } = useActiveUser() as any

const templateComponentPropertySelect = ref()
const data: any = ref({
  propertySelect: [],
  propertyRelated: [],
  categoryList: [],
  loading: false,
  wbsCode: '',
  wbsCodes: [],
  branchId: '',
  tempId: '',
  active: ''
})

const handleSavePropertyRelated = async (wbsCodeList: array) => {
  emits('update:loading', true)
  const { tempId, propertyRelated } = unref(data)
  const wbsCodes =
    wbsCodeList || unref(data).wbsCodes.length
      ? unref(data).wbsCodes
      : [unref(data).wbsCode]
  const librarys: any = []
  const parameters: any = []
  const propertyRelatedFilter = propertyRelated.filter((item: any) => !item.extra)
  /* if (!propertyRelatedFilter.length) {
    ElMessage.warning('请至少选择一个属性')
    return false
  }*/
  propertyRelatedFilter.forEach((item: any) => {
    if (item.selectType === 'modelProperty') {
      parameters.push(item)
    }
    if (item.selectType === 'userProperty') {
      librarys.push(item)
    }
  })
  const params = {
    wbsCodes,
    tempId,
    librarys,
    parameters
  }
  const { success } = (await fetchService.post('/sp/library/links.do', params)) as any
  if (success) {
    ElMessage.success('属性保存成功,等待同步至revit')
    emits('update:loading', false)
    try {
      emits('update:isSyncRevit', true)
      await handleSyncRevit(wbsCodes)
    } catch (e) {
      emits('update:isSyncRevit', false)
    }
    return true
  } else {
    return false
  }
}

const handleRemoveUseless = (data: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data.reduce((acc: any, cur: any) => {
    const isExist = acc.some(
      (item: any) => item.name === cur.name && item.category === cur.category
    )
    if (!isExist) {
      acc.push(cur)
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, [])
}

const handleGetPropertyRelatedMulti = async ({ wbsCodes, tempId }: any) => {
  const params = {
    wbsCodes,
    tempId
  }
  const { success, data: result } = (await fetchService.post(
    '/sp/library/getLinkList.do',
    params
  )) as any
  if (success && result?.length) {
    const propertyRelated: any = []
    result.forEach((resultItem: any) => {
      const { librarys, parameters } = resultItem
      librarys.filter(Boolean).forEach((item: any) => {
        propertyRelated.push({
          ...item,
          selectType: 'userProperty',
          isRelated: true
        })
      })
      parameters.filter(Boolean).forEach((item: any) => {
        propertyRelated.push({
          ...item,
          selectType: 'modelProperty',
          isRelated: true
        })
      })
      data.value = {
        ...unref(data),
        propertyRelated
      }
    })
  } else {
    data.value = {
      ...unref(data),
      propertyRelated: []
    }
  }
}
const handleGetPropertyRelated = async ({ wbsCode, tempId }: any) => {
  const params = {
    wbsCode,
    tempId
  }
  const { success, data: result } = (await fetchService.get(
    '/sp/library/getlink.do',
    params
  )) as any
  if (success) {
    const propertyRelated: any = []
    const { librarys, parameters } = result
    librarys.filter(Boolean).forEach((item: any) => {
      propertyRelated.push({
        ...item,
        selectType: 'userProperty',
        isRelated: true
      })
    })
    parameters.filter(Boolean).forEach((item: any) => {
      propertyRelated.push({
        ...item,
        selectType: 'modelProperty',
        isRelated: true
      })
    })
    data.value = {
      ...unref(data),
      propertyRelated
    }
  } else {
    data.value = {
      ...unref(data),
      propertyRelated: []
    }
  }
}

const handleInitTable = (active: string, rest: any) => {
  const { propertyRelated } = unref(data)
  data.value = {
    ...unref(data),
    active,
    loading: false,
    ...rest,
    propertyRelated: [
      { name: 'elementId', extra: true },
      { name: '类别', extra: true },
      { name: '类型', extra: true },
      ...propertyRelated.filter((item: any) => !item.extra)
    ]
  }
}

const handleSetRelated = (active: string) => {
  const { propertySelect, propertyRelated } = unref(data)
  const filterActiveRelated = propertyRelated.filter(
    (item: any) => item.selectType === active
  )
  //用户属性 用id 确认唯一  模型属性 用pkey + category 确认
  const isRelated = (item: any) => {
    if (active === 'userProperty') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      const propertyRelatedIds = filterActiveRelated.map((item: any) => item.id)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return propertyRelatedIds.includes(item.id)
    }
    if (active === 'modelProperty') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return filterActiveRelated.some(
        (related: any) =>
          related.pkey === item.pkey && related.category === item.category
      )
    }
  }

  data.value = {
    ...unref(data),
    propertySelect: propertySelect.map((item: any) => {
      item.isRelated = isRelated(item)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return item
    })
  }
}

const handleTabChangeMulti = async (active: string, rest = null as any) => {
  const { name, category, parameters, tag } = rest || unref(data)
  const { wbsCodes, branchId, tempId } = unref(data)
  if (!wbsCodes.length) {
    return false
  }
  handleInitTable(active, rest)
  if (active === 'userProperty') {
    const params = {
      name: name || '',
      parameters: parameters || '',
      tag: tag || ''
    }
    await handleGetUserProperty(params)
  }
  if (active === 'modelProperty') {
    await handleGetModelPropertyMulti({ wbsCodes, branchId, tempId, name, category })
  }
  handleSetRelated(active)
}

const handleTabChange = async (active: string, rest = null as any) => {
  const { name, category, parameters, tag } = rest || unref(data)
  const { wbsCode, wbsCodes, branchId, tempId } = unref(data)
  if (wbsCodes?.length) {
    await handleTabChangeMulti(active, rest)
    return false
  }
  /*if (!wbsCode) {
    return false
  }*/
  handleInitTable(active, rest)
  if (active === 'userProperty') {
    const params = {
      name: name || '',
      parameters: parameters || '',
      tag: tag || ''
    }
    await handleGetUserProperty(params)
  }
  if (active === 'modelProperty') {
    await handleGetModelProperty({ wbsCode, branchId, tempId, name, category })
  }
  handleSetRelated(active)
}

const handleGetUserProperty = async (params: any) => {
  try {
    data.value = {
      ...unref(data),
      loading: true
    }
    const { success, data: result } = (await fetchService.get(
      '/sp/library/getAllLibraryFilter.do',
      params
    )) as any
    if (success) {
      data.value = {
        ...unref(data),
        propertySelect: result,
        userPropertyList: result
      }
    }
  } finally {
    data.value = {
      ...unref(data),
      loading: false
    }
  }
}
const handleGetModelPropertyMulti = async ({
  wbsCodes,
  branchId,
  tempId,
  name,
  category
}: any) => {
  try {
    data.value = {
      ...unref(data),
      loading: true,
      wbsCodes,
      branchId,
      tempId
    }
    const params = {
      branchId,
      wbsCodes,
      tempId,
      name: name || '',
      category: category || ''
    }
    const {
      success,
      msg,
      data: result
    } = (await fetchService.bodyPost(
      '/sp/library/getParameterListByWbs.do',
      params
    )) as any
    if (success) {
      const propertySelect = handleRemoveUseless(result)
      const categoryList = [
        ...new Set(propertySelect.map((item: any) => item.category))
      ]
        .filter(Boolean)
        .map((item: any) => {
          return {
            value: item,
            label: item
          }
        })
      data.value = {
        ...unref(data),
        propertySelect,
        categoryList,
        modelPropertyList: propertySelect
      }
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.warning(msg)
      data.value = {
        ...unref(data),
        propertySelect: []
      }
    }
  } finally {
    data.value = {
      ...unref(data),
      loading: false
    }
  }
}

const handleGetModelProperty = async ({
  wbsCode,
  branchId,
  tempId,
  name,
  category
}: any) => {
  try {
    data.value = {
      ...unref(data),
      loading: true,
      wbsCode,
      branchId,
      tempId
    }
    const params = {
      branchId,
      wbsCode,
      tempId,
      name: name || '',
      category: category || ''
    }
    const {
      success,
      msg,
      data: result
    } = (await fetchService.get('/sp/library/getParameterByWbs.do', params)) as any
    if (success) {
      const propertySelect = handleRemoveUseless(result)
      const categoryList = [
        ...new Set(propertySelect.map((item: any) => item.category))
      ]
        .filter(Boolean)
        .map((item: any) => {
          return {
            value: item,
            label: item
          }
        })
      data.value = {
        ...unref(data),
        propertySelect,
        categoryList,
        modelPropertyList: propertySelect
      }
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.warning(msg)
      data.value = {
        ...unref(data),
        propertySelect: []
      }
    }
  } finally {
    data.value = {
      ...unref(data),
      loading: false
    }
  }
}

const handleConditionChange = (params: any) => {
  const { active, ...rest } = params
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  handleTabChange(active, rest)
}

const handleCheckChange = async (params: any) => {
  data.value = {
    ...unref(data),
    ...params
  }
  const activeTab = 'modelProperty'
  templateComponentPropertySelect.value.handleSetTabActive(activeTab)
  await handleGetPropertyRelatedMulti(params)
  await handleTabChangeMulti(activeTab)
}
const handleCurrentChange = async (params: any, prevNode: any) => {
  //如果有勾选，不触发单个事件
  const { wbsCodes } = unref(data)
  if (wbsCodes?.length) {
    return false
  }
  data.value = {
    ...unref(data),
    ...params
  }
  const activeTab = 'modelProperty'
  templateComponentPropertySelect.value.handleSetTabActive(activeTab)
  //保存之前属性
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  // await handleSavePropertyRelated(prevNode?.wbsCode ? [prevNode?.wbsCod] || [])
  await handleGetPropertyRelated(params)
  await handleTabChange(activeTab)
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

//同步revit 逻辑
const handleGetTableDataByElements = async (elementIds: any, attributes: any) => {
  const data = {
    elementIds,
    streamId: appStore.projectId,
    branchId: appStore.modelId,
    attributes
  }
  return await getAllElementProp(data)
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
        minWidth: '120'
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

const getLink = async (wbsCode: any) => {
  const params = {
    tempId: appStore.templateId,
    wbsCode
  }
  const { data } = (await fetchService.get('/sp/library/getlink.do', params)) as any
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
}

const handleGetElementsByWbsCodes = async (wbsCodes: any) => {
  const { code, data } = (await fetchService.post('/bff/psql/wbsElements', {
    streamId: appStore.projectId,
    branchId: appStore.modelId,
    tempId: appStore.templateId,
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

const handleSyncRevit = async (wbsCodes: any) => {
  const { tableData, header, editable, isTemp, columns } =
    await handleGetElementsByWbsCodes(wbsCodes)
  await handleSyncRevitUpdate({ header, tableData, columns, editable })
  /* const params = await getLink(wbsCode)
   const { attributes, columns } = await handleGetTableColumnByLink(params)
   if (attributes) {
     const link: any = await fetchService.get('/sp/library/getElementWbs.do', {
       branchId: appStore.modelId,
       tempId: appStore.templateId,
       wbsCode
     })
     const elementIds = link?.data?.elementId || []
     if (elementIds?.length) {
       const { header, tableData, editable, isTemp } =
         (await handleGetTableDataByElements(elementIds, attributes)) as any
       await handleSyncRevitUpdate({ header, tableData, columns, editable })
     }*/
}

const handleSyncRevitUpdate = async ({ header, tableData, columns, editable }: any) => {
  const handleDetail = (index: number, tableDataItem: any) => {
    let detail: any = []
    columns.forEach((column: any) => {
      if (header[column.prop] && editable[index][column.prop]) {
        detail.push({
          ...header[column.prop],
          value: tableDataItem[column.prop]
        })
      }
    })
    return detail
  }
  const { data: commitId } = await appStore.getResourceId()
  const modifyUser = unref(activeUser).name
  const params = tableData.map((tableDataItem: any, index: number) => {
    const { elementId, type, category, objId } = tableDataItem
    return {
      branchId: appStore.modelId,
      streamId: appStore.projectId,
      tempId: appStore.templateId,
      commitId,
      elementId,
      type,
      category,
      modifyUser,
      isfinished: 0,
      detail: handleDetail(index, tableDataItem),
      objId
    }
  })
  const { success } = await fetchService.post(
    '/bff/psql/template/uploadRevitAll',
    params
  )
}

onMounted(() => {})
defineExpose({
  handleSavePropertyRelated
})
</script>

<style scoped lang="scss">
.property-related {
  width: 100%;

  .card-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    font-weight: 400;
    line-height: 26px;
    color: rgba(0, 0, 0, 1);

    .wbs-select-num {
      font-size: 12px;
      color: rgba(102, 112, 133, 1);
    }
  }

  .wbs-tree-container {
    height: 480px;
    background: rgba(242, 244, 247, 1);
    padding: 16px;
    display: flex;
    flex-direction: column;
  }

  .property-container {
    height: 480px;
    border: 1px solid rgba(233, 233, 235, 1);
  }

  .property-related-container {
  }
}
</style>
