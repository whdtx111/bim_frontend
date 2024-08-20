<template>
  <div class="ebs-content">
    <div class="header">
      <ElPageHeader
        @back="goBack"
        :title="`单位工程名称：${ebsItem.ebsName}`"
      ></ElPageHeader>
      <div class="ebs-detail">
        <div class="detail">
          <span v-for="item in detailKeys">
            {{ `${item.label}：${ebsItem[item.key as keyof EbsItem] || '/'}` }}
          </span>
        </div>
        <div class="operation" v-if="editMode">
          <ElButton icon="Document" @click="exportExcel" size="default">导出</ElButton>
          <ElButton icon="Operation" @click="mapping" size="default">
            字段关系映射
          </ElButton>
          <ElButton icon="Notification" @click="openLevel" size="default">
            层级配置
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
        <template #empty="scope" v-if="editMode">
          <ElEmpty description="还没有EBS字典数据">
            <ElButton icon="CirclePlus" size="default" @click="addItem">
              手动创建
            </ElButton>
            <ElButton icon="Document" size="default" type="primary" @click="openUpload">
              导入Excel文件
            </ElButton>
          </ElEmpty>
        </template>
        <ElTableColumn label="编码" width="360">
          <template #default="scope">
            <ElInput
              v-model="scope.row.code"
              v-if="editMode"
              size="default"
              style="width: 180px"
              maxlength="30"
              @blur="checkDuplicate(scope.row.code)"
            ></ElInput>
            <span v-else>{{ scope.row.code }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="名称">
          <template #default="scope">
            <ElInput v-model="scope.row.name" size="default" v-if="editMode"></ElInput>
            <span v-else>{{ scope.row.name }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="层级">
          <template #default="scope">
            {{ scope.row.level }}
          </template>
        </ElTableColumn>
        <ElTableColumn label="描述">
          <template #default="scope">
            <ElInput
              v-model="scope.row.decription"
              size="default"
              v-if="editMode"
            ></ElInput>
            <span v-else>{{ scope.row.name }}</span>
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
    <ClientOnly>
      <ElDialog v-model="levelVisible" title="层级配置" width="600">
        <h4>根据项目配置层级结构，可编辑层级顺序，调整后请校对内容与层级匹配</h4>
        <!-- <draggable v-model="levelConfigList" item-key="level">
				<template #item="{ element }">
				<div class="drag-item">
					<label>{{ element.type }}</label>
				</div>
				</template>
			</draggable> -->
        <ElTable :data="levelConfigList">
          <ElTableColumn label="层级" prop="level"></ElTableColumn>
          <ElTableColumn label="层级" prop="type">
            <template #default="scope">
              <ElSelect v-model="scope.row.type" size="default">
                <ElOption
                  v-for="item in typeList"
                  :label="item.label"
                  :value="item.value"
                ></ElOption>
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作">
            <template #default="scope">
              <ElButton
                type="danger"
                size="default"
                icon="Delete"
                @click="deleteRow(scope.$index)"
              ></ElButton>
              <ElButton
                type="text"
                size="default"
                icon="Top"
                v-if="scope.$index !== 0"
                @click="upper(scope.$index)"
              ></ElButton>
              <ElButton
                type="text"
                size="default"
                icon="Bottom"
                v-if="scope.$index !== levelConfigList.length - 1"
                @click="downer(scope.$index)"
              ></ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
        <ElButton
          type="text"
          @click="addRow"
          :disabled="levelConfigList.length >= 5"
          icon="CirclePlus"
        >
          新增
        </ElButton>
      </ElDialog>
    </ClientOnly>
    <ClientOnly>
      <ElDialog v-model="uploadVisible" title="导入Excel文件" width="800">
        <div class="upload-content">
          <h4>1.下载模板</h4>
          <label>在本地文件中，按照模板提示完善模版数据信息</label>
          <br />
          <h4>2.上传填写完的Excel模版</h4>
          <ElUpload class="upload-demo" drag :limit="1" accept=".xls, .xlsx,">
            <ElIcon class="el-icon--upload"><UploadFilled /></ElIcon>
            <div class="el-upload__text">
              点击
              <em>上传</em>
              或拖拽文件到此区域上传
            </div>
            <br />
            <span>支持XLS、XLSX格式，仅可上传 1 个文件</span>
          </ElUpload>
        </div>
      </ElDialog>
    </ClientOnly>
  </div>
</template>
<script setup lang="ts">
import {
  ElPageHeader,
  ElButton,
  ElTableColumn,
  ElTable,
  ElTag,
  ElDivider,
  ElEmpty,
  ElUpload,
  ElIcon
} from 'element-plus'

import { getEbsDetail } from '~~/lib/auth/services/ebs'
import type { EbsItem } from '~~/lib/auth/services/ebs'
import draggable from 'vuedraggable'
interface rule {
  code: string
  name: string
  level: number
  decription: string
  status: 0 | 1
  children?: Array<rule>
}

interface levelConfig {
  level: number
  type: string
}

const route = useRoute()
const router = useRouter()
let currentRow = ref()
const editMode = ref<boolean>(false)
const tableData = reactive<Array<rule>>([])
const ebsId = computed(() => route.params.id as string)
const ebsItem: EbsItem = {
  ebsName: '',
  ebsCode: '',
  type: '',
  auth: '',
  status: '',
  source: '',
  modifyUser: '',
  detail: ''
}
const goBack = () => {
  router.replace('/resourceSpace/ebsDict/ebs')
}
const uploadVisible = ref<boolean>(false)
const levelVisible = ref<boolean>(false)
const levelConfigList = reactive<Array<levelConfig>>([
  { level: 1, type: '建筑' },
  { level: 2, type: '耗材' }
])
const exportExcel = () => {}
const mapping = () => {}
const handleCurrentChange = (val: rule | undefined) => {
  currentRow.value = val
}
const publish = () => {}
const detailKeys = [
  { label: '编码', key: 'ebsCode' },
  { label: '状态', key: 'status' },
  { label: '分类', key: 'type' },
  { label: '创建人', key: 'modifyUser' },
  { label: '备注', key: 'detail' }
]

const typeList = [
  { label: '分部', value: 'segment' },
  { label: '子分部', value: 'subsegment' },
  { label: '分项', value: 'subitem' },
  { label: '位置', value: 'position' },
  { label: '工序', value: 'process' }
]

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
onMounted(() => {
  const { isEdit } = route.query
  editMode.value = isEdit === 'true'
  //   if (!Number.isNaN(ebsId.value)) {
  //     const res = await getEbsDetail(Number(ebsId.value))
  //   }
})
const openUpload = () => {
  uploadVisible.value = true
}

const openLevel = () => {
  levelVisible.value = true
}

const upper = (index: number) => {
  const matchItem = levelConfigList[index]

  const matchItemType = matchItem.type
  const preItem = levelConfigList[index - 1]
  const preItemType = preItem.type
  levelConfigList[index].type = preItemType
  levelConfigList[index - 1].type = matchItemType
}
const downer = (index: number) => {
  const matchItem = levelConfigList[index]
  const matchItemType = matchItem.type
  const nextItem = levelConfigList[index + 1]
  const nextItemType = nextItem.type
  levelConfigList[index].type = nextItemType
  levelConfigList[index + 1].type = matchItemType
}
const deleteRow = (index: number) => {
  levelConfigList.splice(index, 1)
  levelConfigList.forEach((item, index) => {
    item.level = index + 1
  })
}
const addRow = () => {
  levelConfigList.push({ level: levelConfigList.length + 1, type: '' })
}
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

  .drag-item {
    cursor: all-scroll;

    display: flex;
  }
}
</style>
