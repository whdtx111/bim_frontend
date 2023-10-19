<template>
  <div class="h-full px-2 bg-white">
    <div class="h-6 flex p-2 bg-white">
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Tickets /></ElIcon>
        <span class="text-xs">数据视图</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Hide /></ElIcon>
        <span class="text-xs">显示/隐藏</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Filter /></ElIcon>
        <span class="text-xs">筛选</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Memo /></ElIcon>
        <span class="text-xs">分类成组</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><BrushFilled /></ElIcon>
        <span class="text-xs">着色</span>
      </div>
      <div class="mr-10 flex items-center cursor-pointer">
        <ElIcon><Download /></ElIcon>
        <span class="text-xs">导入模板</span>
      </div>
    </div>
    <ElAutoResizer style="height: 200px">
      <template #default="{ height, width }">
        <ElTableV2
          :columns="columns"
          :data="data"
          :width="width"
          :height="height"
          fixed
          :header-height="28"
          :row-height="24"
          header-class="text-xs"
          cache="10"
          :border="true"
        >
          <template #header-cell="scope">
            <div class="flex items-center">
              <span class="mr-1">{{ scope.column.title }}</span>
              <el-popover
                placement="top"
                :width="300"
                trigger="click"
                v-model:visible="visible[scope.column.dataKey]"
              >
                <template #reference>
                  <ElIcon class="cursor-pointer"><Filter /></ElIcon>
                </template>
                <el-form
                  ref="formRef"
                  :model="form[scope.column.dataKey]"
                  label-width="80px"
                >
                  <el-form-item label="排序方式：">
                    <el-radio-group v-model="form[scope.column.dataKey].sortType">
                      <el-radio label="1">升序</el-radio>
                      <el-radio label="2">降序</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="过滤属性：">
                    <el-input v-model="form[scope.column.dataKey].keyword" />
                  </el-form-item>
                  <el-form-item>
                    <el-button
                      type="primary"
                      @click="onSubmit(formRef, scope.column.dataKey)"
                    >
                      确定
                    </el-button>
                    <el-button @click="visible[scope.column.dataKey] = false">
                      取消
                    </el-button>
                  </el-form-item>
                </el-form>
              </el-popover>
            </div>
          </template>
        </ElTableV2>
      </template>
    </ElAutoResizer>
  </div>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'

const formRef = ref<FormInstance>()
let form = ref([]) as any
let data = ref([]) as any
let visible = ref([]) as any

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
// 计算宽度
const calcWidth = (str: any) => {
  let flexWidth = 0
  for (const char of str) {
    if ((char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z')) {
      // 如果是英文字符，为字符分配8个单位宽度
      flexWidth += 10
    } else if (char >= '\u4e00' && char <= '\u9fa5') {
      // 如果是中文字符，为字符分配20个单位宽度
      flexWidth += 20
    } else {
      // 其他种类字符，为字符分配5个单位宽度
      flexWidth += 5
    }
  }
  if (flexWidth < 70) {
    // 设置最小宽度
    flexWidth = 70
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

watch(
  () => tableData.filterHeader,
  (newVal) => {
    data.value = newVal.length > 0 ? tableData.tableList : []
    // if (newVal > oldVal) unfold.value = true
    // else if (newVal <= props.depth) unfold.value = false
  }
)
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
  if (!formEl) return
  await formEl.validate((valid) => {
    if (valid) {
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
    } else {
      ElMessage({
        message: '提交异常',
        type: 'warning'
      })
      return false
    }
  })
}
</script>

<style scoped>
:deep() {
  .el-input__inner {
    box-shadow: none;
  }
}
</style>
