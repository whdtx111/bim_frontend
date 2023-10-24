<template>
  <div class="h-full px-2 bg-white">
    <div class="h-6 flex p-2 bg-white">
      <div class="mr-10 flex items-center cursor-pointer hover:text-primary">
        <ElIcon><Tickets /></ElIcon>
        <span class="text-xs">数据视图</span>
      </div>
      <div
        :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${
          showSelect ? 'text-primary' : ''
        }`"
        @click="clickSelect"
      >
        <el-icon v-if="showSelect"><View /></el-icon>
        <el-icon v-else><Hide /></el-icon>
        <span class="text-xs">显示/隐藏</span>
      </div>
      <div
        :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${
          showScreen ? 'text-primary' : ''
        }`"
        @click="clickScreen"
      >
        <ElIcon><Filter /></ElIcon>
        <span class="text-xs">筛选</span>
      </div>
      <div
        :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${
          showClass ? 'text-primary' : ''
        }`"
        @click="clickClass"
      >
        <ElIcon><Memo /></ElIcon>
        <span class="text-xs">分类成组</span>
      </div>
      <div
        :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${
          showTint ? 'text-primary' : ''
        }`"
        @click="setModelColoer"
      >
        <ElIcon><BrushFilled /></ElIcon>
        <span class="text-xs">着色</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer hover:text-primary">
        <ElIcon><Download /></ElIcon>
        <span class="text-xs">导入模板</span>
      </div>
    </div>
    <ElAutoResizer style="height: 200px">
      <template #default="{ height, width }">
        <el-table
          ref="multipleTable"
          :data="data"
          style="width: 100%"
          :height="height"
          fixed
          :header-height="28"
          cache="10"
          :border="true"
          size="small"
          :show-overflow-tooltip="true"
          :row-key="getRowKeys"
          @select="handleSelectionChange"
          @select-all="handleAllSelectionChange"
        >
          <el-table-column
            v-if="showSelect && columns && columns.length > 0"
            type="selection"
            width="55"
          />
          <el-table-column
            v-if="columns && columns.length > 0"
            prop="id"
            width="220"
            label="ID"
          />
          <el-table-column
            v-for="(item, index) in columns"
            :prop="item.key"
            :width="item.width"
          >
            <template #header>
              <div class="flex items-center">
                <span class="mr-1">{{ item.title }}</span>
                <el-popover
                  placement="top"
                  :width="300"
                  trigger="click"
                  v-model:visible="visible[item.dataKey]"
                  v-show="showScreen"
                >
                  <template #reference>
                    <ElIcon
                      class="cursor-pointer hover:text-primary"
                    >
                      <Filter />
                    </ElIcon>
                  </template>
                  <el-form
                    ref="formRef"
                    :model="form[item.dataKey]"
                    label-width="80px"
                  >
                    <el-form-item label="排序方式：">
                      <el-radio-group v-model="form[item.dataKey].sortType">
                        <el-radio label="1">升序</el-radio>
                        <el-radio label="2">降序</el-radio>
                      </el-radio-group>
                    </el-form-item>
                    <el-form-item label="过滤属性：">
                      <el-input v-model="form[item.dataKey].keyword" />
                    </el-form-item>
                    <el-form-item>
                      <el-button
                        type="primary"
                        @click="onSubmit(formRef, item.dataKey)"
                      >
                        确定
                      </el-button>
                      <el-button @click="visible[item.dataKey] = false">取消</el-button>
                    </el-form-item>
                  </el-form>
                </el-popover>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showTint && columns && columns.length > 0"
            width="60"
            label="着色"
            fixed="right"
          >
            <template #default="scope">
              <el-color-picker
                v-model="columnColor[scope.row.id]"
                @change="(value:string, row:any)=>colorChange(value, scope)"
              />
            </template>
          </el-table-column>
        </el-table>
      </template>
    </ElAutoResizer>
    <!-- 分类成组弹窗 -->
    <DialogClassDialog  v-model:visible="showClass"/>
  </div>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'

const { instance } = useInjectedViewer()
const {
  viewer: { instance: instanceState }
} = useInjectedViewerState()
const { hideObjects, showObjects } = useFilterUtilities()
const formRef = ref<FormInstance>()
let form = ref([]) as any
let data = ref([]) as any
let visible = ref([]) as any
let showSelect = ref(false)
let showTint = ref(false)
let showScreen = ref(false)
let showClass= ref(false)

//用户数据反显(默认选中）
const multipleTable = ref()
let columnColor = ref([]) as any

interface columnsRow {
  title: string
  key: string
  dataKey: string
  width: number
}
const tableData = useModelTableData().value as {
  filterHeader: { name: string; value: string }[]
  tableList: any
}

watch(
  () => data.value,
  () => {
    reserveSelection()
  },
  { deep: true }
)

watch(
  () => tableData.filterHeader,
  (newVal) => {
    data.value = newVal.length > 0 ? tableData.tableList : []
  }
)

// 筛选按钮
const clickScreen = () => {
  showScreen.value = !showScreen.value
}
// 分类成组
const clickClass = () => {
  showClass.value = !showClass.value
  
}

// 显示隐藏
const clickSelect = () => {
  showSelect.value = !showSelect.value
}
// 着色
const setModelColoer = async () => {
  showTint.value = !showTint.value
}
const colorChange = (value: string, scope: any) => {
  if (value) {
    // 实例所有节点
    const objectIds = [scope.row.id]
    instance.setUserObjectColors([{ objectIds, color: value }])
    instanceState.zoom(objectIds)
  }
}

// 手动单选 设置选中状态
const reserveSelection = () => {
  if (data.value.length !== 0) {
    data.value.forEach((item: any) => {
      setTimeout(() => {
        multipleTable.value.toggleRowSelection(item, true) //让页面显示选中的数据
      }, 0)
    })
  }
}
// 手动全选
const handleSelectionChange = (val: any, row: any) => {
  // true 为选中  false 为取消选中
  const isInObject = val.some((item: any) => {
    return item.id === row.id
  })
  if (isInObject) {
    showObjects([row.id])
  } else {
    hideObjects([row.id])
  }
}

const handleAllSelectionChange = (val: any) => {
  const arr = val.map((item: any) => {
    return item.id
  })
  const dataList = data.value.map((item: any) => {
    return item.id
  })
  // 全选
  if (arr.length > 0) {
    showObjects(dataList)
  } else {
    //全不选
    hideObjects(dataList)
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
  return flexWidth
}

const columns = computed(() => {
  return tableData.filterHeader.map((item: any) => {
    // 每次Header改变时都重新计算form
    form.value[item.value] = {
      sortType: '',
      keyword: ''
    }
    return {
      title: item.name,
      key: item.value,
      dataKey: item.value,
      width: calcWidth(item.name)
    }
  })
})
// const data = computed(() => {
//   return tableData.filterHeader.length > 0 ? tableData.tableList : []
// })

//指定key值,数据更新之后保留之前选中的数据
const getRowKeys = (row: any) => {
  return row.id
}

const onSort = (dataKey: string, existsList: any) => {
  return existsList.slice().sort(function (a, b) {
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
      return parseFloat(B) - parseFloat(A)
    }

    // 默认情况下，按照字典顺序排序
    return A.localeCompare(B)
  })
}

const isNonEmptyString = (str: string) => {
  return str && str.trim().length > 0
}

// 过滤弹窗提交
const onSubmit = async (formEl: FormInstance | undefined, dataKey: string) => {
  // if (!formEl) return
  // 点击提交时 过滤
  const { sortType, keyword } = form.value[dataKey]
  if (!sortType && !isNonEmptyString(keyword)) {
    ElMessage({
      message: '请至少选择一种条件筛选',
      type: 'warning'
    })
    return
  }
  let existsList = tableData.tableList
  if (isNonEmptyString(keyword)) {
    // 全局检索
    // existsList = existsList.slice().filter((item: any) => {
    //   const arrValues = Object.values(item)
    //   console.log('arrValues', arrValues,  arrValues.includes(keyword))
    //   return arrValues.includes(keyword)
    // })
    // 单个key检索
    existsList = existsList.slice().filter((item: any) => {
      const str = item[dataKey]
      return str ? str.includes(keyword) : false
    })
  }
  // 当没有选择排序方式时直接返回
  if (!sortType) {
    data.value = existsList
    return
  }
  // 升序/降序
  if (sortType === '1') {
    data.value = onSort(dataKey, existsList)
  } else {
    data.value = onSort(dataKey, existsList).reverse()
  }
  visible.value[dataKey] = false
}
</script>

<style scoped>
@import '~~/assets/css/public.css';
</style>
