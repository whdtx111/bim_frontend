<template>
  <div class="bom-list table">
    <BomCategoryTable :edit-config="table.editConfig" keep-source />
  </div>
</template>

<script lang="ts" setup>
import BomCategoryTable from '../bomInfo/BomCategoryTable.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.value?.currentNode.data ?? {})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value?.id,
  (id) => {
    if (id) {
      dataTemplateMixStore.getBomTableColumn()
    }
  },
  {
    immediate: true
  }
)

const table = ref({
  editConfig: {
    trigger: 'click',
    mode: 'cell',
    showStatus: true,
    showIcon: false
    /*beforeEditMethod ({ columnIndex }) {
      if (columnIndex === 1) {
        return false
      }
      return true
    }*/
  }
})
</script>

<style scoped lang="scss">
.bom-list {
  height: calc(100% - 34px);
  background-color: #fff;
  box-shadow: 0px 0px 12px 0px #0000001f;
}
</style>
