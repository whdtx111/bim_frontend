<template></template>

<script lang="ts" setup>
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'

const visible = ref<boolean>(false)
const activeTab = ref<'1' | '2'>('1')
const initialSelectedStructures = ref<Array<string>>([])
const codeTreeData = ref<Array<any>>([])
const selectedCodeId = ref<string>('')

const {
  viewer: { instance },
  ui: {
    filters: { selectedObjects },
    decomposeObjectIds,
    treeData,
    treeNodeDict,
    revitData
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()

const getSelectedStructures = () => []
const loadCodeTreeData = async (id: string) => {}
const bindSingleCode = () => {}
watch(
  () => selectedCodeId.value,
  (newVal) => {
    if (newVal) {
      loadCodeTreeData(newVal)
    } else {
      codeTreeData.value = []
    }
  }
)
watch(
  () => visible.value,
  (newVal) => {
    if (newVal === true) {
      const selectedStructures = getSelectedStructures()
      initialSelectedStructures.value = selectedStructures
      if (selectedStructures.length <= 1) {
        activeTab.value = '1'
      } else {
        activeTab.value = '2'
      }
    }
  }
)

const assignCode = () => {}
</script>
<style scoped lang="scss"></style>
