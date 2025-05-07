<template>
  <div class="ebs-mgt">
    <section class="table-header">
      <div class="filter-area">
        <span>{{ `共${table.data.length}条` }}</span>
      </div>
      <div class="operation-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElDivider direction="vertical"></ElDivider>
          <ElFormItem label="状态">
            <ElSelect
              v-model="filterParams.status"
              placeholder="请选择"
              clearable
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
            >
              <ElOption
                v-for="{ value, label } in EbsStaus"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
        </ElForm>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton text icon="Filter" @click="loadTableData">筛选</ElButton>
        <ElButton icon="Plus" type="primary" size="default" @click="newCode">
          新增编码
        </ElButton>
      </div>
    </section>
    <section class="table-content table">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTable
            :data="table.data"
            ref="tableRef"
            :height="height"
            v-loading="table.loading"
          >
            <template #empty>
              <ElEmpty description="没有找到分类编码数据" />
            </template>
            <ElTableColumn prop="name" label="分类系统名称">
              <template #default="scope">
                <div class="code-content">
                  <svg class="icon svg-icon ebs-icon" aria-hidden="true">
                    <use xlink:href="#icon-file-code"></use>
                  </svg>
                  <span class="ebsName">{{ scope.row.name }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn prop="version" width="160" label="版本"></ElTableColumn>
            <ElTableColumn width="100" label="权限">
              <template #default="scope">
                {{ EbsAuthList.find((item) => item.value === scope.row.auth)?.label }}
              </template>
            </ElTableColumn>
            <ElTableColumn label="状态" width="180" prop="status">
              <template #default="scope">
                <ElTag :type="scope.row.status === 1 ? 'success' : 'info'">
                  {{ scope.row.status === 1 ? '已发布' : '未发布' }}
                </ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn label="操作" width="210" fixed="right">
              <template #default="scope">
                <ElPopconfirm
                  width="220"
                  confirm-button-text="确认"
                  cancel-button-text="取消"
                  icon="InfoFilled"
                  icon-color="#626AEF"
                  title="是否确认删除？"
                  @confirm="deleteRow(scope.row.id)"
                >
                  >
                  <template #reference>
                    <ElButton type="danger" link>删除</ElButton>
                  </template>
                </ElPopconfirm>
              </template>
            </ElTableColumn>
          </ElTable>
        </template>
      </ElAutoResizer>
    </section>
    <TemplateComponentAddPropertyDialog
      ref="addPropertyDialogRef"
      :id="currentId"
      @success="loadTableData"
      parameterTypeEnable
    />
  </div>
  <ClientOnly>
    <ElDialog v-model="uploadVisible" title="导入Excel文件" width="800" class="dialog">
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
          drag
          :limit="1"
          accept=".xls, .xlsx,"
          v-model:file-list="fileList"
          :auto-upload="false"
          :http-request="handleFilesChange"
        >
          <ElIcon class="el-icon--upload" size="64">
            <UploadFilled style="font-size: 64px; color: #4080ff" />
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
    <CodeClassifyForm ref="form" @submitSuccess="submitSuccess" />
  </ClientOnly>
</template>

<script lang="ts" setup>
import {
  ElButton,
  ElDivider,
  ElEmpty,
  ElIcon,
  ElInput,
  ElPopconfirm,
  ElTable,
  ElTableColumn,
  UploadUserFile
} from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { debounce } from 'lodash-es'
import { deleteProperties } from '~/lib/auth/services/property'
import {
  addEbs,
  getEbsList,
  deleteEbsById,
  copyInnnerEbs
} from '~~/lib/auth/services/ebs'
const router = useRouter()
import { getClassifyCodeList, deleteClassifyCode } from '~~/lib/auth/services/codeSys'

const fetchService = new FetchService()
import {
  EbsTypeList,
  EbsAuthList,
  EbsSourceList,
  EbsStaus
} from '~~/pages/resourceSpace/enum'
interface filterCondition {
  status?: number | string
}

interface Pagination {
  currentPage: number
  pageSize: number
  pageSizes: Array<number>
  total: number
}
const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})
const uploadVisible = ref<boolean>(false)
const fileList = ref<UploadUserFile[]>([])
const uploadRef = ref<UploadInstance>()

watch(
  () => uploadVisible.value,
  (newVal) => {
    fileList.value = []
  }
)

const filterParams = reactive<filterCondition>({
  status: ''
})

const newCode = () => {
  nextTick(() => {
    form.value.open()
  })
}

const submitSuccess = (id?: string) => {
  if (id) {
    editRow(id)
  } else {
    loadTableData()
  }
}

const loadTableData = async () => {
  const { pageSize, currentPage } = pagination.value
  const params = {
    ...filterParams,
    pageSize,
    currentPage
  }
  for (const key in params) {
    if (params[key] === undefined) {
      params[key] = ''
    }
  }
  const list = await getClassifyCodeList(params)
  table.value.data = list.page
  pagination.value.total = list.total
}

const deleteRow = async (id: string) => {
  const res = await deleteClassifyCode(id)
  if (res) {
    ElMessage({
      type: 'success',
      message: '删除成功'
    })
    loadTableData()
  }
}

const form = ref<any>()

const table = ref({
  data: [],
  loading: false
})

const currentId = ref<string>('')

const viewRow = (id: string) => {}

const handleFilesChange = async (file: any) => {
  const formData = new FormData()
  formData.append('file', file.file)
  fetch('/wbe/sp/backend/uploadEbs.do', {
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

const uploadExcel = () => {
  uploadRef.value?.submit()
}

onMounted(() => {
  loadTableData()
})
</script>

<style scoped lang="scss">
.ebs-mgt {
  height: 100%;
  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .filter-area {
      display: flex;
      align-items: center;
    }
    .operation-area {
      display: flex;
      align-items: center;
    }
    .form-inline {
      .el-button {
        padding: 0;
      }

      .el-select {
        --el-select-width: 120px;
      }

      .el-form-item {
        margin: 0 12px 0 0;
      }
    }
  }
  .table-content {
    height: calc(100% - 32px);
    padding-top: 12px;

    .code-content {
      display: flex;
      align-items: center;
      cursor: pointer;

      .ebs-icon {
        font-size: 24px;
        color: #d1edc4;
      }

      .ebsName {
        color: #4080ff;
        margin-left: 8px;
      }
    }
  }
}
</style>
