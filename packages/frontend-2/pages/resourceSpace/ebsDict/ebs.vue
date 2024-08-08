<template>
  <div class="ebs-table">
    <div class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElButton text icon="Filter" @click="loadTableData">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>
          <el-form-item label="类型">
            <el-select v-model="filterParams.sort" placeholder="请选择" clearable>
              <el-option
                v-for="sort in sortList"
                :label="sort.label"
                :value="sort.value"
                :index="sort.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="来源">
            <el-select v-model="filterParams.source" placeholder="请选择" clearable>
              <el-option
                v-for="source in sourceList"
                :label="source.label"
                :value="source.value"
                :index="source.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="filterParams.status" placeholder="请选择" clearable>
              <el-option
                v-for="status in statusList"
                :label="status.label"
                :value="status.value"
                :index="status.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="filterParams.sort" placeholder="请选择" clearable>
              <el-option
                v-for="sort in sortList"
                :label="sort.label"
                :value="sort.value"
                :index="sort.value"
              />
            </el-select>
          </el-form-item>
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
        <ElButton icon="CirclePlus" type="primary" size="default">新增EBS字典</ElButton>
      </div>
    </div>
    <div class="table-content">
      <ElTable :data="tableData">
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
  </div>
</template>
<script setup lang="ts">
import {
  ElTable,
  ElSelect,
  ElInput,
  ElDialog,
  ElButton,
  ElForm,
  ElFormItem,
  ElIcon,
  ElDivider,
  ElTag
} from 'element-plus'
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
  creator: string
  source: string
}

const { ElTableColumn } = ElTable
const filterParams: filterCondition = {}
const tableData = ref<Array<EbsItem>>([])
const sortList = ref<Array<EbsStatus>>([])
const sourceList = ref<Array<EbsStatus>>([])
const statusList = ref<Array<EbsStatus>>([])
const authList = ref<Array<EbsStatus>>([])
const loadTableData = () => {}

onMounted(() => {})
</script>
<style lang="scss" scoped>
.ebs-table {
  padding: 12px 0;
  .table-header {
    display: flex;
    justify-content: space-between;
    line-height: 32px;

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
}
</style>
