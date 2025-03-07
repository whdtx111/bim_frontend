<template>
  <div class="tab-content">
    <div class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElButton text icon="Filter">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>
          <ElFormItem label="来源">
            <ElSelect
              v-model="filterParams.source"
              placeholder="请选择"
              clearable
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
            >
              <ElOption
                v-for="{ value, label } in EbsSourceList"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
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
          <ElFormItem label="权限">
            <ElSelect
              v-model="filterParams.auth"
              placeholder="请选择"
              clearable
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
            >
              <ElOption
                v-for="{ value, label } in EbsAuthList"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
        </ElForm>
      </div>
      <div class="operation-area">
        <ElInput
          placeholder="搜索名称"
          v-model="filterParams.name"
          style="width: 120px"
          size="default"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <span v-permission="['resourceSpace:2']">
          <ElDivider direction="vertical"></ElDivider>

          <ElButton icon="CirclePlus" type="primary" size="default" @click="newCode">
            新增编码
          </ElButton>
        </span>
      </div>
    </div>
    <div class="table-content table">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTable :data="tableData" :height="height" style="width: 100%">
            <ElTableColumn prop="name" label="分类系统名称">
              <template #default="scope">
                <div class="code-content" @click="viewRow(scope.row.id)">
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
            <ElTableColumn prop="modifyUser" width="260" label="创建人"></ElTableColumn>
            <ElTableColumn label="状态" width="180" prop="status">
              <template #default="scope">
                <ElTag :type="scope.row.status === 1 ? 'success' : 'info'">
                  {{ scope.row.status === 1 ? '已发布' : '未发布' }}
                </ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn width="100" label="来源">
              <template #default="scope">
                {{
                  EbsSourceList.find((item) => item.value === scope.row.source)?.label
                }}
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="操作"
              width="210"
              fixed="right"
              v-permission="['resourceSpace:2']"
            >
              <template #default="scope">
                <template v-if="scope.row.source === 'smartLink'">
                  <ElButton type="primary" link @click="downLoadRow(scope.row.id)">
                    下载
                  </ElButton>
                  <ElButton type="primary" link @click="copyRow(scope.row.id)">
                    复制引用
                  </ElButton>
                </template>
                <template v-else>
                  <ElButton type="primary" link @click="editRow(scope.row.id)">
                    编辑
                  </ElButton>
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
                  <!-- <ElButton type="primary" link @click="viewMore(scope.row.id)">
                    更多
                  </ElButton> -->
                </template>
              </template>
            </ElTableColumn>
          </ElTable>
        </template>
      </ElAutoResizer>
    </div>
    <div class="table-footer">
      <div>
        {{ `${pageRange.startIndex}-${pageRange.endIndex}，共${pagination.total}项` }}
      </div>
      <ElPagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="pagination.pageSizes"
        size="default"
        layout="prev, pager, next, sizes"
        :total="pagination.total"
        @size-change="loadTableData"
        @current-change="loadTableData"
        background
      />
    </div>
    <CodeClassifyForm ref="form" @submitSuccess="submitSuccess" />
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
            drag
            :limit="1"
            accept=".xls, .xlsx,"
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
    </ClientOnly>
  </div>
</template>
<script setup lang="ts">
import { ElAutoResizer, ElButton, ElPagination, UploadInstance } from 'element-plus'
import type { ClassifyCode } from '~~/lib/auth/services/codeSys'
import { getClassifyCodeList, deleteClassifyCode } from '~~/lib/auth/services/codeSys'
import { EbsSourceList, EbsAuthList, EbsStaus } from '~~/pages/resourceSpace/enum'
interface FilterCondition {
  source?: string
  status?: string
  auth?: string
  name?: string
}

const filterParams = reactive<FilterCondition>({
  source: undefined,
  status: undefined,
  auth: undefined,
  name: undefined
})
const router = useRouter()

const form = ref<any>()
const uploadVisible = ref<boolean>(false)

const tableData = ref<Array<ClassifyCode>>([])

type List = {
  label: string
  value: string
}
type Source = List
type Auth = List
type Status = List

const sourceList = ref<Array<Source>>([])
const authList = ref<Array<Auth>>([])
const statusList = ref<Array<Status>>([])

interface Pagination {
  currentPage: number
  pageSize: number
  pageSizes: Array<number>
  total: number
}

interface PageRange {
  startIndex: number
  endIndex: number
}

const targetId = ref<string>()
const submitSuccess = (id?: string) => {
  if (id) {
    editRow(id)
  } else {
    loadTableData()
  }
}
const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})
const pageRange = computed<PageRange>(() => {
  const { pageSize, currentPage } = pagination.value
  const tableLength = (tableData.value || []).length
  const startIndex = pageSize * (currentPage - 1) + 1
  const endIndex = startIndex + tableLength - 1
  return {
    startIndex,
    endIndex
  }
})
const uploadRef = ref<UploadInstance>()

const uploadExcel = () => {
  uploadRef.value?.submit()
}

watch(
  filterParams,
  (newVal) => {
    loadTableData()
  },
  { deep: true }
)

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
  tableData.value = list.page
  pagination.value.total = list.total
}

const editRow = (id: string) => {
  router.push(`/resourceSpace/code/${id}?isEdit=true`)
}
const viewRow = (id: string) => {
  router.push(`/resourceSpace/code/${id}`)
}

const viewMore = (id: string) => {}

const copyRow = (id: string) => {}

const downLoadRow = (id: string) => {}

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

const newCode = () => {
  targetId.value = ''
  nextTick(() => {
    form.value.open()
  })
}

const handleFilesChange = async (file: any) => {
  const formData = new FormData()
  formData.append('file', file.file)
  fetch('/wbe/sp/library/uploadLibrary.do', {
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

onMounted(() => {
  loadTableData()
})
</script>

<style lang="scss" scoped>
.tab-content {
  height: calc(100% - 56px);
  width: 100%;

  .table-header {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;

    .filter-area {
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
  }

  .table-content {
    height: calc(100% - 52px);
    box-shadow: 0px 0px 12px 0px #0000001f;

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

  .table-footer {
    position: fixed;
    bottom: 12px;
    height: 32px;
    display: flex;
    justify-content: space-between;
    width: calc(100% - 90px);
  }
}
</style>
