<template>
  <div class="filter">
    <ElForm inline>
      <ElFormItem>
        <i class="iconfont icon-shaixuan"></i>
        <span class="px-2 text">筛选:</span>
      </ElFormItem>
      <ElFormItem>
        <NoBorderSelect
          v-model:value="form.type"
          placeholder="文件类型"
          multiple
          clearable
          no-border
          adjust-width
          :option-list="select.type"
          @change="handleFileTypeChange"
        ></NoBorderSelect>
      </ElFormItem>
      <ElFormItem>
        <ProjectPageDrawFilter
          v-model:value="form.subtype"
          placeholder="图纸类型"
          no-border
          adjust-width
          class="no-border-cascade"
          @change="handleTypeChange"
        />
      </ElFormItem>
    </ElForm>
  </div>
</template>

<script lang="ts" setup>
import NoBorderSelect from './conponents/NoBorderSelect.vue'
const emits = defineEmits(['filter-change'])
const form = ref({
  type: [],
  subtype: ''
})
const select = ref({
  type: [
    { label: '模型文件', value: 'model' },
    { label: '图纸文件', value: 'drawing' },
    { label: '文档文件', value: 'file' }
  ]
})

const handleFileTypeChange = () => {
  nextTick(() => {
    emits('filter-change')
  })
}

const handleTypeChange = () => {
  nextTick(() => {
    emits('filter-change')
  })
}

defineExpose({
  form,
  select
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
            &::placeholder {
              color: var(--el-input-text-color);
            }
          }
        }
      }
      .no-border-select {
        .el-select__wrapper {
          .el-select__placeholder {
            text-align: left;
            font-size: 14px;
            color: var(--el-input-text-color);
          }
        }
      }
    }
  }
}
</style>
