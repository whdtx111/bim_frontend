<template>
  <div class="ebs-table">
    <div class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElButton text icon="Filter" @click="loadTableData">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>
          <ElFormItem label="类型">
            <ElSelect v-model="filterParams.sort" placeholder="请选择" clearable>
              <ElOption
                v-for="sort in sortList"
                :label="sort.label"
                :value="sort.value"
                :index="sort.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="来源">
            <ElSelect v-model="filterParams.source" placeholder="请选择" clearable>
              <ElOption
                v-for="source in sourceList"
                :label="source.label"
                :value="source.value"
                :index="source.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="状态">
            <ElSelect v-model="filterParams.status" placeholder="请选择" clearable>
              <ElOption
                v-for="status in statusList"
                :label="status.label"
                :value="status.value"
                :index="status.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="类型">
            <ElSelect v-model="filterParams.sort" placeholder="请选择" clearable>
              <ElOption
                v-for="sort in sortList"
                :label="sort.label"
                :value="sort.value"
                :index="sort.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElForm>
      </div>
      <div class="operation-area">
        <ElInput
          placeholder="搜索字典名称或编码"
          v-model="filterParams.nameOrCode"
          style="width: 200px"
          size="default"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton icon="UploadFilled" size="default">上传</ElButton>
        <ElButton
          icon="CirclePlus"
          type="primary"
          size="default"
          @click="visiable = true"
        >
          新增EBS字典
        </ElButton>
      </div>
    </div>
    <div class="table-content">
      <ElTable :data="tableData" border>
        <ElTableColumn label="单位工程名称" width="250" prop="name">
          <template #default="scope">
            <div class="name-content">
              <span class="icon iconfont icon-file-ebs"></span>
              <span class="name">{{ scope.row.name }}</span>
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn label="编码" width="120" prop="code"></ElTableColumn>
        <ElTableColumn label="类型" width="120" prop="sort">
          <template #default="scope">
            <span>
              {{ sortList.find((sort) => sort.value === scope.row.sort)?.label }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="权限" width="120" prop="auth">
          <template #default="scope">
            <span>
              {{ authList.find((auth) => auth.value === scope.row.auth)?.label }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="状态" width="120" prop="auth">
          <template #default="scope">
            <ElTag>
              {{ authList.find((auth) => auth.value === scope.row.auth)?.label }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="创建人" width="120" prop="creator"></ElTableColumn>
        <ElTableColumn label="来源" width="120" prop="source"></ElTableColumn>
        <ElTableColumn align="right" label="操作">
          <template #default="scope">
            <ElButton></ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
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
  </div>
  <ElDialog v-model="visiable" title="Shipping address" width="500">
    <ElForm :model="currentEbsItem" size="default" label-width="auto" :rules="rules">
      <ElFormItem label="单位工程名称" prop="projectName">
        <ElInput v-model="currentEbsItem.projectName" />
      </ElFormItem>
      <ElFormItem label="编码" prop="code">
        <ElInput v-model="currentEbsItem.code" />
      </ElFormItem>
      <ElFormItem label="类型" prop="sort">
        <ElSelect v-model="currentEbsItem.sort" placeholder="请选择">
          <ElOption
            v-for="sort in sortList"
            :label="sort.label"
            :value="sort.value"
          ></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="创建人" prop="creator">
        <ElInput v-model="currentEbsItem.creator" />
      </ElFormItem>
      <ElFormItem label="权限" prop="auth">
        <ElSelect v-model="currentEbsItem.auth" placeholder="请选择">
          <ElOption
            v-for="auth in authList"
            :label="auth.label"
            :value="auth.value"
          ></ElOption>
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="备注" prop="remark">
        <ElInput v-model="currentEbsItem.remark" type="textarea" :rows="2" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="visiable = false">Cancel</ElButton>
        <ElButton type="primary" @click="visiable = false">Confirm</ElButton>
      </div>
    </template>
  </ElDialog>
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
  ElPagination
} from 'element-plus'
import type { FormRules } from 'element-plus'
interface filterCondition {
  nameOrCode?: string
  sort?: string
  source?: string
  status?: string
  auth?: string
}

interface auth {}

interface EbsStatus {
  value: string
  label: string
}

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

interface Pagination {
  currentPage: number
  pageSize: number
  pageSizes: Array<number>
  total: number
}

const filterParams: filterCondition = {}
const tableData = ref<Array<EbsItem>>([])
const sortList = ref<Array<EbsStatus>>([])
const sourceList = ref<Array<EbsStatus>>([])
const statusList = ref<Array<EbsStatus>>([])
const authList = ref<Array<EbsStatus>>([])
const currentEbsItem = reactive<EbsItem>({
  projectName: '',
  code: '',
  sort: '',
  auth: '',
  status: '',
  source: '',
  remark: ''
})
const visiable = ref<boolean>(false)
const pagination = ref<Pagination>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  total: 0
})
const loadTableData = () => {}
const rules = reactive<FormRules<EbsItem>>({
  projectName: [{ required: true, trigger: 'change', message: '请输入' }],
  code: [{ required: true, trigger: 'change', message: '请输入' }],
  sort: [{ required: true, trigger: 'change', message: '请输入' }],
  auth: [{ required: true, trigger: 'change', message: '请输入' }],
  source: [{ required: true, trigger: 'change', message: '请输入' }],
  creator: [{ required: true, trigger: 'change', message: '请输入' }]
})
onMounted(() => {})
</script>
<style lang="scss" scoped>
.ebs-table {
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
