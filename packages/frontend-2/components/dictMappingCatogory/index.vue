<template>
  <ClientOnly>
    <ElDialog v-model="visible" width="860" title="字典映射Category">
      <div class="area">
        <div class="tree">
          <ElTree
            :current-node-key="currentKey"
            :data="dicData"
            @node-click="nodeClick"
            highlight-current
            @current-change="loadNodeMapping"
          ></ElTree>
        </div>
        <div class="operation"></div>
        <div class="list">
          <h4>选择Category分类</h4>
          <ElInput v-model="catogoryKeyword" placeholder="搜索名称"></ElInput>
          <ElCheckboxGroup v-model="selectedList">
            <ElCheckbox
              v-for="catogory in shownCatogoryList"
              :value="catogory.value"
              :label="catogory.label"
            ></ElCheckbox>
          </ElCheckboxGroup>
        </div>
      </div>
    </ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import { ElDialog, ElTree, ElButton, ElCheckboxGroup, ElCheckbox } from 'element-plus'
import { getEbsDetail, getCatorogyList } from '~~/lib/auth/services/ebs'
import type { EbsItem, Catogory } from '~~/lib/auth/services/ebs'
import type Node from 'element-plus/es/components/tree/src/model/node'
import { TreeNodeData } from 'element-plus/es/components/tree/src/tree.type'
const props = defineProps<{
  dictId: number
}>()

const visible = ref<boolean>(false)
const dicData: EbsItem[] | unknown[] = []
const treeKeyword = ref<string>('')
const catogoryKeyword = ref<string>('')
const catogoryList = ref<Array<Catogory>>([])
const currentKey = ref<string>()
const selectedList = ref<Array<string>>([])

const nodeClick = (nodeData: TreeNodeData, node: Node) => {
  currentKey.value = (nodeData.children || []).length ? nodeData.key : ''
}

const loadNodeMapping = (nodeData: TreeNodeData, node: Node) => {}

watch(
  () => visible,
  async (newVal) => {
    if (newVal && props.dictId) {
      const data = await getEbsDetail(props.dictId)
    }
  }
)

const shownCatogoryList = computed(() => {
  return catogoryList.value.filter((item) => item.value.includes(catogoryKeyword.value))
})

const open = () => {
  visible.value = true
}

const relate = () => {
  const nodeId = currentKey.value
}

onMounted(async () => {
  const data = await getCatorogyList()
  catogoryList.value = data
})
</script>
<style lang="scss" scoped>
.area {
  display: flex;

  .tree {
    width: 400px;
    background: #f2f4f7;
    overflow-x: auto;
  }
}
</style>
