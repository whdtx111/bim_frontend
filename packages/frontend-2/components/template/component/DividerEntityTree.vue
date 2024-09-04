<template>
  <div class = "divider-entity-tree">
    <el-tabs v-model = "tabs.active">
      <el-tab-pane :label = "title" :name = "name" v-for = "{title,name,tree} in data" :key = "title" />
    </el-tabs>
    <TemplateComponentEntityTree  ref = "modelTreeRef" class = "!h-[340px]" :tree-data = "treeData" v-bind = "$attrs"></TemplateComponentEntityTree>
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

</script>

<style scoped lang="scss">

</style>
