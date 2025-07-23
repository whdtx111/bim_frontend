<template>
  <div class="custom-info">
    <section class="flex-1 h-full w-full p-3">
      <ElSplitter v-if="!isEmpty(tree.data)">
        <ElSplitterPanel :size="240" :min="240" class="left">
          <CustomCategoryTree :data="tree.data" v-bind="$attrs" />
        </ElSplitterPanel>
        <ElSplitterPanel :min="500" class="right" :resizable="false">
          <BomCategoryTable />
        </ElSplitterPanel>
      </ElSplitter>
      <BomCategoryTable v-else />
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElSplitter, ElSplitterPanel } from 'element-plus'
import CustomCategoryTree from './customInfo/CustomCategoryTree.vue'
import BomCategoryTable from './bomInfo/BomCategoryTable.vue'
import { isEmpty } from 'lodash-es'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const dataTemplateMixStore = useDataTemplateMixStore()

const { currentTreeNodeData } = storeToRefs(dataTemplateMixStore)

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value?.id,
  (id) => {
    if (id) {
      dataTemplateMixStore.getCustomTableColumn()
    }
  },
  {
    immediate: true
  }
)

const tree = ref({
  data: []
})

const handleGetCustomCategoryTreeData = async () => {}

onMounted(() => {
  handleGetCustomCategoryTreeData()
})
</script>

<style scoped lang="scss">
.custom-info {
  height: 100%;
  display: flex;

  :deep .el-splitter {
    border: 1px solid #d0d5dd;

    .el-splitter-bar__dragger {
      &:before {
        background-color: #d0d5dd;
        width: 1px;
      }
    }

    .left {
      background-color: #fff;
    }

    .right {
      display: flex;
      justify-content: center;
      background-color: #fff;
    }
  }
}
</style>
