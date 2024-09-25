<template>
  <ElDialog v-model="visible" width="1200" title="导入共享参数文件" class="dialog">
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
          <ElButton
            icon="Edit"
            @click="openBatchEditParam"
            size="default"
            :disabled="multipleSelection.length < 1"
          >
            批量定义参数
          </ElButton>
          <ElUpload
            action="/wbe/sp/library/uploadrevitParametersByTxt.do"
            :limit="1"
            ref="upload"
            accept=".txt,"
            :showFileList="false"
            :on-success="uploadTxt"
          >
            <ElButton size="default" style="margin-left: 12px">
              <template #default>
                <span class="icon iconfont icon-wenjian-daoru"></span>
                <span style="margin-left: 6px">导入</span>
              </template>
            </ElButton>
          </ElUpload>
        </div>
        <div class="right">
          <!-- <ElInput
            v-model="keyword"
            size="default"
            :prefix-icon="Search"
            placeholder="搜索内容"
          ></ElInput> -->
        </div>
      </div>
      <div class="table">
        <ElTable
          :data="tableData"
          height="400"
          @selection-change="handleSelectionChange"
        >
          <ElTableColumn type="selection" width="55"></ElTableColumn>
          <ElTableColumn label="名称" width="180" prop="name"></ElTableColumn>
          <ElTableColumn label="数据类型" width="110" prop="dataType">
            <template #default="scope">
              <ElSelect
                size="default"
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
                size="default"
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
          <ElTableColumn label="描述" width="180" prop="detail">
            <template #default="scope">
              <ElInput v-model="scope.row.detail" size="default"></ElInput>
            </template>
          </ElTableColumn>
          <ElTableColumn width="110" prop="revitParameters">
            <template #header>
              <div>
                Revit参数组
                <span style="color: red">*</span>
              </div>
            </template>
            <template #default="scope">
              <ElSelect
                size="default"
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
            <template #header>
              <div>
                单位
                <span style="color: red">*</span>
              </div>
            </template>
            <template #default="scope">
              <ElSelect
                size="default"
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
          <ElTableColumn label="专业分类" width="110" prop="type">
            <template #default="scope">
              <ElSelect
                size="default"
                v-model="scope.row.type"
                placeholder="选择专业分类"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.type"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="业务参数组" width="110" prop="parameters">
            <template #default="scope">
              <ElSelect
                size="default"
                v-model="scope.row.parameters"
                placeholder="选择业务参数组"
                clearable
                filterable
              >
                <ElOption
                  v-for="{ value, label } in select.parameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="category" width="160" prop="category">
            <template #header>
              <div>
                Category
                <span style="color: red">*</span>
              </div>
            </template>
            <template #default="scope">
              <ElSelect
                v-model="scope.row.category"
                multiple
                size="default"
                collapse-tags
                collapse-tags-tooltip
                :max-collapse-tags="1"
              >
                <ElOption
                  v-for="{ nameCh, nameEn } in categoryList"
                  :value="nameEn"
                  :label="nameCh"
                  clearable
                  filterable
                ></ElOption>
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn fixed="right" label="操作" width="60">
            <template #default="scope">
              <ElButton
                primary
                type="danger"
                link
                @click="() => tableData.splice(scope.$index, 1)"
              >
                删除
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" type="primary" @click="submit">导入</ElButton>
      </div>
    </template>
  </ElDialog>
  <PropertyBatchEditParams
    ref="batchEditParamsRef"
    @saveSuccess="changeCheckedRows"
  ></PropertyBatchEditParams>
</template>

<script lang="ts" setup>
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

import {
  ElDialog,
  ElButton,
  ElSelect,
  ElInput,
  ElTable,
  ElTableColumn,
  UploadInstance,
  ElBadge
} from 'element-plus'
import { InfoFilled, Search } from '@element-plus/icons-vue'
import { addProperties } from '~~/lib/auth/services/property'
import { exportExcel } from '~~/components/Mine/excel'
import { getCatorogyList } from '~~/lib/auth/services/ebs'
import type { EbsItem, Category } from '~~/lib/auth/services/ebs'

const appStore = useAppStore()
const tipVisible = ref<boolean>(true)
const visible = ref<boolean>(false)
const keyword = ref<string>('')
const tableData = ref<Array<any>>([])
const batchEditParamsRef = ref()
const { activeUser } = useActiveUser()
const categoryList = ref<Array<Category>>([])

const upload = ref<UploadInstance>()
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

onMounted(async () => {
  const data = await getCatorogyList()
  categoryList.value = data
})

const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    group: [{ value: 'revit', label: 'Revit' }]
  }
})
const dataTypeMap = {
  text: '文字',
  integer: '整数',
  number: '数值',
  url: 'URL',
  yesno: '是/否',
  moment: '时间'
}
const open = (data: Array<any>) => {
  tableData.value = data.map((item) => {
    const {
      datatype,
      createUser,
      createTime,
      updateUser,
      updateTime,
      status,
      isDeleted,
      ...other
    } = item
    return {
      name: '',
      units: '',
      detail: '',
      dataType: '',
      type: '',
      parameterType: '',
      lod: '',
      parameters: '',
      revitParameters: '',
      group: 'revit',
      groupSearch: '',
      ...other,
      dataType: dataTypeMap[datatype.toLowerCase()]
    }
  })
  visible.value = true
}
const multipleSelection = ref<any[]>([])
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val
}

const close = () => {
  visible.value = false
}

const handleAddEnValues = (field: string, rowData) => {
  const { dictSelectMap, dictSelect } = appStore as any
  if (dictSelectMap[field] !== field) {
    const valueEn = dictSelect[field].find(
      (item: any) => item.value === rowData[field]
    )?.valueEn
    rowData[dictSelectMap[field]] = valueEn
  }
}

const uploadTxt = (e) => {
  const newData = e.data.map((item) => {
    const {
      datatype,
      createUser,
      createTime,
      updateUser,
      updateTime,
      status,
      isDeleted,
      ...other
    } = item
    return {
      ...other,
      dataType: dataTypeMap[datatype.toLowerCase()]
    }
  })
  tableData.value = [...tableData.value, ...newData]
  upload.value!.clearFiles()
}

const batchEditParams = () => {}

const openBatchEditParam = () => {
  batchEditParamsRef.value.open()
}

const changeCheckedRows = (params: any) => {
  console.log(params)
  const { key, value } = params.value
  multipleSelection.value.forEach((item) => {
    item[key] = value
  })
  batchEditParamsRef.value.close()
}

const emit = defineEmits<{
  (e: 'createSuccess'): void
}>()

const submit = async () => {
  const valid = tableData.value.every((item) => {
    return item.revitParameters && item.units && item.category
  })
  if (!valid) {
    ElMessage({
      type: 'error',
      message: '至少需要【revit参数组】【单位】【Category】信息!'
    })
    return
  }
  const arr = tableData.value.map((item) => {
    handleAddEnValues('dataType', item)
    handleAddEnValues('revitParameters', item)
    const { category } = item
    item.modifyUser = activeUser.value.name
    item.category = category.join(',')
    return item
  })
  const res = await addProperties(arr)
  if (res) {
    emit('createSuccess')
    visible.value = false
  }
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

    .left {
      display: flex;
    }
  }
}
</style>
