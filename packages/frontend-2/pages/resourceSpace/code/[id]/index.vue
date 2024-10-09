<template>
  <div class="ebs-content">
    <div class="header">
      <div class="back">
        <ElIcon style="font-size: 28px" @click="goBack"><Back /></ElIcon>
        <label class="label">{{ codeDetail.name }}</label>
      </div>
      <div class="ebs-detail">
        <div class="detail">
          <span v-for="item in detailKeys" style="margin-right: 24px">
            {{ `${item.label}：${codeDetail[item.key as keyof ClassifyCode] || '/'}` }}
          </span>
        </div>
        <div class="operation">
          <ElButton @click="downLoad" size="default">
            <template #default>
              <span class="icon iconfont icon-daoru"></span>
              <span style="margin-left: 6px">导出</span>
            </template>
          </ElButton>
          <ElButton icon="Position" @click="publishAll" type="primary" size="default">
            发布
          </ElButton>
        </div>
      </div>
    </div>
    <div class="body">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTable
            :data="tableData"
            @row-click="handleCurrentChange"
            highlight-current-row
            ref="tableRef"
            size="default"
            row-key="id"
            :max-height="height"
            default-expand-all
            class="table-shadow"
          >
            <template #empty="scope">
              <ElEmpty detail="还没有EBS字典数据">
                <ElButton icon="CirclePlus" size="default" @click="openFormPage">
                  手动创建
                </ElButton>
                <ElButton
                  icon="Document"
                  size="default"
                  type="primary"
                  @click="openUpload"
                >
                  导入Excel文件
                </ElButton>
              </ElEmpty>
            </template>
            <ElTableColumn label="编码" width="320">
              <template #default="scope">
                <ElInput
                  v-model="scope.row.ebsCode"
                  @blur="publishOrUpdateRow(scope.row)"
                  v-if="editMode"
                  size="default"
                  style="width: 180px"
                  maxlength="30"
                ></ElInput>
                <span v-else>{{ scope.row.ebsCode }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="名称" width="400">
              <template #default="scope">
                <ElInput
                  v-model="scope.row.ebsName"
                  @blur="publishOrUpdateRow(scope.row)"
                  size="default"
                  v-if="editMode"
                ></ElInput>
                <span v-else>{{ scope.row.ebsName }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="层级" width="150">
              <template #default="scope">
                {{ scope.row.ebsLv }}
              </template>
            </ElTableColumn>
            <ElTableColumn label="描述">
              <template #default="scope">
                <ElInput
                  v-model="scope.row.detail"
                  @blur="publishOrUpdateRow(scope.row)"
                  placeholder="输入描述，非必填"
                  size="default"
                  v-if="editMode"
                ></ElInput>
                <span v-else>{{ scope.row.detail }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn label="状态" prop="ebsStatus" width="150">
              <template #default="scope">
                <ElTag :type="scope.row.ebsStatus === 1 ? 'primary' : 'info'">
                  {{ scope.row.ebsStatus === 1 ? '已发布' : '待发布' }}
                </ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="操作" width="150">
              <template #default="scope">
                <ElPopconfirm
                  width="220"
                  confirm-button-text="确认"
                  cancel-button-text="取消"
                  icon="InfoFilled"
                  icon-color="#626AEF"
                  title="是否确认删除？"
                  @confirm="deleteRule(scope.row)"
                >
                  >
                  <template #reference>
                    <ElButton primary type="danger" link>删除</ElButton>
                  </template>
                </ElPopconfirm>
              </template>
            </ElTableColumn>
          </ElTable>
        </template>
      </ElAutoResizer>
    </div>
    <ClientOnly>
      <ElDialog
        v-model="tabFormVisible"
        :title="targetTabDetail.id ? '编辑表单' : '创建新表单'"
        width="400"
      >
        <ElForm :model="targetTabDetail">
          <ElFormItem label="标题" prop="title">
            <ElInput v-model="targetTabDetail.title" />
          </ElFormItem>
          <ElFormItem label="版本" prop="version">
            <ElInput v-model="targetTabDetail.version" />
          </ElFormItem>
          <ElFormItem label="详情" prop="detail">
            <ElInput v-model="targetTabDetail.detail" type="textarea" />
          </ElFormItem>
        </ElForm>
      </ElDialog>
    </ClientOnly>
    <ClientOnly>
      <ElDialog
        v-model="uploadVisible"
        title="导入Excel文件"
        width="800"
        class="dialog"
      >
        <div class="upload-content">
          <label class="title">1.下载模板</label>
          <label class="tips">在本地文件中，按照模板提示完善模版数据信息</label>
          <br />
          <ElButton icon="Download" size="default">下载模板</ElButton>
          <br />
          <br />
          <label class="title">2.上传填写完的Excel模版</label>
          <br />
          <ElUpload
            class="upload-demo"
            ref="uploadRef"
            :auto-upload="false"
            drag
            :limit="1"
            accept=".xls, .xlsx,"
            :http-request="handleFilesChange"
          >
            <ElIcon class="el-icon--upload" size="64">
              <UploadFilled style="font-size: 64px; color: #499df2" />
            </ElIcon>
            <div class="el-upload__text title">
              点击
              <em style="font-size: 16px">上传</em>
              或拖拽文件到此区域上传
            </div>
            <span class="tips">支持XLS、XLSX格式，仅可上传 1 个文件</span>
          </ElUpload>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <ElButton @click="uploadVisible = false" size="default">取消</ElButton>
            <ElButton type="primary" @click="uploadExcel" size="default">导入</ElButton>
          </div>
        </template>
      </ElDialog>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
import { ClassifyCode } from '~~/lib/auth/services/codeSys'
import '~/assets/css/common.scss'
import { TableInstance, UploadInstance } from 'element-plus'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'

interface TabDetail {
  title: string
  version: string
  detail?: string
  id?: string
}

interface rule {
  pid: string
  code: string
  name: string
  editMode: boolean
  children?: Array<rule>
  id?: string
}

const detailKeys = [
  { label: '版本', key: 'version' },
  { label: '状态', key: 'status' },
  { label: '创建人', key: 'modifyUser' },
  { label: '备注', key: 'detail' }
]
const uploadVisible = ref<boolean>(false)
const uploadRef = ref<UploadInstance>()
const tableRef = ref<TableInstance>()

const uploadExcel = () => {
  uploadRef.value?.submit()
}
const route = useRoute()
const tabFormVisible = ref<boolean>(false)
const targetTabDetail = reactive<TabDetail>({
  title: '',
  version: '',
  detail: '',
  id: ''
})
const codeId = computed(() => route.params.id as string)
const currentRow = ref()

const tabList = ref<Array<TabDetail>>([])

const handleCurrentChange = (val: rule | undefined) => {
  setTimeout(() => {
    tableRef.value?.setCurrentRow(val)
    currentRow.value = val
  })
}
const resetTabDetail = () => {
  for (const key in targetTabDetail) {
    targetTabDetail[key] = ''
  }
}

const openUpload = () => {
  uploadVisible.value = true
}

const handleFilesChange = async (file: any) => {
  // 单独处理rvt文件
  const formData = new FormData()
  formData.append('file', file.file)
  formData.append('ebsId', ebsId.value)
  fetch('/wbe/sp/backend/uploadEbs2.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
      uploadVisible.value = false
      loadTableData()
    }
  })
}

const openFormPage = () => {
  tabFormVisible.value = true
}

const newTab = () => {}

const upload = () => {}

const downLoad = () => {}

const publishAll = () => {}

const submitTabDetail = () => {}

const goBack = () => {}

const codeDetail = reactive<ClassifyCode>({
  name: '',
  id: '',
  version: '',
  modifyUser: '',
  auth: '',
  detail: '',
  status: '',
  user: '',
  isfinished: ''
})

const loadDetail = async () => {}

onMounted(() => {
  loadDetail()
})
</script>
<style scoped lang="scss">
.ebs-content {
  width: 100%;
  height: 100%;
  padding: 12px;
  .header {
    .back {
      cursor: pointer;
      display: flex;
      line-height: 32px;
      align-items: center;
      margin: 12px 0;
      label {
        margin-left: 8px;
        font-size: 24px;
        font-weight: 500;
        color: #1d2129;
      }
    }
    .ebs-detail {
      display: flex;
      justify-content: space-between;
      margin: 12px 0;

      .detail {
        line-height: 22px;

        span {
          font-size: 14px;
          font-weight: 500;
          color: #4e5969;
        }
      }
    }
  }

  .body {
    height: calc(100% - 116px);
    box-shadow: 0px 0px 12px 0px #0000001f;
    .operation {
      display: flex;
      padding: 12px 0 12px 12px;
      border-bottom: 1px solid var(---8, #d0d5dd);
      background: #fff;

      .el-button.is-link {
        color: var(---2, #101828);
      }

      .el-button.is-link.is-disabled {
        color: var(--el-button-disabled-text-color);
      }
    }
  }
}
</style>
