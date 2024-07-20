<template>
  <ElTreeV2
    :data="tree.data"
    node-key="id"
    class="pl-3 py-3 !bg-transparent max-h-full"
    :empty-text="'未搜索到匹配结果'"
    :height = "370"
  ></ElTreeV2>
</template>
<script lang="ts" setup>
  const tree = ref({
    data : []
  })
</script>

<style scoped>

</style>
