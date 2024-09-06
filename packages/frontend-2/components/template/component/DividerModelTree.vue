<template>
    <div class = "divider-model-tree">
        <el-tabs v-model = "tabs.active">
            <el-tab-pane :label = "title" :name = "name" v-for = "{title,name,tree} in data" :key = "title" />
        </el-tabs>
      <TemplateComponentModelTree  ref = "modelTreeRef" class = "!h-[340px]" :tree-data = "treeData" v-bind = "$attrs"></TemplateComponentModelTree>
    </div>
</template>

<script lang="ts" setup>
  const props :any = defineProps({
    data : {
      type : Array
    }
  })

  const modelTreeRef = ref()

  const tabs = ref({
    active : 'related'
  })

  const treeData = computed(()=>{
    const {active} = unref(tabs)
    if(active) {
      return props.data.find((item:any)=>item.name === active)?.tree
    }
    return []
  })

  const getCheckedNodes = () => modelTreeRef.value.getCheckedNodes()

  const setCheckedKeys = (data : any) => modelTreeRef.value.setCheckedKeys(data)

  const setExpandedKeys = (data : any) => modelTreeRef.value.setExpandedKeys(data)

  const filter = (value : any) => modelTreeRef.value.filter(value)

  defineExpose({
    getCheckedNodes,
    setCheckedKeys,
    setExpandedKeys,
    filter
  })

</script>

<style scoped lang="scss">
  .divider-model-tree {
    height: calc(100% - 56px);
    :deep .el-tabs{
      &__header{
        margin-bottom: 0;
      }
    }
  }
</style>
