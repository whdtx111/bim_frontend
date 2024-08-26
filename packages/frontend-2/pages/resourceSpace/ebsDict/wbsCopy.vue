<template>
  <div class="wbs-table">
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
            <ElSelect v-model="filterParams.status" placeholder="请选择" clearable>
              <ElOption
                v-for="status in EbsStaus"
                :label="status.label"
                :value="status.value"
                :index="status.value"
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
          v-model="filterParams.ebsNameOrCode"
          style="width: 200px"
          size="default"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <ElPopover placement="bottom-start" :width="80" trigger="hover">
          <template #reference>
            <ElButton icon="UploadFilled" size="default">上传</ElButton>
          </template>
          <template #default>
            <div class="slot-buttons">
              <ElButton type="text">导入Excel文件</ElButton>
              <ElButton type="text" style="margin-left: 0" @click="ebsVisible = true">
                从EBS字典导入
              </ElButton>
            </div>
          </template>
        </ElPopover>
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
    <div class="table-content">
      <ClientOnly>
        <ElTable :data="tableData" border>
          <template #empty>
            <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
          </template>
          <ElTableColumn label="单位工程名称" width="250" prop="ebsName">
            <template #default="scope">
              <div class="ebsName-content" @click="viewRow(scope.row.id)">
                <span class="icon iconfont icon-file-wbs"></span>
                <span class="ebsName">{{ scope.row.ebsName }}</span>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="编码" width="120" prop="ebsCode"></ElTableColumn>
          <ElTableColumn label="类型" width="120" prop="type">
            <template #default="scope">
              <span>
                {{ EbsTypeList.find((type) => type.value === scope.row.type)?.label }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="权限" width="120" prop="auth">
            <template #default="scope">
              <span>
                {{ EbsAuthList.find((auth) => auth.value === scope.row.auth)?.label }}
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="120" prop="auth">
            <template #default="scope">
              <ElTag>
                {{ EbsAuthList.find((auth) => auth.value === scope.row.auth)?.label }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="创建人" width="120" prop="modifyUser"></ElTableColumn>
          <ElTableColumn label="来源" width="120" prop="source"></ElTableColumn>
          <ElTableColumn align="right" label="操作">
            <template #default="scope">
              <ElButton primary type="text" @click="editRow(scope.row.id)"></ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </ClientOnly>
    </div>
    <div class="table-footer">
      <ElPagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="pagination.pageSizes"
        size="default"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="loadTableData"
        @current-change="loadTableData"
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
            <ElButton @click="visible = false">取消</ElButton>
            <ElButton type="primary" @click="createEbs">确认</ElButton>
          </div>
        </template>
      </ElDialog>
    </ClientOnly>
    <ClientOnly>
      <ElDialog v-model="ebsVisible" title="选择EBS字典导入" width="400">
        <h4 style="margin: 12px 0">从EBS字典导入WBS需要配置层级类型</h4>
        <ElFormItem label="选择EBS字典" placeholder="选择EBS">
          <ElSelect v-model="selectedEbs" size="default">
            <ElOption v-for="ebs in ebsList" :value="ebs.id">
              <span style="float: left">{{ ebs.ebsName }}</span>
              <span style="float: right; font-size: 14px">
                {{ ebs.ebsCode }}
              </span>
            </ElOption>
          </ElSelect>
        </ElFormItem>
        <template #footer>
          <div class="dialog-footer">
            <ElButton @click="ebsVisible = false">取消</ElButton>
            <ElButton type="primary" @click="copyEbs">确认</ElButton>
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
  ElPopover
} from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { EbsTypeList, EbsAuthList, EbsSourceList, EbsStaus } from '../enum'
import { addEbs, getEbsList } from '~~/lib/auth/services/ebs'
interface filterCondition {
  ebsNameOrCode?: string
  type?: string
  source?: string
  status?: string
  auth?: string
}

interface EBS {
  id: string
  ebsName: string
  ebsCode: string
}

interface EbsItem {
  id?: string
  ebsName: string
  ebsCode: string
  type: string
  auth: string
  status: string
  source: string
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
  ebsNameOrCode: '',
  type: '',
  source: '',
  status: '',
  auth: ''
})
const tableData = ref<Array<EbsItem>>([])
const router = useRouter()
const currentEbsItem = reactive<EbsItem>({
  ebsName: '',
  ebsCode: '',
  type: '',
  auth: '',
  status: '',
  source: '',
  detail: ''
})
const visible = ref<boolean>(false)
const ebsVisible = ref<boolean>(false)
const ebsList = ref<Array<EBS>>([])
const selectedEbs = ref<string>('')
const formRef = ref<FormInstance>()

const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})
const loadTableData = async () => {
  const { pageSize, currentPage } = pagination.value
  const list = await getEbsList({
    ...filterParams,
    pageSize,
    currentPage
  })
  tableData.value = list
}
const rules = reactive<FormRules<EbsItem>>({
  ebsName: [{ required: true, trigger: 'change', message: '请输入' }],
  ebsCode: [{ required: true, trigger: 'change', message: '请输入' }],
  type: [{ required: true, trigger: 'change', message: '请输入' }],
  auth: [{ required: true, trigger: 'change', message: '请输入' }],
  source: [{ required: true, trigger: 'change', message: '请输入' }],
  modifyUser: [{ required: true, trigger: 'change', message: '请输入' }]
})
onMounted(() => {})

const editRow = (rowId: number) => {
  router.push(`/resourceSpace/wbs/${rowId}?isEdit=true`)
}

const viewRow = (rowId: number) => {
  router.push(`/resourceSpace/wbs/${rowId}`)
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

const copyEbs = () => {}
</script>
<style lang="scss" scoped>
:deep() {
  .slot-buttons {
    .el-button + .el-button {
      margin: 0;
    }
  }
}
.wbs-table {
  padding: 12px 0;
  height: 100%;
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
    height: calc(100% - 68px);
    overflow-y: auto;
  }

  .table-footer {
    position: fixed;
    bottom: 36px;
    height: 32px;
  }
}
</style>
