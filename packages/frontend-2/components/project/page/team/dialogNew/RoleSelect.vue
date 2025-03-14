<template>
  <ElSelect
    v-bind="$attrs"
    v-model="getRole"
    class="w-full no-border-select"
    :suffix-icon="disabled ? null : CaretBottom"
    fit-input-width
    :show-arrow="false"
    :disabled="disabled"
  >
    <ElOption
      v-for="{ name, label } in roleList"
      :key="name"
      :value="name"
      :label="label"
    ></ElOption>
  </ElSelect>
</template>

<script lang="ts" setup>
import { CaretBottom } from '@element-plus/icons-vue'
import { reduce } from 'lodash-es'
import { roleSelectItems } from '~/lib/projects/helpers/components'

const emits = defineEmits(['update:role'])
const props = defineProps({
  role: {
    type: String
  },
  roleList: {
    type: Array
  },
  hideRemove: Boolean,
  disabled: Boolean
})

const items = ref(
  reduce(
    roleSelectItems,
    (results, item) => {
      if (!props.hideRemove || item.id !== 'delete') {
        results[item.id] = item
      }
      return results
    },
    {} as typeof roleSelectItems
  )
)

const getRole = computed({
  get: () => {
    return props.role
  },
  set: (newVal) => emits('update:role', newVal)
})
</script>

<style scoped lang="scss">
.no-border-select {
  :deep .el-select__wrapper,
  :deep .el-select__wrapper.is-hovering {
    box-shadow: none !important;
    /*padding: 0;*/
    background-color: transparent !important;
  }
  :deep .el-select__selected-item.el-select__placeholder {
    text-align: right;
    font-size: 14px;
    font-weight: 500;
  }
}
</style>
