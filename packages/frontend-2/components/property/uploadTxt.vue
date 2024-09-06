<template>
  <ElDialog v-model="visible" width="1000" title="导入共享参数文件" class="dialog">
    <div class="page-content">
      <div class="tips" v-if="tipVisible">
        <label>
          <ElIcon class="icon">
            <InfoFilled />
          </ElIcon>
          完善信息后导入属性字典，至少需要【revit参数组】【单位】【Category】信息，属性才可用
        </label>
        <ElButton @click="tipVisible = false" type="text" icon="Close"></ElButton>
      </div>
      <div class="operation">
        <div class="left">
          <ElButton icon="Edit" @click="openBatchEditParam" size="default">
            批量定义参数
          </ElButton>
          <ElButton icon="Document" @click="exportData" size="default">导出</ElButton>
          <ElButton @click="batchEditParams" size="default">
            <template #default>
              <span class="icon iconfont icon-wenjian-daoru"></span>
              <span style="margin-left: 6px">导入</span>
            </template>
          </ElButton>
          <ElButton icon="CirclePlus" @click="openBatchEditParam" size="default">
            添加属性
          </ElButton>
        </div>
        <div class="right">
          <ElInput
            v-model="keyword"
            size="default"
            :prefix-icon="Search"
            placeholder="搜索内容"
          ></ElInput>
        </div>
      </div>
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
  <PropertyBatchEditParams
    ref="batchEditParamsRef"
    @saveSuccess="openBatchEditParam"
  ></PropertyBatchEditParams>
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
import { InfoFilled, Search } from '@element-plus/icons-vue'
import { exportExcel } from '~~/components/Mine/excel'

const appStore = useAppStore()
const tipVisible = ref<boolean>(true)
const visible = ref<boolean>(false)
const keyword = ref<string>('')
const tableData = ref<Array<any>>([])
const batchEditParamsRef = ref()

const exportData = async () => {
  const columns = [
    { header: 'EBS分解编码', key: 'ebsCode' },
    { header: '层级', key: 'ebsLv' },
    { header: '名称', key: 'ebsName' },
    { header: '描述', key: 'detail' }
  ]
  const file = await exportExcel(columns, tableData.value)
  const url = URL.createObjectURL(file)
  const aLink = document.createElement('a')
  aLink.setAttribute('download', '导出结果' + '.xlsx')
  aLink.setAttribute('href', url)
  document.body.appendChild(aLink)
  aLink.click()
  document.body.removeChild(aLink)
  URL.revokeObjectURL(url)
}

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

const batchEditParams = () => {}

const openBatchEditParam = (params) => {
  batchEditParamsRef.value.open()
}

watch(
  () => visible.value,
  (newVal) => {
    tipVisible.value = true
  }
)

defineExpose({ open, close })
</script>
<style scoped lang="scss">
.page-content {
  .tips {
    display: flex;
    justify-content: space-between;
  }

  .operation {
    display: flex;
    justify-content: space-between;
    margin: 12px 0;
  }
}
</style>
