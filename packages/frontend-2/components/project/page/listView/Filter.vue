<template>
  <div class="filter">
    <ElForm inline>
      <ElFormItem>
        <i class="iconfont icon-shaixuan"></i>
        <span class="px-2 text">筛选:</span>
      </ElFormItem>
      <ElFormItem>
        <NoBorderSelect
          v-model:value="form.fileType"
          placeholder="文件类型"
          multiple
          clearable
          no-border
          adjust-width
          :option-list="select.fileType"
        ></NoBorderSelect>
      </ElFormItem>
      <ElFormItem>
        <ProjectPageDrawFilter
          v-model:value="form.cadType"
          placeholder="图纸类型"
          no-border
          adjust-width
          class="no-border-cascade"
          @change="handleFilterChange"
        />
      </ElFormItem>
    </ElForm>
  </div>
</template>

<script lang="ts" setup>
import NoBorderSelect from './conponents/NoBorderSelect.vue'
const form = ref({
  fileType: '',
  cadType: ''
})
const select = ref({
  fileType: [
    { label: '模型文件', value: 'model' },
    { label: '图纸文件', value: 'dwg' },
    { label: '文档文件', value: 'doc' }
  ]
})
</script>

<style scoped lang="scss">
.filter {
  :deep .el-form {
    &-item {
      margin-right: 16px;
      margin-bottom: 16px;
      .icon-shaixuan {
        font-size: 20px;
      }
      .text {
        font-size: 14px;
        color: #182230;
      }
      .no-border-cascade {
        .el-input {
          .el-input__wrapper,
          .el-input__wrapper.is-hovering {
            box-shadow: none !important;
            /*padding: 0;*/
            background-color: transparent !important;
          }
          .el-input__inner {
            text-align: left;
            font-size: 14px;
          }
        }
      }
    }
  }
}
</style>
