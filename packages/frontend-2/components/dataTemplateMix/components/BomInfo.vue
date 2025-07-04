<template>
  <div class="bom-info">
    <ElSplitter>
      <ElSplitterPanel :size="240" :min="240" class="left">
        <BomCategoryTree v-bind="$attrs" />
      </ElSplitterPanel>
      <ElSplitterPanel :min="500" class="right" :resizable="false"></ElSplitterPanel>
    </ElSplitter>
  </div>
</template>

<script lang="ts" setup>
import { ElSplitter, ElSplitterPanel } from 'element-plus'
import BomCategoryTree from './bomInfo/BomCategoryTree.vue'
</script>

<style scoped lang="scss">
.bom-info {
  height: 100%;
  padding: 12px;
  :deep .el-splitter {
    border: 1px solid #d0d5dd;
    background-color: #f2f4f7;
    .el-splitter-bar__dragger {
      &:before {
        background-color: #d0d5dd;
        width: 1px;
      }
    }
    .left {
      background-color: #fff;
    }
    .right {
      display: flex;
      justify-content: center;
    }
  }
}
</style>
