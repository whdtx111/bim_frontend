<template>
  <ElAutoResizer>
    <template #default="{ width, height }">
      <ClientOnly>
        <VxeTable
          ref="xTableRef"
          v-loading="modelTable.loading"
          class="!w-full !h-full vxe-scrollbar"
          highlight-current-row
          show-overflow
          show-header-overflow
          auto-resize
          border
          stripe
          :data="data"
          :height="height || '100%'"
          :width="width"
          :cell-class-name="handleCellClassName"
          :header-cell-config="table.headerCellConfig"
          :tooltip-config="table.tooltipConfig"
          :cell-config="table.cellConfig"
          :column-config="table.columnConfig"
          :virtual-y-config="table.virtualYConfig"
          :virtual-x-config="table.virtualXConfig"
          :keyboard-config="table.keyboardConfig"
          :scrollbar-config="table.scrollbarConfig"
          @cell-click="handleCellClick"
        >
          <VxeColumn
            v-for="item in columns"
            :key="item.prop"
            :title="item.label"
            :field="item.prop"
            :fixed="item.fixed || ''"
            :min-width="item.minWidth || false"
          >
            <template #header>
              <span class="editable-row">{{ item.label }}</span>
              <ElPopover
                v-if="showColumnFilter"
                v-model:visible="visible[item.prop]"
                placement="top"
                :width="400"
                trigger="click"
              >
                <template #reference>
                  <ElIcon class="cursor-pointer hover:text-primary px-1 !text-2xl">
                    <Filter />
                  </ElIcon>
                </template>
                <ElForm ref="formRef" :model="form[item.prop]" label-width="80px">
                  <ElFormItem label="排序：">
                    <ElRadioGroup v-model="form[item.prop].sortType">
                      <ElRadio value="1">升序</ElRadio>
                      <ElRadio value="2">降序</ElRadio>
                    </ElRadioGroup>
                  </ElFormItem>
                  <ElFormItem label="筛选器：">
                    <ElRow class="w-full">
                      <ElCol :span="10">
                        <ElSelect
                          v-model="form[item.prop].inputType"
                          placeholder="请选择"
                          :teleported="false"
                          @change="setSelector(item.prop)"
                        >
                          <ElOption label="包含" value="1" />
                          <ElOption label="不包含" value="2" />
                          <ElOption label="等于" value="3" />
                          <ElOption label="不等于" value="4" />
                        </ElSelect>
                      </ElCol>
                      <ElCol :span="14" class="pl-3">
                        <ElInput
                          v-model="form[item.prop].keyword"
                          @input="setSelector(item.prop)"
                        />
                      </ElCol>
                    </ElRow>
                  </ElFormItem>
                  <ElFormItem>
                    <ElScrollbar class="w-full">
                      <div
                        class="flex flex-col border rounded border-inherit w-full p-2 h-auto transition"
                      >
                        <template v-if="groupList[item.prop]?.length">
                          <ElCheckbox
                            v-model="checkAll[item.prop]"
                            :indeterminate="isIndeterminate[item.prop]"
                            label="全选"
                            @change="(val: any) => handleCheckAllChange(val, item.prop)"
                          >
                            全选
                          </ElCheckbox>
                          <ElCheckboxGroup
                            v-model="form[item.prop].typeList"
                            class="flex flex-col"
                            @change="(val: any) => changeChecked(val, item.prop)"
                          >
                            <ElCheckbox
                              v-for="(i, index) in groupList[item.prop]"
                              :key="index"
                              :value="i"
                            >
                              {{ i }}
                            </ElCheckbox>
                            <!-- <el-checkbox label="空白">空白</el-checkbox> -->
                          </ElCheckboxGroup>
                        </template>
                        <template v-else>
                          <ElEmpty
                            description="暂无匹配"
                            :image-size="60"
                            class="!p-0"
                          ></ElEmpty>
                        </template>
                      </div>
                    </ElScrollbar>
                  </ElFormItem>
                  <ElFormItem>
                    <ElButton type="primary" @click="onSubmit(formRef, item.prop)">
                      确定
                    </ElButton>
                    <ElButton @click="reset(item)">重置</ElButton>
                    <ElButton @click="visible[item.prop] = false">取消</ElButton>
                  </ElFormItem>
                </ElForm>
              </ElPopover>
            </template>
            <template #default="scope">
              <div v-if="handleIsCanEdit(scope, item)">
                <ElInput
                  v-if="handleIsInputNumber(scope, item)"
                  :ref="setInputRef"
                  v-model="scope.row[item.prop]"
                  type="number"
                  :placeholder="`请输入${item.label}`"
                  @blur="handleEditHide(scope)"
                ></ElInput>
                <ElInput
                  v-else
                  :ref="setInputRef"
                  v-model="scope.row[item.prop]"
                  :placeholder="`请输入${item.label}`"
                  clearable
                  @blur="handleEditHide(scope)"
                />
              </div>

              <div
                v-else
                :class="{ 'edit-trigger': handleEditTrigger(scope, item) }"
                @click="handleInput(scope)"
              >
                <span v-if="scope.row[item.prop]" class="pl-2">
                  <!--增加标准构件标识-->
                  <span v-if="item.prop === 'elementId' && scope.row.smartLinkFamilyId">
                    <i class="iconfont icon-moxingchakan pr-1"></i>
                  </span>
                  <span>{{ scope.row[item.prop] }}</span>
                </span>
                <!--          <span v-else class="placeholder">请输入</span>-->
              </div>
            </template>
          </VxeColumn>
          <template #empty>
            <slot name="empty"></slot>
          </template>
        </VxeTable>
      </ClientOnly>
    </template>
  </ElAutoResizer>
</template>

<script lang="ts" setup>
import type { FormInstance, TableInstance } from 'element-plus'
import { onSort } from '~~/lib/common/helpers/utils'
import { cloneDeep, isEmpty } from 'lodash-es'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { FetchService } from '~/lib/server/fetch/service'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { emit } from '~/lib/common/helpers/emitter'

interface Position {
  row: number
  column: number
}

const { activeUser } = useActiveUser()
const appStore = useAppStore()
const fetchService = new FetchService()

const emits = defineEmits([
  'update:activeRow',
  'update:activeColumn',
  'update:data',
  'row-click'
])

const props: any = defineProps({
  data: {
    type: Object
  },
  columns: {
    type: Array
  },
  activeRow: {
    type: Number
  },
  activeColumn: {
    type: Number
  },
  showColumnFilter: {
    type: Boolean
  },
  showButtonClass: {
    type: Boolean,
    default: false
  }
})

const xTableRef = ref()
const table = ref({
  cellConfig: {
    height: '40px',
    padding: true
  },
  headerCellConfig: {
    height: '38px',
    padding: false
  },
  tooltipConfig: {},
  columnConfig: {
    resizable: true,
    useKey: true,
    isCurrent: false,
    minWidth: '120'
  },
  virtualYConfig: { enabled: true, gt: 0 },
  virtualXConfig: { enabled: true },
  editConfig: {
    trigger: 'click',
    mode: 'cell'
    /*beforeEditMethod ({ columnIndex }) {
      if (columnIndex === 1) {
        return false
      }
      return true
    }*/
  },
  keyboardConfig: {
    arrowCursorLock: true, // 方向键光标锁，开启后处于非聚焦式编辑状态，将支持在编辑状态中通过方向键切换单元格。（切换为聚焦编辑状态，可以按 F2 键或者鼠标左键点击输入框，就可以用方向键左右移动输入框的光标）
    isClip: true, // 是否开启复制粘贴
    isArrow: true, // 是否开启方向键功能
    isShift: true, // 是否开启同时按住方向键以活动区域为起始，向指定方向扩展单元格区域
    isTab: false, // 是否开启 Tab 键功能
    isEnter: true, // 是否开启回车键功能
    isEdit: true, // 是否开启任意键进入编辑（功能键除外）
    isBack: true, // 是否开启回退键功能
    isDel: true, // 是否开启删除键功能
    isEsc: true, // 是否开启Esc键关闭编辑功能
    isFNR: true, // 是否开启查找与替换
    isMerge: true // 是否开启单元格合并功能
  },
  scrollbarConfig: {}
})

const modelTable = useModelTableData().value
const modelTableClone = ref([])

let beforeCellValue = ''

const formItem = {
  sortType: '',
  keyword: '',
  inputType: '1',
  typeList: []
}

// 控制筛选框是否显示
const visible = ref<{
  [prop: string]: boolean
}>({})

const formRef = ref<FormInstance>()
const form = ref<any>({})

const checkAll = ref<{
  [prop: string]: boolean
}>({})

const isIndeterminate = ref<{
  [prop: string]: boolean
}>({})

const groupList = ref<any>({})

// 记录需要修改的表格单元格的行数及列数,并将初始值设置为边界外的值
const editPosition = ref<Position>({
  row: -1,
  column: -1
})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => props.columns,
  () => {
    handleInitColumnFilter()
    nextTick(() => {
      forceRefreshWidth()
    })
  },
  { deep: true }
)

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  () => props.showColumnFilter,
  () => {
    nextTick(() => {
      forceRefreshWidth()
    })
  }
)

const forceRefreshWidth = () => {
  xTableRef.value?.refreshColumn()
  xTableRef.value?.recalculate(true)
}

const handleInput = (scope: {
  rowIndex: number
  columnIndex: number
  row: any
  column: any
}) => {
  const { rowIndex, columnIndex, row, column } = scope
  emits('update:activeRow', rowIndex)
  emits('update:activeColumn', columnIndex)
  beforeCellValue = row[column.property]
  editPosition.value = {
    row: rowIndex,
    column: columnIndex
  }
}

const setInputRef = (el: any) => {
  if (el) {
    el.focus?.()
  }
}

const handleCellClassName = (data: {
  row: any
  column: any
  rowIndex: number
  columnIndex: number
}) => {
  const { tableCellIsTemp } = modelTable
  const { rowIndex, column } = data
  return tableCellIsTemp[rowIndex]?.[column.property] ? 'cell-temp' : ''
}

const handleEditTrigger = (scope: any, item: any) => {
  const { rowIndex } = scope
  const { disabledEditColumnProps, tableCellEditable } = modelTable
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (disabledEditColumnProps.includes(item.prop)) {
    return false
  }
  if (rowIndex > -1) {
    const isEdit = tableCellEditable[rowIndex]?.[item.prop] || false
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return !disabledEditColumnProps.includes(item.prop) && isEdit
  }
}

const handleIsCanEdit = (scope: any, item: any) => {
  const { rowIndex, columnIndex } = scope
  const { disabledEditColumnProps, tableCellEditable } = modelTable
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (disabledEditColumnProps.includes(item.prop)) {
    return false
  }
  if (rowIndex > -1) {
    const isClickCell =
      rowIndex === editPosition.value.row && columnIndex === editPosition.value.column
    const isEdit = tableCellEditable[rowIndex]?.[item.prop] || false
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return,@typescript-eslint/no-unsafe-argument
    return isEdit && isClickCell
  }
}

const handleIsInputNumber = (scope: any, item: any) => {
  const { columns } = props
  return (
    columns.find((columnsItem: any) => columnsItem.prop === item.prop)?.dataType ===
    'Number'
  )
}

const handleEditHide = (scope: any) => {
  const { row, column, rowIndex } = scope
  if (beforeCellValue !== row[column.property]) {
    handleSaveCell(row, rowIndex)
  }
  editPosition.value = {
    row: -1,
    column: -1
  }
}

const handleSaveCell = async (row: any, rowIndex: number) => {
  const { elementId, type, category, objId } = row
  const detail: any = []
  const { filterHeader, header, tableCellEditable } = modelTable
  filterHeader.forEach((column: any) => {
    if (header[column.prop] && tableCellEditable[rowIndex][column.prop]) {
      detail.push({
        ...header[column.prop],
        value: row[column.prop]
      })
    }
  })
  const { data: commitId } = await appStore.getResourceId()
  const modifyUser = unref(activeUser).name
  const params = [
    {
      branchId: appStore.modelId,
      streamId: appStore.projectId,
      tempId: appStore.templateId,
      commitId,
      elementId,
      type,
      category,
      modifyUser,
      isfinished: 0,
      detail,
      objId
    }
  ]
  const { success } = await fetchService.post(
    '/bff/psql/template/uploadRevitAll',
    params
  )
}

// 筛选器全选回调
const handleCheckAllChange = (val: any, key: string) => {
  // console.log(val, '全选value')
  form.value[key].typeList = val ? groupList.value[key] : []
  isIndeterminate.value[key] = false
}

// 手动勾选回调
const changeChecked = (value: any, key: string) => {
  // console.log(value, '勾选value')
  const checkedCount = value.length
  checkAll.value[key] = checkedCount === groupList.value[key].length
  isIndeterminate.value[key] =
    checkedCount > 0 && checkedCount < groupList.value[key].length
}

// 校验字符串是否存在且是否为空
const isNonEmptyString = (str: string | []) => {
  return str && typeof str === 'string' ? str.trim()?.length > 0 : str[0]?.length > 0
}

// 选择类型 和输入框值改变时回调
const setSelector = (dataKey: string) => {
  const { keyword, inputType } = form.value[dataKey]
  const isKeyword = isNonEmptyString(keyword)
  if (!inputType || !isKeyword) {
    groupList.value[dataKey] = []
    return
  }

  let existsList = cloneDeep(unref(modelTableClone))
  // 1. 包含  2. 不包含 3.等于 4. 不等于
  if (isKeyword) {
    const keywordString = typeof keyword === 'string' ? keyword.trim() : ''
    switch (inputType) {
      case '1':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return typeof str === 'string' ? str.includes(keywordString) : false
        })
        break
      case '2':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return typeof str === 'string' ? str.includes(keywordString) : true
        })
        break
      case '3':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return typeof str === 'string' ? str === keywordString : false
        })
        break
      case '4':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return typeof str === 'string' ? str === keywordString : true
        })
        break
    }
    let arr = existsList.map((item: any) => {
      return item[dataKey]
    })
    arr = arr.length > 0 ? [...arr, '空白'] : []
    arr = arr.filter((item: any) => item)
    groupList.value[dataKey] = Array.from(new Set(arr))
  }
}

// 过滤弹窗提交
const onSubmit = async (formEl: FormInstance | undefined, dataKey: string) => {
  if (!formEl) return
  // 点击提交时 过滤
  console.log('dataKey:', dataKey, 'formData:', form.value)
  const formData = form.value
  const { sortType, keyword, inputType, typeList } = formData[dataKey]
  const isKeyword = isNonEmptyString(keyword)
  if (!sortType && !isKeyword) {
    ElMessage({
      message: '请至少选择一种条件筛选',
      type: 'warning'
    })
    return
  }

  if (isKeyword && typeList.length === 0) {
    ElMessage({
      message: '请勾选选择器结果',
      type: 'warning'
    })
    return
  }

  let existsList = cloneDeep(unref(modelTableClone))
  // 选择器筛选
  for (const formDataKey in formData) {
    const i = formData[formDataKey]
    // 历史选择器条件筛选
    if (isNonEmptyString(i.keyword) && i.inputType && i.typeList.length > 0) {
      existsList = existsList.slice().filter((item: any) => {
        const str = item[formDataKey]
        if (i.typeList.includes('空白')) {
          return str ? i.typeList.includes(str) : true
        } else {
          return str ? i.typeList.includes(str) : false
        }
      })
    }
  }

  // 当没有选择排序方式时直接返回
  if (!sortType) {
    emits('update:data', existsList)
    handleSortCurrentClose(dataKey)
    return
  }
  // 升序/降序
  if (sortType === '1') {
    emits('update:data', onSort(dataKey, existsList))
  } else {
    emits('update:data', onSort(dataKey, existsList).reverse())
  }
  handleSortCurrentClose(dataKey)
}

// 关闭搜索弹窗
const handleSortCurrentClose = (dataKey: string) => {
  visible.value[dataKey] = false
}

// 重置
const reset = (item: any) => {
  emits('update:data', modelTableClone.value)
  handleSortCurrentClose(item.prop)
  handleResetPopForm(item.prop)
}

const handleResetPopForm = (dataKey) => {
  checkAll.value[dataKey] = false
  isIndeterminate.value[dataKey] = false
  form.value[dataKey] = cloneDeep(formItem)
  groupList.value[dataKey] = []
}

const handleInitColumnFilter = () => {
  props.columns?.map((item: any) => {
    visible.value[item.prop] = false
    checkAll.value[item.prop] = false
    isIndeterminate.value[item.prop] = false
    form.value[item.prop] = cloneDeep(formItem)
    groupList.value[item.prop] = []
  })
}

const handleCellClick = ({ row, column }: any) => {
  emits('row-click', row, column)
}

onMounted(() => {
  handleInitColumnFilter()
  modelTableClone.value = cloneDeep(props.data)
})
</script>

<style scoped lang="scss">
:deep .vxe-scrollbar {
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track,
  ::-webkit-scrollbar-corner {
    background-color: transparent;
  }

  ::-webkit-scrollbar-thumb {
    border-radius: 4px;
    background-color: rgba(144, 147, 153, 0.3);
    transition: var(--el-transition-duration) background-color;
  }

  ::-webkit-scrollbar-thumb:hover,
  ::-webkit-scrollbar-thumb:active {
    background-color: rgba(144, 147, 153, 0.5);
  }

  .vxe-table--scroll-x-handle {
    display: none;
  }

  .vxe-table--scroll-y-handle {
    display: none;
  }

  &:hover {
    .vxe-table--scroll-x-handle {
      display: initial;
      transition: all 0.3s;
    }

    .vxe-table--scroll-y-handle {
      display: initial;
      transition: all 0.3s;
    }
  }
}

.vxe-table {
  .edit-trigger {
    height: 24px;
    border-radius: 4px;

    &:hover {
      border-color: var(--el-color-primary);
      box-shadow: 0 0 0 1px #409eff inset;
      background-color: var(--el-input-bg-color, var(--el-fill-color-blank));

      .placeholder {
        font-size: 12px;
      }
    }

    .placeholder {
      color: #c0c4cc;
      /* regular/base */
      font-family: Inter;
      font-size: 14px;
      font-style: normal;
      font-weight: 400;
      padding-left: 4px;
      transition: font-size 300ms;
    }
  }

  :deep .cell-temp {
    &:before {
      content: '';
      top: -5px;
      left: -5px;
      position: absolute;
      border-width: 5px;
      border-style: solid;
      border-color: transparent var(--el-color-danger) transparent transparent;
      transform: rotate(45deg);
    }
  }
}
</style>
