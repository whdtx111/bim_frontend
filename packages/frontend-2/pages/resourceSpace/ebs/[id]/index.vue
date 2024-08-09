<template>
  <div class="ebs-content">
    <div class="header">
      <ElPageHeader
        @back="goBack"
        :title="`单位工程名称：${ebsItem.projectName}`"
      ></ElPageHeader>
      <div class="ebs-detail">
        <div class="detail">
          <span v-for="item in detailKeys">
            {{ `${item.label}：${ebsItem[item.key as keyof EbsItem] || '/'}` }}
          </span>
        </div>
        <div class="operation">
          <ElButton icon="Document" @click="exportExcel" size="default">导出</ElButton>
          <ElButton icon="Operation" @click="mapping" size="default">
            字段关系映射
          </ElButton>
          <ElButton icon="check" @click="publish" type="primary" size="default">
            发布
          </ElButton>
        </div>
      </div>
    </div>
    <div class="body">
      <div class="operation">
        <label>编辑工具</label>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton @click="addItem" icon="CirclePlus" size="default">新增</ElButton>
        <ElButton
          @click="addChildrenItem"
          icon="CirclePlus"
          size="default"
          :disabled="!currentRow"
        >
          下级新增
        </ElButton>
      </div>
      <ElTable
        :data="tableData"
        @current-change="handleCurrentChange"
        highlight-current-row
        row-key="code"
        default-expand-all
      >
        <ElTableColumn label="编码" width="360">
          <template #default="scope">
            <ElInput
              v-model="scope.row.code"
              size="default"
              style="width: 180px"
              maxlength="30"
              @blur="checkDuplicate(scope.row.code)"
            ></ElInput>
          </template>
        </ElTableColumn>
        <ElTableColumn label="名称">
          <template #default="scope">
            <ElInput v-model="scope.row.name" size="default"></ElInput>
          </template>
        </ElTableColumn>
        <ElTableColumn label="层级">
          <template #default="scope">
            {{ scope.row.level }}
          </template>
        </ElTableColumn>
        <ElTableColumn label="描述">
          <template #default="scope">
            <ElInput v-model="scope.row.decription" size="default"></ElInput>
          </template>
        </ElTableColumn>
        <ElTableColumn label="状态" prop="status">
          <template #default="scope">
            <ElTag :type="scope.row.status === 1 ? 'primary' : 'info'">
              {{ scope.row.status === 1 ? '已发布' : '待发布' }}
            </ElTag>
          </template>
        </ElTableColumn>
      </ElTable>
    </div>
  </div>
  <ElDialog v-model="visible"></ElDialog>
</template>
<script setup lang="ts">
import {
  ElPageHeader,
  ElButton,
  ElTableColumn,
  ElTable,
  ElTag,
  ElDivider
} from 'element-plus'
interface EbsItem {
  projectName: string
  code: string
  sort: string
  auth: string
  status: string
  source: string
  creator?: string
  remark?: string
}

interface rule {
  code: string
  name: string
  level: number
  decription: string
  status: 0 | 1
  children?: Array<rule>
}

const route = useRoute()
let currentRow = ref()
const tableData = reactive<Array<rule>>([
  {
    code: 'GL001',
    name: '固件',
    level: 1,
    decription: '',
    status: 0
  }
])
const ebsId = computed(() => route.params.id as string)
const ebsItem: EbsItem = {
  projectName: '',
  code: '',
  sort: '',
  auth: '',
  status: '',
  source: '',
  creator: ''
}
const goBack = () => {}
const visible = ref<boolean>(false)
const exportExcel = () => {}
const mapping = () => {}
const handleCurrentChange = (val: rule | undefined) => {
  currentRow.value = val
}
const publish = () => {}
const detailKeys = [
  { label: '编码', key: 'code' },
  { label: '状态', key: 'status' },
  { label: '分类', key: 'sort' },
  { label: '创建人', key: 'creator' },
  { label: '备注', key: 'remark' }
]

const getDetail = () => {}
const addItem = () => {
  tableData.push({
    code: '',
    name: '',
    level: 1,
    decription: '',
    status: 0
  })
}
const addChildrenItem = () => {
  if (currentRow.value?.children) {
    currentRow.value.children.push({
      code: '',
      name: '',
      level: currentRow.value.level + 1,
      decription: '',
      status: 0
    })
  } else {
    ;(currentRow.value as rule).children = [
      {
        code: '',
        name: '固件',
        level: currentRow.value.level + 1,
        decription: '',
        status: 0
      }
    ]
  }
}
const checkDuplicate = (val: string) => {
  if (val.trim().length === 0) {
  }
}
onMounted(() => {})
</script>
<style lang="scss" scoped>
.ebs-content {
  width: 100%;
  height: 100%;
  background: #fff;
  padding: 12px;
  .header {
    .ebs-detail {
      display: flex;
      justify-content: space-between;
    }
  }

  .body {
    .operation {
      display: flex;
    }
  }
}
</style>
