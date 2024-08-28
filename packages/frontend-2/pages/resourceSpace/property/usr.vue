<template>
  <div class="user-table">
    <div class="table-header"></div>
    <div class="table-content table"></div>
    <div class="table-footer"></div>
  </div>
</template>
<script setup lang="ts">
import '~/assets/css/common.scss'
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
import type { UserProperty } from '~~/lib/auth/services/property'

const tableData = ref<Array<UserProperty>>([])
</script>
<style lang="scss" scoped>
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
    box-shadow: 0px -2px 4px 0px rgba(0, 0, 0, 0.1) inset;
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
