<template>
  <div class="simatinc-page">
    <h3>数据字典</h3>
    <div class="page-body">
      <div class="filter-area">
        <div class="left">
          <ElForm
            :inline="true"
            :model="filterParams"
            class="form-inline"
            size="default"
            :rules="rules"
          >
            <ElButton text icon="Filter" @click="loadTableData">筛选</ElButton>
            <ElDivider direction="vertical"></ElDivider>
            <ElFormItem label="项目">
              <ElSelect v-model="filterParams.name" placeholder="请选择" clearable>
                <ElOption
                  v-for="project in projects"
                  :label="project.name"
                  :value="project.id"
                  :index="project.id"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="层级">
              <ElSelect v-model="filterParams.lv" placeholder="请选择" clearable>
                <ElOption v-for="lv in levelList" :label="lv" :value="lv" :index="lv" />
              </ElSelect>
            </ElFormItem>
          </ElForm>
        </div>
        <div class="right">
          <ElInput
            placeholder="搜索字典编码"
            v-model="filterParams.code"
            style="width: 200px"
            size="default"
          >
            <template #prefix>
              <ElIcon><Search /></ElIcon>
            </template>
          </ElInput>
          <span v-permission="['resourceSpace:2']">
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
              新增数据字典
            </ElButton>
          </span>
        </div>
      </div>
      <div class="table table-content">
        <ElAutoResizer>
          <template #default="{ height, width }">
            <ElTable
              :data="tableData"
              border
              :height="height"
              style="width: 100%"
              @selection-change="handleSelectionChange"
            >
              <template #empty>
                <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
              </template>
              <ElTableColumn type="selection" width="55" />
              <ElTableColumn label="项目" prop="name" width="360">
                <template #default="scope">
                  {{ projects.find((p) => p.id === scope.row.name)?.name }}
                </template>
              </ElTableColumn>
              <ElTableColumn prop="code" label="编码" width="200"></ElTableColumn>
              <ElTableColumn prop="detail" label="说明"></ElTableColumn>
              <ElTableColumn prop="lv" label="层级" width="70"></ElTableColumn>
              <ElTableColumn
                label="操作"
                width="110"
                fixed="right"
                v-permission="['resourceSpace:2']"
              >
                <template #default="scope">
                  <ElButton type="primary" link @click="editRow(scope.row)">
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
  <ClientOnly>
    <ElDialog
      v-model="formVisible"
      width="500"
      :title="formData.id ? '编辑数据字典' : '新增数据字典'"
    >
      <template #default>
        <ElForm :model="formData" label-width="auto" size="default">
          <ElFormItem label="编码名称" prop="code">
            <ElInput v-model="formData.code" />
          </ElFormItem>
          <ElFormItem label="说明" prop="detail">
            <ElInput v-model="formData.detail" />
          </ElFormItem>
          <ElFormItem label="项目" prop="name">
            <ElSelect v-model="formData.name">
              <ElOption v-for="p in projects" :label="p.name" :value="p.id"></ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="层级" prop="lv">
            <ElSelect v-model="formData.lv">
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
import {
  ElSelect,
  ElInput,
  ElTable,
  ElFormItem,
  ElForm,
  ElButton,
  UploadInstance,
  ElEmpty,
  FormRules
} from 'element-plus'
import type { Project, Simatincs } from '~~/lib/auth/services/simatinc'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

import {
  getSimatincsList,
  addSimatincs,
  updateSimatincs,
  deleteSimtincsByIds,
  getAllProjects
} from '~~/lib/auth/services/simatinc'
interface FilterParams {
  code?: string
  lv?: string | number
  name?: string
}

const filterParams = ref<FilterParams>({
  code: '',
  lv: '',
  name: ''
})
const { activeUser } = useActiveUser()

const selectionRows = ref<Array<Simatincs>>([])
const uploadRef = ref<UploadInstance>()

const uploadVisible = ref<boolean>(false)
const tableData = ref<Array<Simatincs>>([])
const projects = ref<Array<Project>>([])
const levelList = [1, 2, 3, 4, 5, 6]
const formVisible = ref<boolean>(false)
const formData = reactive<Simatincs>({
  name: '',
  detail: '',
  code: '',
  lv: 1,
  id: ''
})

const rules = reactive<FormRules<Simatincs>>({
  name: [{ required: true, trigger: 'change', message: '请输入' }],
  detail: [{ required: true, trigger: 'change', message: '请输入' }],
  code: [{ required: true, trigger: 'change', message: '请输入' }],
  lv: [{ required: true, trigger: 'change', message: '请输入' }]
})

const resetFormData = () => {
  formData.name = ''
  formData.detail = ''
  formData.code = ''
  formData.lv = 1
}
const loadTableData = async () => {
  const params = {
    ...filterParams.value
  }
  for (const key in params) {
    if (params[key] === undefined) {
      params[key] = ''
    }
  }
  const data = await getSimatincsList(params)
  tableData.value = data
}

watch(() => filterParams.value, loadTableData, { deep: true })

const loadProjects = async () => {
  const res = await getAllProjects()
  projects.value = res
}

const handleFilesChange = async (file: any) => {
  const formData = new FormData()
  formData.append('file', file.file)
  fetch('/wbe/sp/encoding/uploadLibrary.do', {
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

const handleConfirm = async () => {
  const { id, ...otherParams } = formData
  const params = formData.id
    ? {
        ...formData,
        modifyUser: activeUser.value.name
      }
    : {
        ...otherParams,
        modifyUser: activeUser.value.name
      }
  const res = formData.id ? await updateSimatincs(params) : await addSimatincs(params)
  if (res) {
    formVisible.value = false
    resetFormData()
    loadTableData()
  }
}

const editRow = (row: Simatincs) => {
  const { id, code, detail, lv, name } = row
  formData.id = id
  formData.code = code
  formData.detail = detail
  formData.lv = lv
  formData.name = name
  nextTick(() => {
    formVisible.value = true
  })
}

const deleteRow = async (id: string) => {
  const res = await deleteSimtincsByIds(id)
  if (res) {
    loadTableData()
  }
}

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
