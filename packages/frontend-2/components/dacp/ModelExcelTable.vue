<template>
  <div
    class="absolute bottom-0 left-0 right-0 z-20 px-2 bg-white min-h-[10rem]"
    :style="{ height: tableHeight + 'px' }"
  >
    <div class="resizer" @mousedown="startResize"></div>
    <div v-if="!isUploaded" class="upload">
      <div class="title">导入数据表</div>
      <ElUpload
        class="upload-demo"
        ref="uploadRef"
        drag
        :limit="1"
        accept=".xls, .xlsx,"
        v-model:file-list="fileList"
        :before-upload="handleBeforeUpload"
      >
        <ElIcon class="el-icon--upload" size="64">
          <UploadFilled style="font-size: 64px; color: #4080ff" />
        </ElIcon>
        <div class="el-upload__text title">
          点击
          <em style="font-size: 16px">上传</em>
          或拖拽文件到此区域上传
        </div>
        <span class="tips">支持XLS、XLSX格式，仅可上传 1 个文件</span>
      </ElUpload>
    </div>
    <div v-else class="table-content table table-border">
      <div
        class="h-6 flex p-2 bg-white justify-between title-content"
        style="width: 100%"
      >
        <div class="file-title">
          <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
            <use xlink:href="#icon-file-xls"></use>
          </svg>
          <span class="file-name">{{ fileName }}</span>
          <ElDivider direction="vertical" />
          <el-button link @click="clickFilter" :type="showFilter ? 'primary' : ''">
            <el-icon class="el-icon--right"><Filter /></el-icon>
            筛选
          </el-button>
          <el-button link @click="setModelColoer" :type="showTint ? 'primary' : ''">
            <el-icon class="el-icon--right"><BrushFilled /></el-icon>
            着色
          </el-button>
          <el-input
            v-model="keyword"
            style="width: 180px; margin-left: 12px"
            placeholder="输入构件编号过滤"
            class="input-with-select"
          >
            <!-- <template #append>
              <el-button :icon="Search" />
            </template> -->
          </el-input>
        </div>
        <div class="flex align-middle">
          <el-button link type="danger" @click="cleanTable">
            <el-icon class="el-icon--right"><Delete /></el-icon>
            清空列表
          </el-button>
          <el-button link @click="close">
            <el-icon class="el-icon--right"><Close /></el-icon>
          </el-button>
        </div>
      </div>
      <ElAutoResizer
        :style="{ height: tableHeight - 38 + 'px' }"
        class="transition simple-scrollbar overflow-y-auto"
      >
        <template #default="{ height, width }">
          <ElTableV2
            :data="shownData"
            :columns="tableColumns"
            :height="height - 20"
            :width="width"
            fixed
            :header-height="36"
            :row-height="36"
            :cache="10"
            row-key="id"
          ></ElTableV2>
        </template>
      </ElAutoResizer>
    </div>
  </div>
</template>
<script lang="tsx" setup>
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import ExcelJS from 'exceljs'
import * as XLSX from 'xlsx'
import {
  ElCheckbox,
  ElColorPicker,
  ElPopover,
  ElIcon,
  ElForm,
  ElFormItem,
  ElRadioGroup,
  ElRadio,
  ElRow,
  ElCol,
  ElSelect,
  ElOption,
  ElInput,
  ElCheckboxGroup,
  ElButton
} from 'element-plus'
import { getRandomColor, hexToAlpha } from '~~/lib/viewer/helpers/comments'
import { Filter, Search } from '@element-plus/icons-vue'
import { FetchService } from '~~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'

const appStore = useAppStore()
const { setSelectionFromObjectIds } = useSelectionUtilities()
const keyword = ref('')
const fetchService = new FetchService()
const fileName = ref<String>('')
const formRef = ref<FormInstance>()
const { instance } = useInjectedViewer()
const data = ref([])
const TABLE_MAX_HEIGHT = 360
const TABLE_MIN_HEIGHT = 160
const isUploaded = ref(false)
const startY = ref(0)
const startHeight = ref(0)
const tableData = ref<Array<any>>([])
const fileList = ref([])
const uploadRef = ref()
const showTint = ref(false)
const showFilter = ref(false)
const parseColumns = ref<Array<any>>([])
const visible = ref([]) as any
const form = ref({}) as any
const groupList = ref({}) as any
const checkAll = ref({}) as any
const isIndeterminate = ref({}) as any
const excelDataId = ref('')
const tourStage = useTourStageState()
const predefineColors = [
  '#499A21',
  '#ff4d4f',
  '#ffa940',
  '#4096ff',
  '#f759ab',
  '#36cfc9',
  '#b37feb',
  '#ad8b00',
  '#6B7785'
]

const shownData = computed(() => {
  return data.value.filter((item: any) => {
    return item['构件编号'].toLowerCase().includes(keyword.value.toLowerCase())
  })
})

const formItem = {
  sortType: '',
  keyword: '',
  inputType: '1',
  typeList: []
}
const tableColumns = computed(() => {
  const v2Columns = parseColumns.value.map((item: any) => {
    form.value[item] = JSON.parse(JSON.stringify(formItem))
    groupList.value[item] = []
    isIndeterminate.value[item] = false
    checkAll.value[item] = false
    return item === '构件编号'
      ? {
          key: item,
          dataKey: item,
          title: item,
          width: calcWidth(item),
          cellRenderer: ({ rowData }) => {
            return (
              <div style={{ cursor: 'pointer' }} onClick={() => onClickTag(rowData.id)}>
                {rowData['构件编号']}
              </div>
            )
          },
          headerCellRenderer: () => {
            return (
              <div class="flex items-center">
                <span class="mr-1">{item}</span>
                {showFilter.value && (
                  <ElPopover
                    v-model:visible={visible.value[item]}
                    placement="top"
                    width={400}
                    trigger="click"
                  >
                    {{
                      reference: () => (
                        <ElIcon class="cursor-pointer hover:text-primary">
                          <Filter />
                        </ElIcon>
                      ),
                      default: () => (
                        <ElForm
                          ref={formRef}
                          model={form.value[item]}
                          label-width="80px"
                        >
                          <ElFormItem label="排序：">
                            <ElRadioGroup v-model={form.value[item].sortType}>
                              <ElRadio label="1">升序</ElRadio>
                              <ElRadio label="2">降序</ElRadio>
                            </ElRadioGroup>
                          </ElFormItem>
                          <ElFormItem label="筛选器：">
                            <ElRow>
                              <ElCol span={6}>
                                <ElSelect
                                  v-model={form.value[item].inputType}
                                  placeholder="请选择"
                                  teleported={false}
                                  onChange={() => setSelector(item)}
                                >
                                  <ElOption label="包含" value="1" />
                                  <ElOption label="不包含" value="2" />
                                  <ElOption label="等于" value="3" />
                                  <ElOption label="不等于" value="4" />
                                </ElSelect>
                              </ElCol>
                              <ElCol span={17} offset={1}>
                                <ElInput
                                  v-model={form.value[item].keyword}
                                  onInput={() => setSelector(item)}
                                />
                              </ElCol>
                            </ElRow>
                          </ElFormItem>

                          <ElFormItem>
                            <div class="flex flex-col border border-inherit w-full p-2 max-h-40 transition simple-scrollbar overflow-y-auto">
                              <ElCheckbox
                                v-model={checkAll.value[item]}
                                indeterminate={isIndeterminate.value[item]}
                                label="全选"
                                onChange={(val: any) => handleCheckAllChange(val, item)}
                              >
                                全选
                              </ElCheckbox>
                              <ElCheckboxGroup
                                v-model={form.value[item].typeList}
                                class="flex flex-col"
                                onChange={(val: any) => changeChecked(val, item)}
                              >
                                {groupList.value[item].map((i: any, index: number) => (
                                  <ElCheckbox key={index} label={i}>
                                    {i}
                                  </ElCheckbox>
                                ))}
                              </ElCheckboxGroup>
                            </div>
                          </ElFormItem>
                          <ElFormItem>
                            <ElButton
                              type="primary"
                              onClick={() => onSubmit(formRef, item)}
                            >
                              确定
                            </ElButton>
                            <ElButton onClick={() => reset(item)}>重置</ElButton>
                            <ElButton onClick={() => (visible.value[item] = false)}>
                              取消
                            </ElButton>
                          </ElFormItem>
                        </ElForm>
                      )
                    }}
                  </ElPopover>
                )}
              </div>
            )
          }
        }
      : {
          key: item,
          dataKey: item,
          title: item,
          width: calcWidth(item),
          headerCellRenderer: () => {
            return (
              <div class="flex items-center">
                <span class="mr-1">{item}</span>
                {showFilter.value && (
                  <ElPopover
                    v-model:visible={visible.value[item]}
                    placement="top"
                    width={400}
                    trigger="click"
                  >
                    {{
                      reference: () => (
                        <ElIcon class="cursor-pointer hover:text-primary">
                          <Filter />
                        </ElIcon>
                      ),
                      default: () => (
                        <ElForm
                          ref={formRef}
                          model={form.value[item]}
                          label-width="80px"
                        >
                          <ElFormItem label="排序：">
                            <ElRadioGroup v-model={form.value[item].sortType}>
                              <ElRadio label="1">升序</ElRadio>
                              <ElRadio label="2">降序</ElRadio>
                            </ElRadioGroup>
                          </ElFormItem>
                          <ElFormItem label="筛选器：">
                            <ElRow>
                              <ElCol span={6}>
                                <ElSelect
                                  v-model={form.value[item].inputType}
                                  placeholder="请选择"
                                  teleported={false}
                                  onChange={() => setSelector(item)}
                                >
                                  <ElOption label="包含" value="1" />
                                  <ElOption label="不包含" value="2" />
                                  <ElOption label="等于" value="3" />
                                  <ElOption label="不等于" value="4" />
                                </ElSelect>
                              </ElCol>
                              <ElCol span={17} offset={1}>
                                <ElInput
                                  v-model={form.value[item].keyword}
                                  onInput={() => setSelector(item)}
                                />
                              </ElCol>
                            </ElRow>
                          </ElFormItem>

                          <ElFormItem>
                            <div class="flex flex-col border border-inherit w-full p-2 max-h-40 transition simple-scrollbar overflow-y-auto">
                              <ElCheckbox
                                v-model={checkAll.value[item]}
                                indeterminate={isIndeterminate.value[item]}
                                label="全选"
                                onChange={(val: any) => handleCheckAllChange(val, item)}
                              >
                                全选
                              </ElCheckbox>
                              <ElCheckboxGroup
                                v-model={form.value[item].typeList}
                                class="flex flex-col"
                                onChange={(val: any) => changeChecked(val, item)}
                              >
                                {groupList.value[item].map((i: any, index: number) => (
                                  <ElCheckbox key={index} label={i}>
                                    {i}
                                  </ElCheckbox>
                                ))}
                              </ElCheckboxGroup>
                            </div>
                          </ElFormItem>
                          <ElFormItem>
                            <ElButton
                              type="primary"
                              onClick={() => onSubmit(formRef, item)}
                            >
                              确定
                            </ElButton>
                            <ElButton onClick={() => reset(item)}>重置</ElButton>
                            <ElButton onClick={() => (visible.value[item] = false)}>
                              取消
                            </ElButton>
                          </ElFormItem>
                        </ElForm>
                      )
                    }}
                  </ElPopover>
                )}
              </div>
            )
          }
        }
  }) as any
  if (showTint.value) {
    v2Columns.unshift({
      key: 'color',
      title: '着色',
      width: 60,
      cellRenderer: ({ rowData }) => {
        return (
          <div>
            <ElColorPicker
              predefine={predefineColors}
              v-model={columnColor.value[rowData['id']]}
              onChange={(value) => colorChange(value, rowData['id'])}
            />
          </div>
        )
      }
    })
  }
  return v2Columns
})

const {
  ui: { columnColor, tableHeight },
  viewer: { instance: instanceState },
  resources: {
    response: { resourceItems }
  }
} = useInjectedViewerState()
const commitId = computed(() => resourceItems.value[0].versionId as string)

const clickFilter = () => {
  showFilter.value = !showFilter.value
}

const getModelExcelData = async () => {
  const res = await fetchService.get('/bff/psql/ifc/ifcexcel', {
    streamId: appStore.projectId,
    commitId: commitId.value
  })
  if (res) {
    const { excel_data, id } = res.data
    excelDataId.value = id
    const columns = excel_data.columns
    const rows = excel_data.rows
    const rowData = rows
      .filter((item) => item.id)
      .map((row: any) => {
        const { id, color, ...properties } = row
        columnColor.value[id] = color
        return { id, ...properties }
      })
    tableData.value = rowData
    parseColumns.value = columns
    fileName.value = excel_data.fileName
    data.value = rowData
    isUploaded.value = true
  }
}

const updateModelExcelData = async () => {
  const columns = parseColumns.value

  const rows = tableData.value
    .filter((item) => item.id)
    .map((item: any) => {
      item.color = columnColor.value[item.id]
      return item
    })

  const data = {
    streamId: appStore.projectId,
    commitId: commitId.value,
    excelData: {
      fileName: fileName.value,
      rows,
      columns
    }
  }
  const res = await fetchService.post('/bff/psql/ifc/ifcexcel', data)
  excelDataId.value = res.data.id
}

// watch(
//   () => data.value,
//   (newVal, oldVal) => {
//     if (newVal.length > 0 && oldVal.length === 0) {
//       // getModelExcelData()
//       newVal.forEach((item: any) => {
//         columnColor.value[item.id] = '#6B7785'
//       })
//     }
//     // setModelColoerList(showTint.value)
//   },
//   { deep: true }
// )

const setDefaultColor = () => {
  tableData.value.forEach((item: any) => {
    columnColor.value[item.id] = '#6B7785'
  })
}

watch(
  () => showTint.value,
  (newVal) => {
    setModelColoerList(newVal)
  },
  { deep: true }
)

// 打开着色时分配颜色
const setModelColoerList = (newVal: boolean) => {
  instance.selection.resetColor()
  instance.selection.clearChangedColorObj()
  if (newVal) {
    // 打开时分配颜色
    const arr = columnColor.value
    const groups = []
    for (const key in arr) {
      const result = hexToAlpha(arr[key])
      groups.push({ objectIds: [key], color: result.color, alpha: result.opacity })
    }

    instance.selection.setUserObjectColors(groups)
  }
}

// 面板着色按钮
const setModelColoer = async () => {
  showTint.value = !showTint.value
  if (!showTint.value) {
    instance.selection.resetColor()
    instance.selection.clearChangedColorObj()
  }
}
// 计算宽度
const calcWidth = (str: any) => {
  let flexWidth = 0
  for (const char of str) {
    if ((char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z')) {
      // 如果是英文字符，为字符分配8个单位宽度
      flexWidth += 12
    } else if (char >= '\u4e00' && char <= '\u9fa5') {
      // 如果是中文字符，为字符分配20个单位宽度
      flexWidth += 22
    } else {
      // 其他种类字符，为字符分配5个单位宽度
      flexWidth += 5
    }
  }
  if (flexWidth < 80) {
    // 设置最小宽度
    flexWidth = 80
  }
  if (flexWidth > 400) {
    // 设置最大宽度
    flexWidth = 400
  }
  return flexWidth + 20
}

const cleanTable = async () => {
  ElMessageBox.confirm('清空后需要重新上传表格,是否确认清空列表所有数据?', '警告!', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      const res = await fetchService.delete(
        `/bff/psql/ifc/ifcexcel/${excelDataId.value}`
      )
      if (res) {
        ElMessage.success('清除成功')
        excelDataId.value = ''
        tableData.value = []
        isUploaded.value = false
        columnColor.value = {}
        data.value = []
        parseColumns.value = []
        fileName.value = ''
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消清空'
      })
    })
}

const close = () => {
  for (const key in tourStage.value) {
    tourStage.value[key] = false
  }
}

// 手动勾选回调
const changeChecked = (value: any, key: string) => {
  const checkedCount = value.length
  checkAll.value[key] = checkedCount === groupList.value[key].length
  isIndeterminate.value[key] =
    checkedCount > 0 && checkedCount < groupList.value[key].length
}

// 单个着色
const colorChange = (value: string, id: string) => {
  if (value) {
    const objectIds = [id]
    // 先保存着色
    columnColor.value[id] = value
    const groups = []
    // 设置已保存的颜色
    for (const key in columnColor.value) {
      const result = hexToAlpha(columnColor.value[key])
      groups.push({ objectIds: [key], color: result.color, alpha: result.opacity })
    }
    instance.selection.setUserObjectColors(groups)
    // instance.selection.setUserObjectColors([{ objectIds, color: value }])
    instanceState.zoom(objectIds)
    updateModelExcelData()
  }
}

// 筛选器全选回调
const handleCheckAllChange = (val: any, key: string) => {
  form.value[key].typeList = val ? groupList.value[key] : []
  isIndeterminate.value[key] = false
}

const handleBeforeUpload = async (file: any) => {
  console.log(file)

  const excelData = await readExcelFile(file)
  if (excelData[0].indexOf('构件编号') === -1) {
    ElMessage({
      message: '请选择正确的Excel文件',
      type: 'warning'
    })
    return false
  }
  parseColumns.value = excelData[0]
  console.log(excelData)

  const codes = excelData.slice(1, excelData.length).map((item) => item[0])
  const objIds = await getObjIdsByTags(codes)

  tableData.value = excelData
    .slice(1, excelData.length)
    .map((item) => {
      const res = {}

      excelData[0].forEach((key, index) => {
        res[key] = item[index]
      })
      const itemObjId = objIds[item[0]] ? objIds[item[0]][0] : ''
      columnColor.value[itemObjId] = '#6B7785'
      res.id = itemObjId
      // setDefaultColor()
      return res
    })
    .filter((item) => item.id)
  data.value = tableData.value
  fileName.value = file.name
  updateModelExcelData()
  // 初始化筛选器
  isUploaded.value = true
  return false // 阻止 ElUpload 默认上传行为
}

const getObjIdsByTags = async (tags: Array<string>) => {
  const res = await fetchService.post('/bff/psql/ifc/objIdByTags', {
    streamId: appStore.projectId,
    commitId: commitId.value,
    tags
  })
  return res.data
}

const onClickTag = async (id?: string) => {
  console.log(id)

  if (id) {
    setSelectionFromObjectIds([id])
    instance.zoom([id])
  }
}

const readExcelFile = async (file) => {
  const excelData = await file.arrayBuffer()
  const workbook = XLSX.read(excelData, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) // 二维数组
  return jsonData
}

// 校验字符串是否存在且是否为空
const isNonEmptyString = (str: string) => {
  return str && str.trim().length > 0
}
// 选择类型 和输入框值改变时回调
const setSelector = (dataKey: string) => {
  const { keyword, inputType } = form.value[dataKey]
  const isKeyword = isNonEmptyString(keyword)
  if (!inputType || !isKeyword) {
    groupList.value[dataKey] = []
    return
  }

  let existsList = tableData.value
  // 1. 包含  2. 不包含 3.等于 4. 不等于
  if (isKeyword) {
    const keywordString = keyword.trim()
    switch (inputType) {
      case '1':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return str ? str.includes(keywordString) : false
        })
        break
      case '2':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return str ? !str.includes(keywordString) : true
        })
        break
      case '3':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return str ? str === keywordString : false
        })
        break
      case '4':
        existsList = existsList.slice().filter((item: any) => {
          const str = item[dataKey]
          return str ? str !== keywordString : true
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
  // if (!formEl) return
  // 点击提交时 过滤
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

  let existsList = tableData.value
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
    data.value = existsList
    sortClose(dataKey)
    return
  }
  // 升序/降序
  if (sortType === '1') {
    data.value = onSort(dataKey, existsList)
  } else {
    data.value = onSort(dataKey, existsList).reverse()
  }
  sortClose(dataKey)
}
// 公共排序
const onSort = (dataKey: string, existsList: any) => {
  return existsList
    .slice()
    .sort(function (a: { [x: string]: any }, b: { [x: string]: any }) {
      const A = a[dataKey]
      const B = b[dataKey]
      /// 检查是否为空值
      if (A === '' || B === '') {
        return A === '' ? 1 : -1
      }

      // 检查是否为 undefined
      if (A === undefined || B === undefined) {
        return A === undefined ? 1 : -1
      }

      // 检查是否为 null
      if (A === null || B === null) {
        return AbortController === null ? 1 : -1
      }

      // 检查是否为数字
      const aIsNumeric = !isNaN(parseFloat(A)) && isFinite(A)
      const bIsNumeric = !isNaN(parseFloat(B)) && isFinite(B)
      if (aIsNumeric && bIsNumeric) {
        return parseFloat(A) - parseFloat(B)
      }

      // 默认情况下，按照字典顺序排序
      return A.localeCompare(B)
    })
}

// 关闭搜索弹窗
const sortClose = (dataKey: string) => {
  visible.value[dataKey] = false
}
const doResize = (event: MouseEvent) => {
  window ? window.getSelection()?.removeAllRanges() : document.selection?.empty()
  const heigh = startHeight.value - event.pageY + startY.value

  if (heigh < TABLE_MIN_HEIGHT) {
    tableHeight.value = TABLE_MIN_HEIGHT
  } else if (heigh > TABLE_MAX_HEIGHT) {
    tableHeight.value = TABLE_MAX_HEIGHT
  } else {
    tableHeight.value = heigh
  }
}
const stopResize = () => {
  document.documentElement.removeEventListener('mousemove', doResize)
  document.documentElement.removeEventListener('mouseup', stopResize)
}

const startResize = (event: MouseEvent) => {
  startY.value = event.pageY
  startHeight.value = tableHeight.value
  document.documentElement.addEventListener('mousemove', doResize)
  document.documentElement.addEventListener('mouseup', stopResize)
}

onMounted(() => {
  getModelExcelData()
})

onBeforeUnmount(() => {
  close()
})
</script>
<style lang="scss" scoped>
.resizer {
  width: 100%;
  /* Width of the resizer */
  height: 7px;
  position: relative;
  /* background-color: darkgray; */
  cursor: row-resize;
  /* Cursor changes to indicate resizing */
  order: 1;
  /* Place the resizer on the left side */
  z-index: 999;
  position: relative;
}
.upload {
  padding: 20px;

  .title {
    color: var(---2, #101828);
    font-family: 'Source Han Sans CN';
    font-size: 16px;
    font-style: normal;
    font-weight: 700;
    line-height: 24px; /* 150% */
    margin-bottom: 10px;
  }

  .upload-demo {
    height: calc(100% - 64px);
  }
}

:deep .el-upload-dragger {
  padding: 10px;
}

.table-content {
  .title-content {
    margin: 11px 0;
  }
  .file-title {
    display: flex;
    align-items: center;
    gap: 4px;
    line-height: 32px;

    .icon {
    }

    .file-name {
      color: var(---2, #101828);
      font-family: 'Source Han Sans CN';
      font-size: 16px;
      font-style: normal;
      font-weight: 700;
      line-height: 24px; /* 150% */
    }
  }
}
</style>
