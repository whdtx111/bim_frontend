<template>
  <div class="bom-list table">
    <BomCategoryTable v-bind="$attrs" />
  </div>
</template>

<script lang="ts" setup>
import BomCategoryTable from '../bomInfo/BomCategoryTable.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

const { isBomType, currentTreeNodeData } = storeToRefs(dataTemplateMixStore)

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value?.id,
  (id) => {
    if (id && isBomType.value) {
      dataTemplateMixStore.getTableColumn()
      dataTemplateMixStore.getBomTableData()
    }
  },
  {
    immediate: true
  }
)
</script>

<style scoped lang="scss">
.bom-list {
  height: calc(100% - 34px);
  background-color: #fff;
  box-shadow: 0px 0px 12px 0px #0000001f;
}
</style>
