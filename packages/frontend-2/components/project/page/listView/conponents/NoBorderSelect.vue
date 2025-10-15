<template>
  <ElSelect
    v-model="getValue"
    class="no-border-select"
    :disabled="disabled"
    :class="{ 'no-border-select': noBorder, 'adjust-width': adjustWidth }"
    v-bind="$attrs"
  >
    <ElOption
      v-for="{ value, label } in optionList"
      :key="value"
      :value="value"
      :label="label"
    ></ElOption>
  </ElSelect>
</template>

<script lang="ts" setup>
import { CaretBottom } from '@element-plus/icons-vue'
import { reduce } from 'lodash-es'
import { roleSelectItems } from '~/lib/projects/helpers/components'

const emits = defineEmits(['update:value'])
const props = defineProps({
  value: {
    type: String
  },
  optionList: {
    type: Array
  },
  hideRemove: Boolean,
  disabled: Boolean,
  noBorder: {
    type: Boolean,
    default: false
  },
  adjustWidth: {
    type: Boolean,
    default: false
  }
})

const getValue = computed({
  get: () => {
    return props.value
  },
  set: (newVal) => emits('update:value', newVal)
})
</script>

<style scoped lang="scss">
.no-border-select {
  :deep .el-select__wrapper,
  :deep .el-select__wrapper.is-hovering {
    box-shadow: none !important;
    /*padding: 0;*/
    background-color: transparent !important;
    .el-tag {
      color: #606266;
    }
  }
}
.adjust-width {
  width: auto;
  min-width: 105px;
  :deep .el-select__selected-item.el-select__placeholder {
    text-align: left;
    font-size: 14px;
  }
}
</style>
