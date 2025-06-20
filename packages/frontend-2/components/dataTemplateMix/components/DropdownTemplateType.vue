<template>
  <ElDropdown
    size="default"
    popper-class = "dropdown"
    :popper-options = "{modifiers: [
        {
          name: 'offset',
          options: {
            offset    // [水平偏移, 垂直偏移]
          }
        }
      ]}"
    v-bind = "$attrs"
  >
    <slot></slot>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem disabled content="wbs">工程实体分解模板(WBS)</ElDropdownItem>
        <ElDropdownItem command="bom">物料清单模板(BOM)</ElDropdownItem>
        <ElDropdownItem command="custom">自定义模板</ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<script lang="ts" setup>
  defineProps({
    offset : {
      type : Array,
      default : () => [0, 6]
    }
  })
</script>

<style scoped lang="scss">
.el-dropdown{
  &:focus-visible {
    outline : none;
  }
}
</style>
<style>
  .dropdown {
    .el-popper__arrow{
      display: none;
    }
  }
</style>
