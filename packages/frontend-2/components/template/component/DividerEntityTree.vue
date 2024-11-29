<template>
  <div class="divider-entity-tree">
    <section class="relative">
      <el-tabs v-model="tabs.active">
        <el-tab-pane
          :label="title"
          :name="name"
          v-for="{ title, name, tree } in data"
          :key="title"
        />
      </el-tabs>
      <div class="reset">
        <el-button type="text" plain icon="close" @click="handleReset">
          退出匹配
        </el-button>
      </div>
    </section>
    <TemplateComponentEntityTree
      ref="entityTreeRef"
      :tree-data="treeData"
      v-bind="$attrs"
    ></TemplateComponentEntityTree>
  </div>
</template>

<script lang="ts" setup>
const emits = defineEmits(['reset'])
const props: any = defineProps({
  data: {
    type: Array
  }
})

const entityTreeRef = ref()

const tabs = ref({
  active: 'related'
})

const treeData = computed(() => {
  const { active } = unref(tabs)
  if (active) {
    return props.data.find((item: any) => item.name === active)?.tree
  }
  return []
})

const filter = (value: any) => entityTreeRef.value.filter(value)
const getAllNodes = () => entityTreeRef.value.getAllNodes()

const handleReset = () => {
  emits('reset')
}

defineExpose({
  filter,
  getAllNodes
})
</script>

<style scoped lang="scss">
.divider-entity-tree {
  :deep .el-tabs {
    &__header {
      margin-bottom: 0;
    }
  }
  .reset {
    position: absolute;
    right: 0;
    top: 10px;
    z-index: 1;
  }
}
</style>
