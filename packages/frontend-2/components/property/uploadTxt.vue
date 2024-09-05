<template>
  <ElDialog v-model="visible" width="800" title="导入共享参数文件" class="dialog">
    <div class="page-content">
      <div class="tips"></div>
      <div class="table">
        <ElTable :data="tableData" height="400">
          <ElTableColumn type="selection" width="55"></ElTableColumn>
          <ElTableColumn label="名称" width="110" prop="name"></ElTableColumn>
          <ElTableColumn label="数据类型" width="110" prop="dataType">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.dataType"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="参数类型" width="110" prop="parameterType">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.parameterType"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.parameterType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="描述" width="110" prop="detail">
            <template #default="scope">
              <ElInput v-model="scope.row.detail"></ElInput>
            </template>
          </ElTableColumn>
          <ElTableColumn label="Revit参数组" width="110" prop="revitParameters">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.revitParameters"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.revitParameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="单位" width="110" prop="units">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.units"
                placeholder="选择单位"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.units"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="数据类型" width="110" prop="dataType">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.dataType"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="数据类型" width="110" prop="dataType">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.dataType"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="数据类型" width="110" prop="dataType">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.dataType"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="数据类型" width="110" prop="dataType">
            <template #default="scope">
              <ElSelect
                v-model="scope.row.dataType"
                placeholder="选择数据类型"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </div>
  </ElDialog>
</template>

<script lang="ts" setup>
import { useAppStore } from '~/lib/core/helpers/pinia'
import {
  ElDialog,
  ElButton,
  ElSelect,
  ElInput,
  ElTable,
  ElTableColumn
} from 'element-plus'
const appStore = useAppStore()

const visible = ref<boolean>(false)
const tableData = ref<Array<any>>([])
const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    group: [{ value: 'revit', label: 'Revit' }]
  }
})
const open = (data: Array<any>) => {
  tableData.value = data
  visible.value = true
}

const close = () => {
  visible.value = false
}

defineExpose({ open, close })
</script>
<style scoped lang="scss">
.page-content {
}
</style>
