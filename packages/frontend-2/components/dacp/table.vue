<template>
  <div
    v-show="tourState.isShowTable"
    class="absolute bottom-0 left-0 right-0 z-20 px-2 bg-white min-h-[10rem] table table-border"
    :style="{ height: tableHeight + 'px' }"
  >
    <div class="resizer" @mousedown="startResize"></div>
    <div class="h-9 flex p-2 bg-white gap-x-2" style="width: 100%">
      <div class="flex items-center">
        <span class="text-base font-medium cursor-pointer">数据视图</span>
        <ElDivider direction="vertical" style="position: relative; left: 0.4rem" />
      </div>
      <div
        v-show="!buttonClass"
        :class="` flex items-center cursor-pointer hover:text-primary ${
          showScreen ? 'text-primary' : ''
        }`"
        style="justify-content: flex-end"
        @click="clickScreen"
      >
        <ElIcon>
          <span class="icon iconfont icon-bar-shaixuanqi" />
        </ElIcon>
        <span class="text-sm">筛选</span>
      </div>
      <div
        :class="` flex items-center cursor-pointer hover:text-primary ${
          buttonClass ? 'text-primary' : ''
        }`"
        @click="clickClass"
      >
        <ElIcon>
          <span class="icon iconfont icon-biaoge" />
        </ElIcon>
        <span class="text-sm">分类成组</span>
      </div>
      <div
        :class="` flex items-center cursor-pointer hover:text-primary ${
          showTint ? 'text-primary' : ''
        }`"
        @click="setModelColoer"
      >
        <ElIcon>
          <span class="icon iconfont icon-zhuose"></span>
        </ElIcon>
        <span class="text-sm">着色</span>
      </div>
      <div class="flex items-center cursor-pointer hover:text-primary">
        <ElIcon>
          <span class="icon iconfont icon-xiazai" />
        </ElIcon>
        <span class="text-sm" @click="exportExcelButtonClick">导出模板</span>
      </div>
      <div
        class="flex justify-end items-center cursor-pointer hover:text-primary"
        style="margin-left: auto; justify-content: flex-end"
      >
        <span class="text-sm text-red-600" @click="cleanTable">清空列表</span>
      </div>
    </div>
    <ElAutoResizer
      :style="{ height: tableHeight - 43 + 'px' }"
      class="transition simple-scrollbar"
    >
      <template #default="{ height, width }">
        <ElTableV2
          v-if="!buttonClass && data.length > 0"
          :columns="tableColumns"
          :data="data"
          :width="width"
          :height="height"
          fixed
          :header-height="28"
          :cache="10"
          row-key="id"
          class="bg-white"
          :row-event-handlers="{ onDblclick: dblclick }"
          @select="handleSelectionChange"
          @select-all="handleSelectionChange"
          @row-dblclick="dblclick"
          @contextmenu="onContextMenu($event)"
        ></ElTableV2>
        <!-- 分组列表 -->
        <div v-else-if="data[0]" class="bg-white">
          <div class="m-1">
            <ElText v-if="data[0] && data[0].category" size="large" tag="b">
              {{ data[0].category }}
            </ElText>
          </div>
          <div v-for="(single, index) in data" class="mb-1">
            <div
              class="h-7 flex justify-between bg-zinc-200 py-0.5 hover:bg-primary-muted"
            >
              <div
                class="flex cursor-pointer hover:bg-primary-muted flex-1"
                @click="shrinkClick(single)"
              >
                <ElButton link>
                  <ElIcon v-if="shrinkList[single.id]">
                    <ArrowDown />
                  </ElIcon>
                  <ElIcon v-else>
                    <ArrowUp />
                  </ElIcon>
                </ElButton>
                <div class="text-sm mx-10 flex items-center">
                  {{ single.titleName }}
                </div>
                <div class="text-sm flex items-center">
                  数量: {{ single.children ? single.children.length : 0 }}
                </div>
              </div>
              <div class="flex items-center mr-4">
                <ElButton type="primary" link @click.stop="setIsolate(single)">
                  {{ isIsolateList[single.id] ? '取消隔离' : '隔离' }}
                </ElButton>
                <ElButton type="primary" link @click.stop="setHide(single)">
                  {{ isHideList[single.id] ? '显示' : '隐藏' }}
                </ElButton>
                <div v-show="showTint" class="flex items-center ml-4">
                  <span class="text-sm">着色</span>
                  <ClientOnly>
                    <ElColorPicker
                      :id="single.id"
                      ref="colorPicker"
                      v-model="groupColor[single.id]"
                      color-format="hex"
                      show-alpha
                      @change="(value: string, row: any) => groupColorChange(value, single)"
                    />
                  </ClientOnly>
                </div>
              </div>
            </div>
            <ElTable
              v-show="single.children && shrinkList[single.id]"
              ref="multipleTable"
              :data="single.children"
              style="width: 100%"
              fixed
              :header-height="28"
              cache="10"
              :border="true"
              size="small"
              :show-overflow-tooltip="true"
              :row-key="getRowKeys"
              class="transition delay-150"
              empty-text="暂无数据"
              @select="handleSelectionChange"
              @select-all="handleSelectionChange"
              @row-dblclick="dblclick"
              @contextmenu="onContextMenu($event)"
            >
              <!-- 选择行 -->
              <ElTableColumn type="selection" width="55" fixed="left" />
              <ElTableColumn
                v-for="(item, index) in columns"
                :prop="item.key"
                :width="item.width"
              >
                <template #header>
                  <div class="flex items-center">
                    <span class="mr-1">{{ item.title }}</span>
                  </div>
                </template>
              </ElTableColumn>
              <ElTableColumn
                v-if="showTint && columns && columns.length > 0"
                width="60"
                label="着色"
                fixed="right"
              >
                <template #default="scope">
                  <ElColorPicker
                    v-model="columnColor[scope.row.id]"
                    color-format="hex"
                    show-alpha
                    @change="(value: string, row: any) => colorChange(value, scope)"
                  />
                </template>
              </ElTableColumn>
            </ElTable>
          </div>
        </div>
        <div v-else class="empty flex">
          在右侧模型结构树中点击类别的
          <div class="ml-2 mr-2 cursor-pointer empty-image" alt="unfold"></div>
          按钮以选定属性表展示范围
        </div>
      </template>
    </ElAutoResizer>
    <!-- 分类成组弹窗 -->
    <DialogClassDialog
      v-if="showClass"
      ref="dialogClass"
      v-model:visible="showClass"
      @classSubmit="classSubmit"
    />

    <ElDialog
      v-model="dialogVisible"
      title="导出模板"
      width="20%"
      :style="{ top: '35%' }"
    >
      <span>请输入excel名称</span>
      <ElInput v-model="filename" placeholder="请输入文件名"></ElInput>
      <template #footer>
        <span class="dialog-footer">
          <ElButton @click="dialogVisible = false">取消</ElButton>
          <ElButton type="primary" @click="exportExcel">确定</ElButton>
        </span>
      </template>
    </ElDialog>
    <ClientOnly>
      <!-- 右键弹窗 -->
      <ViewerRightButton ref="rightButton" />
    </ClientOnly>
  </div>
</template>
<script setup lang="tsx">
import type { FormInstance, FormRules } from 'element-plus'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { getRandomColor, hexToAlpha } from '~~/lib/viewer/helpers/comments'
import ExcelJS from 'exceljs'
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
import type { FunctionalComponent } from 'vue'
import type { CheckboxValueType, Column } from 'element-plus'
import { Filter } from '@element-plus/icons-vue'
import {
  storageInfoWithBranchId,
  getInfoWithBranchId
} from '~~/lib/auth/services/common'
import { debounce } from 'lodash-es'

const TABLE_MAX_HEIGHT = 360
const TABLE_MIN_HEIGHT = 160

const tourState = useTourStageState()
const tableData =
  (useModelTableData().value as {
    filterHeader: { name: string; value: string }[]
    tableList: any
  }) || []

interface menuStatus {
  type: string | null | undefined
  header: string | null | undefined
}

const { instance } = useInjectedViewer()
const {
  ui: { columnColor, tableHeight },
  viewer: { instance: instanceState }
} = useInjectedViewerState()
const {
  hideObjects,
  showObjects,
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()
const { setSelectionFromObjectIds } = useSelectionUtilities()
const formRef = ref<FormInstance>()
const form = ref([]) as any
const data = ref([]) as any
const visible = ref([]) as any
const showTint = ref(false)
const showScreen = ref(false)
const showClass = ref(false)
const buttonClass = ref(false)
const shrinkList = ref([]) as any
const classifyStatus = ref<menuStatus>({
  type: null,
  header: null
})
const dialogClass = ref()
const dialogVisible = ref(false)
const filename = ref('默认名')
const startY = ref(0)
const startHeight = ref(0)
const groupList = ref([]) as any
const isIndeterminate = ref([]) as any
const checkAll = ref([]) as any
const isIsolateList = ref([]) as any
const isHideList = ref([]) as any
const groupColor = ref([]) as any

//用户数据反显(默认选中）
const multipleTable = ref()
const colorPicker = ref()
const rightButton = ref()
const rightButtonIds = ref()
const preColumns = ref([])

const formItem = {
  sortType: '',
  keyword: '',
  inputType: '1',
  typeList: []
}

watch(
  () => data.value,
  (newVal) => {
    newVal.forEach((item: any) => {
      !columnColor.value[item.id] && (columnColor.value[item.id] = getRandomColor())
    })
    // setModelColoerList(showTint.value)
  },
  { deep: true }
)

watch(
  () => showTint.value,
  (newVal) => {
    setModelColoerList(newVal)
  },
  { deep: true }
)

watch(
  () => tableData.filterHeader,
  (newVal) => {
    // 当改变时关闭分组
    showClass.value = false
    buttonClass.value = false
    data.value = newVal.length > 0 ? tableData.tableList : []
  }
)

// 右键选择
const onContextMenu = (e: MouseEvent) => {
  //prevent the browser's default menu
  e.preventDefault()
  const ids = rightButtonIds.value
  // 没有选择数据时弹窗提示
  if (!ids || ids.length <= 0) {
    ElMessage({
      message: '请选择数据后再进行右键操作',
      type: 'warning'
    })
    return
  }
  // 打开弹窗
  rightButton.value &&
    rightButton.value.setState({
      optionsComponentX: e.x,
      optionsComponentY: e.y,
      rightMenushow: true,
      ids
    })
}

// 显示/隐藏
const setHide = (item: any) => {
  const { children, id } = item
  if (isHideList.value[id]) {
    hiddenObjectIds.value = []
  } else {
    const arr = children.map((i: any) => {
      return i.id
    })

    hiddenObjectIds.value = arr
  }
  const isHide = isHideList.value[id]
  isHideList.value = []
  isHideList.value[id] = !isHide
}

// 隔离/取消隔离
const setIsolate = (item: any) => {
  const { children, id } = item
  if (isIsolateList.value[id]) {
    isolatedObjectIds.value = []
  } else {
    const arr = children.map((i: any) => {
      return i.id
    })

    isolatedObjectIds.value = arr
  }
  const isIsolate = isIsolateList.value[id]
  isIsolateList.value = []
  isIsolateList.value[id] = !isIsolate
}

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
    console.log('groups', groups)

    instance.selection.setUserObjectColors(groups)
  }
}

// 每一行 双击事件
const dblclick = (rew: any, column: any) => {
  const row = rew.rowData
  const { id } = row
  if (!id) return
  instanceState.zoom([id])
  setSelectionFromObjectIds([id])
}

// 打开关闭分组
const shrinkClick = (item: any) => {
  shrinkList.value[item.id] = !shrinkList.value[item.id]
}

// 分类成组确认
const classSubmit = (val: any) => {
  const { header, type, groupLength, startValue, endValue, groupNum, groupList } = val
  let result: any = []
  classifyStatus.value.type = type ? (type as string) : null
  classifyStatus.value.header = header ? (header as string) : null
  if (!header) {
    ElMessage({
      message: '请选择分组目标',
      type: 'warning'
    })
    return
  }
  if (!type) {
    ElMessage({
      message: '请选择分组类型',
      type: 'warning'
    })
    return
  }
  // 根据header key 重新整理数据结构
  // type : 2- 按照相同值整理归纳
  const list = onSort(header, tableData.tableList)

  if (header) {
    // if (type === '1') {
    //   const extent = Number(groupLength)
    //   if (!extent) {
    //     ElMessage({
    //       message: '请输入正确的分组长度',
    //       type: 'warning'
    //     })
    //     return
    //   }
    //   const segments = []
    //   for (let i = 0; i < list.length; i += extent) {
    //     segments.push(list.slice(i, i + extent))
    //   }
    //   result = segments.reduce((acc: any, curr: any) => {
    //     shrinkList.value[curr.id] = false
    //     acc.push({ ...curr[0], children: curr })
    //     return acc
    //   }, [])
    // } else
    if (type === '2') {
      const headerName = tableData.filterHeader.find((x) => x.value === header).name
      const alikeJson: any = {}
      list.forEach((item: any) => {
        if (alikeJson[item[header]]) {
          alikeJson[item[header]].push(item)
        } else {
          alikeJson[item[header]] = [item]
        }
      })
      console.log('alikeJson:', alikeJson)
      result = Object.values(alikeJson).reduce((acc: any, curr: any) => {
        shrinkList.value[curr.id] = false
        const titleName = `${headerName}： ${curr[0][header]}`
        acc.push({ ...curr[0], children: curr, titleName })
        return acc
      }, [])
      result = onSort(header, result)
    } else if (type === '3') {
      if (!groupList) {
        ElMessage({
          message: '请输入区间段分组长度',
          type: 'warning'
        })
        return
      }
      const isSome = groupList.some((item: any) => {
        return item.start === '' || item.end === ''
      })
      if (isSome) {
        ElMessage({
          message: '请正确输入区间段分组长度',
          type: 'warning'
        })
        return
      }
      const headerName = tableData.filterHeader.find((x) => x.value === header).name
      let intervals = []
      // groupList 每一个子集代表一个区间
      intervals = groupList.map((item: any) => {
        const arr = list.filter((i: any) => {
          return (
            Number(i[header]) >= Number(item.start) &&
            Number(i[header]) <= Number(item.end)
          )
        })
        if (arr.length) {
          arr[0] = { ...arr[0], numberRange: `${item.start} ~ ${item.end}` }
        }
        return arr
      })
      intervals = intervals.filter((item: any) => item && item.length > 0)
      result = Object.values(intervals).reduce((acc: any, curr: any) => {
        const titleName = `${headerName}： ${curr[0].numberRange}`
        acc.push({ ...curr[0], children: curr, titleName })
        return acc
      }, [])
    }
  }
  data.value = result
  buttonClass.value = true
  dialogClass.value && dialogClass.value.closeDialog()
}

// 筛选按钮
const clickScreen = () => {
  showScreen.value = !showScreen.value
}
// 分类成组
const clickClass = () => {
  // 当取消选中, 还原数据
  if (buttonClass.value) {
    data.value = tableData.tableList
    showClass.value = false
    buttonClass.value = false
    // 取消时重置选中
    shrinkList.value = []
  } else {
    showClass.value = true
  }
  // 重置勾选
  rightButtonIds.value = []
}
//清空列表
const cleanTable = () => {
  data.value = []
  showClass.value = false
  buttonClass.value = false
  shrinkList.value = []
  rightButtonIds.value = []
}
//导出Excel按钮
const exportExcelButtonClick = () => {
  if (!data.value || data.value.length === 0) {
    ElMessage({
      message: '暂无数据',
      type: 'error'
    })
    return
  }
  dialogVisible.value = true
}
// 导出excel
const exportExcel = async () => {
  //目前展示的数组
  const list = data.value

  dialogVisible.value = false
  //表头,value
  const headers = tableData.filterHeader.map((item: any) => item.value)
  //展示用表头
  const transformedData = [tableData.filterHeader.map((item: any) => item.name)]
  const colorRowNumber: number[] = []
  //如果是分类成组状态,
  if (
    classifyStatus.value.type &&
    (classifyStatus.value.type === '2' || classifyStatus.value.type === '3') &&
    classifyStatus.value.header
  ) {
    for (const oneGroup of list) {
      //第一行 第一个,第二个单元格显示 分组的表头属性和数量(children.length)
      const titleRow = []
      titleRow.push(oneGroup.titleName)
      titleRow.push('数量:' + String(oneGroup.children.length))
      for (let index = 0; index < headers.length - 2; index++) {
        titleRow.push('')
      }
      transformedData.push(titleRow)
      colorRowNumber.push(transformedData.length - 1)

      //后面直接展示chiled中内容
      transformedData.push(
        ...oneGroup.children.map((obj: { [x: string]: any }) =>
          headers.map((header) => {
            if (obj[header]) {
              return obj[header]
            } else {
              return ''
            }
          })
        )
      )
    }
  } else {
    transformedData.push(
      ...list.map((obj: { [x: string]: any }) =>
        headers.map((header) => {
          if (obj[header]) {
            return obj[header]
          } else {
            return ''
          }
        })
      )
    )
  }
  console.log(list)
  console.log(transformedData)
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Sheet1')

  // 添加数据
  transformedData.forEach((row, i) => {
    worksheet.addRow(row)
    if (colorRowNumber.includes(i)) {
      row.forEach((value, j) => {
        worksheet.getRow(i + 1).getCell(j + 1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFC0C0C0' } // 浅灰色
        }
      })
    }
  })

  // 计算每列的最大长度
  const colWidth = transformedData[0].map((_, i) =>
    Math.max(...transformedData.map((row) => row[i].toString().length))
  )

  // 设置列宽
  colWidth.forEach((width, i) => {
    worksheet.getColumn(i + 1).width = Math.max(10, width * 1.2) // 假设每个字符的宽度为1.2个单位
  })

  // 保存为Excel文件
  const buffer = await workbook.xlsx.writeBuffer()
  // 创建一个 Blob 对象
  const blob = new Blob([buffer], { type: 'application/octet-stream' })
  // 创建一个 URL 对象
  const url = URL.createObjectURL(blob)
  // 创建一个 a 标签
  const a = document.createElement('a')
  a.href = url
  a.download = filename.value + '.xlsx'
  // 触发 a 标签的 click 事件来下载文件
  a.click()
  // 释放 URL 对象
  URL.revokeObjectURL(url)
}

// 面板着色按钮
const setModelColoer = async () => {
  showTint.value = !showTint.value
  if (!showTint.value) {
    instance.selection.resetColor()
    instance.selection.clearChangedColorObj()

    // 优化表格着色开关关闭时抖动问题,  分组时ref 相同遍历更改
    nextTick().then(() => {
      if (Array.isArray(multipleTable.value)) {
        multipleTable.value.forEach((item: any) => {
          item.doLayout()
        })
      } else {
        multipleTable.value.doLayout()
      }
    })
  }
}

// 单个着色
const colorChange = (value: string, scope: any) => {
  console.log('value', value)
  if (value) {
    const id = scope.row.id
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
  }
}
// 分组着色
const groupColorChange = (value: string, single: any) => {
  if (value) {
    const { children, id } = single
    const objectIds = children.map((item: any) => {
      return item.id
    })

    // columnColor.value[id] = value
    const groups = []
    for (const key in objectIds) {
      const ids = objectIds[key]
      // 设置所有子元素颜色
      columnColor.value[ids] = value
    }
    // 设置已保存的颜色
    for (const key in columnColor.value) {
      const result = hexToAlpha(columnColor.value[key])
      groups.push({ objectIds: [key], color: result.color, alpha: result.opacity })
    }
    instance.selection.setUserObjectColors(groups)
  }
}

// 手动全选
const handleSelectionChange = (val: any, row: any) => {
  rightButtonIds.value = val.map((item: any) => {
    return item.id
  })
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
  return flexWidth
}
type SelectionCellProps = {
  value: boolean
  intermediate?: boolean
  onChange: (value: CheckboxValueType) => void
}

const SelectionCell: FunctionalComponent<SelectionCellProps> = ({
  value,
  intermediate = false,
  onChange
}) => {
  return (
    <ElCheckbox onChange={onChange} modelValue={value} indeterminate={intermediate} />
  )
}
const tableColumns = computed(() => {
  const validComlumns = columns.value.length === 0 ? preColumns.value : columns.value
  if (validComlumns.length === 0) return []

  const v2Columns = validComlumns.map((item: any) => {
    return {
      key: item.key,
      dataKey: item.dataKey,
      title: item.title,
      width: item.width,
      headerCellRenderer: () => {
        return (
          <div class="flex items-center">
            <span class="mr-1">{item.title}</span>
            {showScreen.value && (
              <ElPopover
                v-model:visible={visible.value[item.dataKey]}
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
                      model={form.value[item.dataKey]}
                      label-width="80px"
                    >
                      <ElFormItem label="排序：">
                        <ElRadioGroup v-model={form.value[item.dataKey].sortType}>
                          <ElRadio label="1">升序</ElRadio>
                          <ElRadio label="2">降序</ElRadio>
                        </ElRadioGroup>
                      </ElFormItem>
                      <ElFormItem label="筛选器：">
                        <ElRow>
                          <ElCol span={6}>
                            <ElSelect
                              v-model={form.value[item.dataKey].inputType}
                              placeholder="请选择"
                              teleported={false}
                              onChange={() => setSelector(item.dataKey)}
                            >
                              <ElOption label="包含" value="1" />
                              <ElOption label="不包含" value="2" />
                              <ElOption label="等于" value="3" />
                              <ElOption label="不等于" value="4" />
                            </ElSelect>
                          </ElCol>
                          <ElCol span={17} offset={1}>
                            <ElInput
                              v-model={form.value[item.dataKey].keyword}
                              onInput={() => setSelector(item.dataKey)}
                            />
                          </ElCol>
                        </ElRow>
                      </ElFormItem>

                      <ElFormItem>
                        <div class="flex flex-col border border-inherit w-full p-2 max-h-40 transition simple-scrollbar overflow-y-auto">
                          <ElCheckbox
                            v-model={checkAll.value[item.dataKey]}
                            indeterminate={isIndeterminate.value[item.dataKey]}
                            label="全选"
                            onChange={(val: any) =>
                              handleCheckAllChange(val, item.dataKey)
                            }
                          >
                            全选
                          </ElCheckbox>
                          <ElCheckboxGroup
                            v-model={form.value[item.dataKey].typeList}
                            class="flex flex-col"
                            onChange={(val: any) => changeChecked(val, item.dataKey)}
                          >
                            {groupList.value[item.dataKey].map(
                              (i: any, index: number) => (
                                <ElCheckbox key={index} label={i}>
                                  {i}
                                </ElCheckbox>
                              )
                            )}
                          </ElCheckboxGroup>
                        </div>
                      </ElFormItem>
                      <ElFormItem>
                        <ElButton
                          type="primary"
                          onClick={() => onSubmit(formRef, item.dataKey)}
                        >
                          确定
                        </ElButton>
                        <ElButton onClick={() => reset(item)}>重置</ElButton>
                        <ElButton onClick={() => (visible.value[item.dataKey] = false)}>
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
    v2Columns.push({
      key: 'color',
      title: '着色',
      width: 60,
      cellRenderer: ({ rowData }) => {
        return (
          <div>
            <ElColorPicker
              v-model={columnColor.value[rowData.id]}
              onChange={(value) => colorChange(value, { scope: { row: rowData } })}
            />
          </div>
        )
      }
    })
  }
  v2Columns.unshift({
    key: 'selection',
    width: 50,
    cellRenderer: ({ rowData }) => {
      const onChange = (value: CheckboxValueType) => (rowData.checked = value)
      return <SelectionCell value={rowData.checked} onChange={onChange} />
    },
    headerCellRenderer: () => {
      const _data = unref(data)
      const onChange = (value: CheckboxValueType) =>
        (data.value = _data.map((row) => {
          row.checked = value
          return row
        }))
      const allSelected = _data.every((row) => row.checked)
      const containsChecked = _data.some((row) => row.checked)

      return (
        <SelectionCell
          value={allSelected}
          intermediate={containsChecked && !allSelected}
          onChange={onChange}
        />
      )
    }
  })
  if (preColumns.value.length > 0) {
    // preColumns.value = []
  }
  return v2Columns
})
// 表头
const columns = computed(() => {
  form.value = []
  return tableData.filterHeader.map((item: any, index: number) => {
    // 每次Header改变时都重新计算form

    //适配 模型弹窗表格  wbs动态表格
    item.value = item.value || item.prop
    item.name = item.name || item.label

    form.value[item.value] = JSON.parse(JSON.stringify(formItem))
    groupList.value[item.value] = []
    isIndeterminate.value[item.value] = false
    checkAll.value[item.value] = false

    return {
      title: item.name,
      key: item.value,
      dataKey: item.value,
      width: calcWidth(item.name)
    }
  })
})

//指定key值,数据更新之后保留之前选中的数据
const getRowKeys = (row: any) => {
  return row.id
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

// 校验字符串是否存在且是否为空
const isNonEmptyString = (str: string) => {
  return str && str.trim().length > 0
}

// 重置
const reset = (item: any) => {
  data.value = tableData.tableList
  sortClose(item.dataKey)
  const formValue: any = []
  tableData.filterHeader.forEach((item: any) => {
    formValue[item.value] = JSON.parse(JSON.stringify(formItem))
  })
  form.value = formValue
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

  let existsList = tableData.tableList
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

// 关闭搜索弹窗
const sortClose = (dataKey: string) => {
  visible.value[dataKey] = false
}

// 选择类型 和输入框值改变时回调
const setSelector = (dataKey: string) => {
  const { keyword, inputType } = form.value[dataKey]
  const isKeyword = isNonEmptyString(keyword)
  if (!inputType || !isKeyword) {
    groupList.value[dataKey] = []
    return
  }

  let existsList = tableData.tableList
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

const startResize = (event: MouseEvent) => {
  startY.value = event.pageY
  startHeight.value = tableHeight.value
  document.documentElement.addEventListener('mousemove', doResize)
  document.documentElement.addEventListener('mouseup', stopResize)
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

const getTableInfo = async () => {
  const { id, modelId } = useRoute().params
  const res = await getInfoWithBranchId({ streamId: id, branchId: modelId })
  if (res) {
    const { tableData, columnColors, columns } = res
    console.log(tableData, columnColors, columns)
    columnColor.value = columnColors || {}
    data.value = tableData || []
    preColumns.value = columns || []
  }
}

const saveTableInfo = debounce(async () => {
  const currentTableData = {} as any
  console.log('saveTableInfo', preColumns.value)

  if (columns.value.length === 0) {
    return
  }
  if (data.value.length > 0) {
    currentTableData.tableData = data.value
  }
  if (columns.value.length > 0) {
    currentTableData.columns = columns.value
    preColumns.value = []
  }
  if (Object.keys(columnColor.value).length > 0) {
    currentTableData.columnColors = columnColor.value
  }

  const { id, modelId } = useRoute().params

  const res = await storageInfoWithBranchId({
    streamId: id,
    branchId: modelId,
    data: currentTableData
  })
}, 500)

watch(
  () => data.value,
  async (newVal) => {
    if (newVal.length > 0) {
      await saveTableInfo()
    }
  }
)
watch(
  () => columnColor.value,
  async (newVal) => {
    await saveTableInfo()
  },
  { deep: true }
)
watch(
  () => columns.value,
  async (newVal) => {
    if (newVal.length > 0) {
      await saveTableInfo()
    }
  }
)

onMounted(() => {
  getTableInfo()
})
</script>

<style scoped>
@import '~~/assets/css/public.css';

:deep() {
  .el-table .cell {
    height: 24px !important;
  }
}

/* .solidX {
  border-right: 1px solid #999;
  margin-right: 20px;
} */

img {
  mix-blend-mode: screen;
  background-color: #ff00ff;
}

.dialog-footer button:first-child {
  margin-right: 10px;
}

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

.empty {
  height: 100%;
  width: 100%;
  justify-content: center;
  align-items: center;

  .empty-image {
    width: 24px;
    height: 24px;
    font-size: 16px;
    background-image: url('~~/assets/images/filterSVG.png');
    background-size: 100%;
    background-repeat: no-repeat;
  }
}
</style>
