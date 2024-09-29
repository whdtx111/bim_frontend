<template>
  <div class="simatinc-page">
    <h3>语义字典</h3>
    <div class="page-body">
      <div class="filter-area">
        <div class="left">
          <ElForm
            :inline="true"
            :model="filterParams"
            class="form-inline"
            size="default"
          >
            <ElButton text icon="Filter" @click="loadTableData">筛选</ElButton>
            <ElDivider direction="vertical"></ElDivider>
            <ElFormItem label="项目">
              <ElSelect v-model="filterParams.projectId" placeholder="请选择" clearable>
                <ElOption
                  v-for="project in projects"
                  :label="project.label"
                  :value="project.id"
                  :index="project.id"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="层级">
              <ElSelect v-model="filterParams.level" placeholder="请选择" clearable>
                <ElOption
                  v-for="level in levelList"
                  :label="level"
                  :value="level"
                  :index="level"
                />
              </ElSelect>
            </ElFormItem>
          </ElForm>
        </div>
        <div class="right">
          <template v-if="hasSelectedRows">
            <label style="margin-right: 12px">
              {{ `已选${selectionRows.length}项` }}
            </label>
            <ElPopconfirm
              width="220"
              confirm-button-text="确认"
              cancel-button-text="取消"
              icon="InfoFilled"
              icon-color="#626AEF"
              title="是否确认删除？"
              @confirm="deleteSelected"
            >
              >
              <template #reference>
                <ElButton icon="Minus" type="danger" size="default" plain>
                  批量删除
                </ElButton>
              </template>
            </ElPopconfirm>
          </template>
          <template v-else>
            <ElInput
              placeholder="搜索字典名称或编码"
              v-model="filterParams.name"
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
              @click="formVisible = true"
            >
              新增语义字典
            </ElButton>
          </template>
        </div>
      </div>
      <div class="table table-content">
        <ElAutoResizer>
          <template #default="{ height, width }">
            <ElTable
              :data="tableData"
              :max-height="height"
              style="width: 100%"
              @selection-change="handleSelectionChange"
            >
              <template #empty>
                <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
              </template>
              <ElTableColumn type="selection" width="55" />
              <ElTableColumn label="项目" prop="projectId" width="200">
                <template #default="scope">
                  {{ projects.find((p) => p.id === scope.row.projectId)?.label }}
                </template>
              </ElTableColumn>
              <ElTableColumn prop="name" label="编码" width="200"></ElTableColumn>
              <ElTableColumn prop="detail" label="说明"></ElTableColumn>
              <ElTableColumn prop="name" label="层级" width="70"></ElTableColumn>
              <ElTableColumn label="操作" width="110" fixed="right">
                <template #default="scope">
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
                </template>
              </ElTableColumn>
            </ElTable>
          </template>
        </ElAutoResizer>
      </div>
    </div>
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
  <ClientOnly>
    <ElDialog
      v-model="formVisible"
      width="500"
      :title="formData.id ? '编辑语义字典' : '新增语义字典'"
    >
      <template #default>
        <ElForm v-model="formData" label-width="auto" size="default">
          <ElFormItem label="编码名称" prop="name">
            <ElInput v-model="formData.name" />
          </ElFormItem>
          <ElFormItem label="说明" prop="detail">
            <ElInput v-model="formData.detail" />
          </ElFormItem>
          <ElFormItem label="项目" prop="projectId">
            <ElSelect v-model="formData.projectId">
              <ElOption v-for="p in projects" :label="p.label" :value="p.id"></ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="层级" prop="level">
            <ElSelect v-model="formData.level">
              <ElOption v-for="l in levelList" :label="l" :value="l"></ElOption>
            </ElSelect>
          </ElFormItem>
        </ElForm>
      </template>
      <template #footer>
        <div class="dialog-footer">
          <ElButton size="default" type="primary" @click="handleConfirm">
            {{ formData.id ? '更新' : '创建' }}
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import '~/assets/css/common.scss'
import {
  ElSelect,
  ElInput,
  ElTable,
  ElFormItem,
  ElForm,
  ElButton,
  UploadInstance,
  ElEmpty
} from 'element-plus'
import type { Simatincs } from '~~/lib/auth/services/simatinc'
import {
  getSimatincsList,
  addSimatincs,
  updateSimatincs,
  deleteSimtincsByIds
} from '~~/lib/auth/services/simatinc'
interface FilterParams {
  projectId?: string
  level?: string | number
  name?: string
}

const filterParams = ref<FilterParams>({
  projectId: '',
  level: '',
  name: ''
})

interface Project {
  label: string
  id: string
}

const selectionRows = ref<Array<Simatincs>>([])
const uploadRef = ref<UploadInstance>()

const uploadVisible = ref<boolean>(false)
const tableData = ref<Array<Simatincs>>([])
const projects = ref<Array<Project>>([])
const levelList = [1, 2, 3, 4, 5]
const formVisible = ref<boolean>(false)
const formData = reactive<Simatincs>({
  name: '',
  detail: '',
  projectId: '',
  level: 1,
  id: ''
})

const resetFormData = () => {
  formData.name = ''
  formData.detail = ''
  formData.projectId = ''
  formData.level = 1
}
const loadTableData = async () => {
  const data = await getSimatincsList(filterParams)
  tableData.value = data
}

const loadProjects = () => {}

watch(() => filterParams.value, loadTableData, { deep: true })

const deleteSelected = async () => {
  const ids = selectionRows.value.map((item) => item.id) as Array<string>
  const res = await deleteSimtincsByIds(ids)
  if (res) {
    loadTableData()
  }
}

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

const hasSelectedRows = computed(() => {
  return selectionRows.value.length > 0
})

const uploadExcel = () => {
  uploadRef.value?.submit()
}

const handleSelectionChange = (val: any[]) => {
  selectionRows.value = val
}

const handleConfirm = () => {}

const editRow = (id: string) => {}

const deleteRow = (id: string) => {}

onMounted(() => {
  loadTableData()
  loadProjects()
})
</script>
<style scoped lang="scss">
.simatinc-page {
  width: 100%;
  height: 100%;
  // overflow-y: auto;
  padding: 12px;

  h3 {
    font-size: 24px;
    font-weight: 700;
    line-height: 32px;
    text-align: left;
    color: var(--text-1, #1d2129);
    margin: 12px 0;
  }

  .page-body {
    height: calc(100% - 56px);

    .filter-area {
      display: flex;
      justify-content: space-between;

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
      height: calc(100% - 42px);
      box-shadow: 0px 0px 12px 0px #0000001f;
      margin-top: 12px;
    }
  }
}
</style>
