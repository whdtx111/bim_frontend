<template>
  <div class="h-full">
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
              <el-popover placement="top" :width="400" trigger="click">
                <template #reference>
                  <ElIcon class="cursor-pointer"><Filter /></ElIcon>
                </template>
                <el-form
                  ref="formRef"
                  :model="form[scope.column.dataKey]"
                  label-width="120px"
                >
                  <el-form-item label="排序方式">
                    <el-radio-group v-model="form[scope.column.dataKey].sortType">
                      <el-radio label="1">升序</el-radio>
                      <el-radio label="2">降序</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="过滤属性">
                    <el-input v-model="form[scope.column.dataKey].desc" />
                  </el-form-item>
                  <el-form-item>
                    <el-button
                      type="primary"
                      @click="onSubmit(formRef, scope.column.dataKey)"
                    >
                      确定
                    </el-button>
                    <el-button>取消</el-button>
                  </el-form-item>
                </el-form>
              </el-popover>
            </div>
          </template>
        </ElTableV2>
        >
      </template>
    </ElAutoResizer>
  </div>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import type { SortBy } from 'element-plus'
import { reactive } from 'vue'

const formRef = ref<FormInstance>()
let form = ref([]) as any
let data = ref([]) as any
// do not use same name with ref
// const form = reactive({
//   resource: '',
//   desc: ''
// })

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
      desc: ''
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
const isEmpty = (value: any) => {
  return value === undefined && value === '' && value === null
}
const onSort = (dataKey: string) => {
  const { sortType } = form.value[dataKey]
  return tableData.tableList.slice().sort(function (a, b) {
    console.log(a[dataKey], b[dataKey], sortType)
    if (a[dataKey] < b[dataKey]) return sortType === '1' ? -1 : 1
    if (a[dataKey] > b[dataKey]) return sortType === '1' ? 1 : -1
    return 0
    
  //   const A = a[dataKey]
  //   const B = b[dataKey]
  //    // 如果a或b的name或age为空，放在最后
  // if (A === "" || A === null || B === "" || B === null) {
  //   return 1;
  // }
  //   // 如果a或b为空，放在最后
  //   if (isEmpty(A) || isEmpty(B)) {
  //     return isEmpty(A) && isEmpty(B) ? 0 : 1
  //   }

  //   // 按姓名排序
  //   console.log(A,B);
    
  //   return A.localeCompare(B)
    // return a[dataKey] - b[dataKey];
  })
}
const onSubmit = async (formEl: FormInstance | undefined, dataKey: string) => {
  if (!formEl) return
  await formEl.validate((valid) => {
    if (valid) {
      console.log(form)
      // 点击提交时 过滤
      // tableData.tableList.value =
      console.log(onSort(dataKey), dataKey)
      data.value = onSort(dataKey)
      // data.value = tableData.tableList.filter(() => {
      //   return
      // })
    } else {
      console.log('提交异常')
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
