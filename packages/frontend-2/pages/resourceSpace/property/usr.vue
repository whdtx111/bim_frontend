<template>
  <div class="user-table">
    <div class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElButton text icon="Filter">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>
          <ElFormItem label="属性集">
            <ElSelect
              v-model="filterParams.tag"
              placeholder="请选择"
              clearable
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
            >
              <ElOption
                v-for="{ tag, id, tagColor } in properties"
                :key="id"
                :label="tag"
                :value="tag"
              >
                <div class="option">
                  <PropertyTag
                    :name="tag"
                    :color="properties.find((p) => p.tag === tag)?.tagColor"
                  ></PropertyTag>
                  <span style="float: right">
                    <ElButton
                      icon="Edit"
                      @click.stop="EditProperties(id)"
                      type="text"
                    ></ElButton>
                  </span>
                </div>
              </ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="业务参数组">
            <ElSelect v-model="filterParams.parameters" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.parameters"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="专业分类">
            <ElSelect v-model="filterParams.type" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.type"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="类别映射">
            <ElSelect v-model="filterParams.group" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.group"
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
        <ElDivider direction="vertical"></ElDivider>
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
          <ElButton icon="Edit" size="default" @click="openBatchEditParams">
            批量修改参数
          </ElButton>
          <ElButton icon="Plus" type="primary" size="default" @click="createProperties">
            创建属性集
          </ElButton>
        </template>
        <template v-else>
          <ElButton @click="exportExcel" size="default">
            <template #default>
              <i class="iconfont icon-daoru"></i>
              <span style="margin-left: 6px">导出</span>
            </template>
          </ElButton>
          <ElDropdown>
            <template #default>
              <ElButton size="default" style="margin: 0 12px">
                <template #default>
                  <i class="iconfont icon-wenjian-daoru"></i>
                  <span style="margin-left: 6px">导入</span>
                </template>
              </ElButton>
            </template>
            <template #dropdown>
              <ElDropdownMenu>
                <ElDropdownItem @click="uploadVisible = true">
                  导入Excel文件
                </ElDropdownItem>
                <ElDropdownItem>
                  <template #default>
                    <ElUpload
                      action="/wbe/sp/library/uploadrevitParametersByTxt.do"
                      :limit="1"
                      accept=".txt,"
                      :showFileList="false"
                      v-model:file-list="fileList"
                      :on-success="openUploadTxt"
                    >
                      导入共享参数文件
                    </ElUpload>
                  </template>
                </ElDropdownItem>
              </ElDropdownMenu>
            </template>
          </ElDropdown>
        </template>

        <ElButton icon="CirclePlus" type="primary" size="default" @click="newProperty">
          新增属性
        </ElButton>
      </div>
    </div>
    <div class="table-content table">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTable
            :data="tableData"
            ref="multipleTableRef"
            :max-height="height"
            style="width: 100%"
            @selection-change="handleSelectionChange"
          >
            <template #empty>
              <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
            </template>
            <ElTableColumn type="selection" width="55" />
            <ElTableColumn
              label="业务参数组"
              prop="parameters"
              width="200"
            ></ElTableColumn>
            <ElTableColumn label="专业分类" prop="type" width="134"></ElTableColumn>
            <ElTableColumn label="类别映射" prop="category" width="180">
              <template #default="scope">
                <LongTextToolTip :text="scope.row.category" :length="18" />
              </template>
            </ElTableColumn>
            <ElTableColumn label="名称" prop="name" width="134">
              <template #default="scope">
                <LongTextToolTip :text="scope.row.name" :length="10" />
              </template>
            </ElTableColumn>
            <ElTableColumn label="单位" prop="units" width="84"></ElTableColumn>
            <ElTableColumn label="LOD" prop="lod" width="84"></ElTableColumn>
            <ElTableColumn label="版本" prop="version" width="84"></ElTableColumn>
            <ElTableColumn label="数据类型" prop="dataType" width="134"></ElTableColumn>
            <ElTableColumn label="参数类型" prop="parameterType"></ElTableColumn>
            <ElTableColumn
              label="Revit参数组"
              prop="revitParameters"
              width="134"
            ></ElTableColumn>
            <ElTableColumn label="描述" prop="detail" width="134">
              <template #default="scope">
                <LongTextToolTip :text="scope.row.detail" :length="7" />
              </template>
            </ElTableColumn>
            <ElTableColumn
              prop="tag"
              label="属性集"
              :filters="propertiesFilters"
              :filter-method="filterTag"
              filter-placement="bottom-end"
              width="200"
            >
              <template #default="scope">
                <PropertyTableTags
                  :tags="scope.row.tag"
                  :length="1"
                  :properties="properties"
                ></PropertyTableTags>
              </template>
            </ElTableColumn>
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
        @size-change="loadTableData(true)"
        @current-change="loadTableData(true)"
      />
    </div>
    <TemplateComponentAddPropertyDialog
      ref="addPropertyDialogRef"
      :id="currentId"
      @success="loadTableData"
      parameterTypeEnable
    />

    <ClientOnly>
      <ElDialog
        v-model="uploadVisible"
        title="导入Excel文件"
        width="800"
        class="upload-dialog dialog"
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
    <PropertyPropertiesForm
      :property-id="propertyId"
      ref="propertiesForm"
      @saveSuccess="createPropertiesWithParams"
    ></PropertyPropertiesForm>
    <PropertyUploadTxt
      ref="uploadTxtRef"
      @createSuccess="loadTableData"
    ></PropertyUploadTxt>
    <PropertyEditProperties
      ref="editPropertiesRef"
      @closeEditProperties="closeEditProperties"
    ></PropertyEditProperties>
    <PropertyBatchEditParams
      ref="batchEditParamsRef"
      @saveSuccess="batchEditParams"
    ></PropertyBatchEditParams>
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
  ElPopconfirm,
  ElDropdownMenu,
  ElDropdown,
  ElDropdownItem
} from 'element-plus'
import type { UploadInstance } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { getCatorogyList } from '~~/lib/auth/services/ebs'
import type { UploadProps, UploadUserFile } from 'element-plus'
import { exportExcel } from '~~/components/Mine/excel'

import { treeToList } from '~~/lib/core/helpers/tree'

import type {
  UserProperty,
  FilterCondition,
  Properties
} from '~~/lib/auth/services/property'
import {
  getAllUsrPropertyList,
  getUsrPropertyList,
  getAllProperties,
  bindPropertiesWithIds,
  deleteProperties,
  editProperties,
  exportFileByParams
} from '~~/lib/auth/services/property'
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
const appStore = useAppStore()
const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})
const multipleTableRef = ref<TableInstance>()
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
const select: any = computed(() => {
  return {
    ...appStore.dictSelect,
    group: [{ value: 'revit', label: 'Revit' }]
  }
})
const closeEditProperties = () => {
  loadTableData()
  loadProperties()
}
const properties = ref<Array<Properties>>([])
const catoList = ref<Array<any>>([])
const currentId = ref<string>('')
const tableData = ref<Array<UserProperty>>([])
const uploadRef = ref<UploadInstance>()
const selectionRows = ref<Array<any>>([])
const propertyId = ref<string | undefined>()
const deleteSelection = () => {}
const handleSelectionChange = (val: any[]) => {
  selectionRows.value = val
}
const resetSelectedRows = () => {
  selectionRows.value = []
  multipleTableRef.value!.clearSelection()
}
const propertiesFilters = computed(() => {
  return properties.value.map((item) => {
    const { tag, tagColor, id } = item
    return {
      text: tag,
      value: tag
    }
  })
})

const deleteSelected = async () => {
  const ids = selectionRows.value.map((item) => item.id)
  const res = await deleteProperties(ids)
  if (res) {
    loadTableData()
  }
}

const deleteRow = async (id: string) => {
  const res = await deleteProperties([id])
  if (res) {
    loadTableData()
  }
}
const fileList = ref<UploadUserFile[]>([])
const propertiesForm = ref()
const uploadTxtRef = ref()
const editPropertiesRef = ref()
const batchEditParamsRef = ref()
const hasSelectedRows = computed(() => {
  return selectionRows.value.length > 0
})
const openEditProperties = () => {
  editPropertiesRef.value.open()
}
const openBatchEditParams = () => {
  batchEditParamsRef.value.open()
}
const loadProperties = async () => {
  const res = await getAllProperties()
  properties.value = res
}
const filterTag = (value: string, row: UserProperty) => {
  return row.tag.includes(value)
}
const uploadVisible = ref<boolean>(false)
const uploadExcel = () => {
  uploadRef.value?.submit()
}
const addPropertyDialogRef = ref()
const newProperty = () => {
  currentId.value = ''
  nextTick(() => {
    addPropertyDialogRef.value.handleOpen()
    addPropertyDialogRef.value.handleSetForm()
  })
}
const loadTableData = async (flag?: boolean) => {
  const params: any = {}

  for (const key in filterParams) {
    if (filterParams[key]) {
      params[key] = filterParams[key]
    }
    if (key === 'tag') {
      if (filterParams[key].length > 0) {
        params[key] = filterParams[key]
      } else {
        delete params.tag
      }
    }
  }
  if (!flag) {
    pagination.value.currentPage = 1
  }
  const { pageSize, currentPage } = pagination.value
  const data = await getUsrPropertyList({ ...params, pageSize, currentPage })
  tableData.value = data.pageLib
  pagination.value.total = data.total
}

const EditProperties = (id?: string) => {
  editPropertiesRef.value.open(id)
}

const createProperties = () => {
  propertiesForm.value.open()
}

const batchEditParams = async (params) => {
  const ids = selectionRows.value.map((item) => item.id)

  const { key, value } = params.value
  const res = await editProperties(ids, key, value)
  if (res) {
    loadTableData()
  }
  batchEditParamsRef.value.close()
}

const openUploadTxt = (e) => {
  uploadTxtRef.value.open(e.data)
  fileList.value = []
}

const createPropertiesWithParams = async (params) => {
  const { tag, tagColor } = params
  const ids = selectionRows.value.map((item) => item.id)
  const res = await bindPropertiesWithIds(ids, tag, tagColor)
  if (res) {
    loadProperties()
    loadTableData()
    resetSelectedRows()
  }
  propertiesForm.value.close()
}

onMounted(() => {
  loadTableData()
  loadRevitGroup()
  loadProperties()
})

const loadRevitGroup = async () => {
  const list = await getCatorogyList()
  catoList.value = [...list]
}

const filterParams = reactive<FilterCondition>({
  parameters: '',
  type: '',
  category: '',
  source: '',
  name: '',
  tag: []
})

watch(
  filterParams,
  (newVal) => {
    loadTableData()
  },
  { deep: true }
)

const downloadBlobWithUrl = (url: string) => {
  const link = document.createElement('a')
  link.href = url
  link.download = ''
  link.click()
  URL.revokeObjectURL(url)
}

const exportExcel = async () => {
  const params: any = {}
  for (const key in filterParams) {
    if (filterParams[key]) {
      params[key] = filterParams[key]
    }
    if (key === 'tag') {
      if (filterParams[key].length > 0) {
        params[key] = filterParams[key]
      } else {
        delete params.tag
      }
    }
  }
  const data = await exportFileByParams({ ...params })
}

const exportTableData = async () => {
  const columns = [
    { header: '属性名称', key: 'name' },
    { header: '单位', key: 'units' },
    { header: '描述', key: 'detail' },
    { header: '数据类型', key: 'dataType' },
    { header: '专业分类', key: 'type' },
    { header: '参数类型', key: 'parameterType' },
    { header: 'LOD', key: 'lod' },
    { header: '业务参数组', key: 'parameters' },
    { header: 'Revit参数组', key: 'revitParameters' },
    { header: '类别映射', key: 'group' }
  ]
  const blob = await exportExcel(columns, treeToList(tableData.value))
  const url = URL.createObjectURL(new Blob([blob]))
  const aLink = document.createElement('a')
  aLink.setAttribute('download', '用户属性' + '.xlsx')
  aLink.setAttribute('href', url)
  document.body.appendChild(aLink)
  aLink.click()
  document.body.removeChild(aLink)
  URL.revokeObjectURL(url)
}
const editRow = (id: string) => {
  currentId.value = id
  nextTick(() => {
    addPropertyDialogRef.value.handleOpen()
    addPropertyDialogRef.value.handleSetForm()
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
</script>
<style lang="scss" scoped>
:deep .el-select-dropdown__item.is-hovering {
  background: #fff;
}

.hover-button {
  padding: 4px 0;
  &:hover {
    background: #4080ff !important;
    color: #fff;
  }
}

.user-table {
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
      line-height: 48px;
      cursor: pointer;

      .ebs-icon {
        font-size: 32px;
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

:deep(.upload-dialog) {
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
