<template>
  <div class="ebs-table">
    <div class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElButton text icon="Filter" @click="loadTableData">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>
          <ElFormItem label="类型">
            <ElSelect v-model="filterParams.type" placeholder="请选择" clearable>
              <ElOption
                v-for="type in EbsTypeList"
                :label="type.label"
                :value="type.value"
                :index="type.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="来源">
            <ElSelect v-model="filterParams.source" placeholder="请选择" clearable>
              <ElOption
                v-for="source in EbsSourceList"
                :label="source.label"
                :value="source.value"
                :index="source.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="状态">
            <ElSelect v-model="filterParams.ebsStatus" placeholder="请选择" clearable>
              <ElOption
                v-for="ebsStatus in EbsStaus"
                :label="ebsStatus.label"
                :value="ebsStatus.value"
                :index="ebsStatus.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="权限">
            <ElSelect v-model="filterParams.auth" placeholder="请选择" clearable>
              <ElOption
                v-for="type in EbsAuthList"
                :label="type.label"
                :value="type.value"
                :index="type.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElForm>
      </div>
      <div class="operation-area">
        <ElInput
          placeholder="搜索字典名称或编码"
          v-model="filterParams.ebsName"
          style="width: 200px"
          size="default"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton size="default" @click="uploadVisible = true">
          <template #default>
            <span class="icon iconfont icon-wenjian-daoru"></span>
            <span style="margin-left: 6px">上传</span>
          </template>
        </ElButton>
        <ElButton
          icon="CirclePlus"
          type="primary"
          size="default"
          @click="visible = true"
        >
          新增EBS字典
        </ElButton>
      </div>
    </div>
    <div class="table-content table">
      <ClientOnly>
        <ElTable :data="tableData" :max-height="tableHeight">
          <template #empty>
            <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
          </template>
          <ElTableColumn label="单位工程名称" prop="ebsName" width="300">
            <template #default="scope">
              <div class="ebsName-content" @click="viewRow(scope.row.id)">
                <svg class="icon svg-icon ebs-icon" aria-hidden="true">
                  <use xlink:href="#icon-file-ebs"></use>
                </svg>
                <span class="ebsName">{{ scope.row.ebsName }}</span>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="编码" width="180" prop="ebsCode"></ElTableColumn>
          <ElTableColumn label="类型" prop="type">
            <template #default="scope">
              <span>
                {{ EbsTypeList.find((type) => type.value === scope.row.type)?.label }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="权限" width="180" prop="auth">
            <template #default="scope">
              <span>
                {{ EbsAuthList.find((auth) => auth.value === scope.row.auth)?.label }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="180" prop="auth">
            <template #default="scope">
              <ElTag :type="scope.row.ebsStatus === 1 ? 'success' : 'info'">
                {{ scope.row.ebsStatus === 1 ? '已发布' : '未发布' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="创建人" width="200" prop="modifyUser"></ElTableColumn>
          <ElTableColumn label="来源" width="180" prop="source">
            <template #default="scope">
              <label>{{ scope.row.source === 'user' ? '用户' : 'SmartLink' }}</label>
            </template>
          </ElTableColumn>
          <ElTableColumn width="200" label="操作">
            <template #default="scope">
              <ElButton
                type="primary"
                link
                @click="editRow(scope.row.id)"
                v-if="scope.row.source === 'user'"
              >
                编辑
              </ElButton>
              <ElButton type="primary" link @click="copyEbs(scope.row.id)">
                复制引用
              </ElButton>
              <ElPopconfirm
                width="220"
                confirm-button-text="确认"
                v-if="scope.row.source === 'user'"
                cancel-button-text="取消"
                icon="InfoFilled"
                icon-color="#626AEF"
                title="是否确认删除？"
                @confirm="deleteEbs(scope.row.id)"
              >
                >
                <template #reference>
                  <ElButton type="danger" link>删除</ElButton>
                </template>
              </ElPopconfirm>
            </template>
          </ElTableColumn>
        </ElTable>
      </ClientOnly>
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
    <ClientOnly>
      <ElDialog v-model="visible" title="新增EBS字典" width="500">
        <ElForm
          :model="currentEbsItem"
          size="default"
          label-width="auto"
          :rules="rules"
          ref="formRef"
        >
          <ElFormItem label="单位工程名称" prop="ebsName">
            <ElInput v-model="currentEbsItem.ebsName" />
          </ElFormItem>
          <ElFormItem label="编码" prop="ebsCode">
            <ElInput v-model="currentEbsItem.ebsCode" />
          </ElFormItem>
          <ElFormItem label="类型" prop="type">
            <ElSelect v-model="currentEbsItem.type" placeholder="请选择">
              <ElOption
                v-for="type in EbsTypeList"
                :label="type.label"
                :value="type.value"
              ></ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="创建人" prop="modifyUser">
            <ElInput v-model="currentEbsItem.modifyUser" />
          </ElFormItem>
          <ElFormItem label="权限" prop="auth">
            <ElSelect v-model="currentEbsItem.auth" placeholder="请选择">
              <ElOption
                v-for="auth in EbsAuthList"
                :label="auth.label"
                :value="auth.value"
              ></ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="备注" prop="detail">
            <ElInput v-model="currentEbsItem.detail" type="textarea" :rows="2" />
          </ElFormItem>
        </ElForm>
        <template #footer>
          <div class="dialog-footer">
            <ElButton @click="visible = false" size="default">取消</ElButton>
            <ElButton type="primary" @click="createEbs" size="default">确认</ElButton>
          </div>
        </template>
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
            drag
            :limit="1"
            accept=".xls, .xlsx,"
            v-model:file-list="fileList"
            :auto-upload="false"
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
<script setup lang="ts">
import {
  ElTable,
  ElTableColumn,
  ElSelect,
  ElOption,
  ElInput,
  ElDialog,
  ElButton,
  ElForm,
  ElFormItem,
  ElIcon,
  ElDivider,
  ElTag,
  ElPagination,
  ElEmpty,
  ElPopconfirm
} from 'element-plus'
import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
import { EbsTypeList, EbsAuthList, EbsSourceList, EbsStaus } from '../enum'
import {
  addEbs,
  getEbsList,
  deleteEbsById,
  copyInnnerEbs
} from '~~/lib/auth/services/ebs'
import type { UploadInstance } from 'element-plus'
import '~/assets/css/common.scss'

const uploadRef = ref<UploadInstance>()
interface filterCondition {
  ebsName?: string
  ebsCode?: string
  type?: string
  source?: string
  ebsStatus?: number | string
  auth?: string
}

interface PageRange {
  startIndex: number
  endIndex: number
}

interface EbsItem {
  ebsName: string
  ebsCode: string
  type: string
  auth: string
  ebsStatus?: number
  source?: string
  modifyUser?: string
  detail?: string
}

interface Pagination {
  currentPage: number
  pageSize: number
  pageSizes: Array<number>
  total: number
}

const filterParams = reactive<filterCondition>({
  ebsName: '',
  ebsCode: '',
  type: '',
  source: '',
  ebsStatus: '',
  auth: ''
})
const uploadVisible = ref<boolean>(false)
const fileList = ref<UploadUserFile[]>([])

watch(
  () => uploadVisible.value,
  (newVal) => {
    console.log(newVal)
    fileList.value = []
  }
)
const uploadExcel = () => {
  uploadRef.value?.submit()
}
const tableHeight = computed(() => {
  const contentH = window.innerHeight
  return `${contentH - 222}`
})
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

const copyEbs = async (id: string) => {
  const res = await copyInnnerEbs(id)
  ElMessage({
    type: 'success',
    message: '复制成功'
  })
  editRow(res)
}
const tableData = ref<Array<EbsItem>>([])
const router = useRouter()
const currentEbsItem = reactive<EbsItem>({
  ebsName: '',
  ebsCode: '',
  type: '',
  auth: '',
  detail: ''
})
const visible = ref<boolean>(false)
const formRef = ref<FormInstance>()

const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})

const pageRange = computed<PageRange>(() => {
  const { pageSize, currentPage } = pagination.value
  const tableLength = tableData.value.length
  const startIndex = pageSize * (currentPage - 1) + 1
  const endIndex = startIndex + tableLength - 1
  return {
    startIndex,
    endIndex
  }
})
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
  const list = await getEbsList(params)
  tableData.value = list.pageEbs
  pagination.value.total = list.total
}
const rules = reactive<FormRules<EbsItem>>({
  ebsName: [{ required: true, trigger: 'change', message: '请输入' }],
  ebsCode: [{ required: true, trigger: 'change', message: '请输入' }],
  type: [{ required: true, trigger: 'change', message: '请输入' }],
  auth: [{ required: true, trigger: 'change', message: '请输入' }],
  source: [{ required: true, trigger: 'change', message: '请输入' }],
  modifyUser: [{ required: true, trigger: 'change', message: '请输入' }]
})
onMounted(() => {
  loadTableData()
})

const editRow = (rowId: string) => {
  router.push(`/resourceSpace/ebs/${rowId}?isEdit=true`)
}

const viewRow = (rowId: string) => {
  router.push(`/resourceSpace/ebs/${rowId}`)
}

const createEbs = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        const res = await addEbs(currentEbsItem)
        if (res) {
          visible.value = false
          editRow(res)
        }
      } catch (err) {
        console.error(err)
      }
    }
  })
}

const deleteEbs = async (id: string) => {
  const res = await deleteEbsById(id)
  if (res) {
    loadTableData()
  }
}
</script>
<style lang="scss" scoped>
.ebs-table {
  padding-top: 12px;
  height: 100%;

  * {
    font-size: 14px;
  }
  .table-header {
    display: flex;
    justify-content: space-between;
    height: 32px;
    margin-bottom: 12px;

    .el-divider--vertical {
      margin: 0 12px;
    }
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

    .operation-area {
      .el-divider--vertical {
        height: 32px;
      }
    }
  }

  .table-content {
    height: calc(100% - 92px);
    box-shadow: 0px 0px 12px 0px #0000001f;

    // overflow-y: auto;

    .ebsName-content {
      display: flex;
      align-items: center;
      cursor: pointer;

      .ebs-icon {
        font-size: 24px;
        color: #d1edc4;
      }

      .ebsName {
        color: #4080ff;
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

:deep(.dialog) {
  label {
    display: block;
  }
  .upload-content {
    .title {
      line-height: 22px;
      font-size: 16px;
      font-weight: 600;
      color: #4e5969;
    }

    .tips {
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 400;
      line-height: 22px;
      text-align: left;
      color: #86909c;
    }

    .el-upload-dragger {
      background: #f7f8fa;
    }
  }
}
</style>
