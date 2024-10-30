<template>
  <ElDrawer v-model="visible" title="分配分类编码">
    <ElTabs v-model="activeTab">
      <ElTabPane label="直接赋码" name="1">
        <div class="bind-code-container">
          <div class="box">
            <ElInput v-model="modelTreeKeyword" />
            <ElTree
              :data="modelTreeData"
              :filter-node-method="filterModelNode"
              ref="modelTreeRef"
              :props="defaultProps"
            >
              <template #default="{ node, data }">
                <template v-if="(node.children || []).length">
                  <ElRadio :value="node.id" v-model="singleComponentId">
                    {{ node.name }}
                  </ElRadio>
                </template>
                <template v-else>{{ node.name }}</template>
              </template>
            </ElTree>
          </div>
          <div class="operation"></div>
          <div class="box">
            <ElSelect v-model="selectedCodeId" filterable>
              <ElOption
                v-for="item in codeList"
                :value="item.id"
                :label="item.name"
              ></ElOption>
            </ElSelect>
            <ElTree
              :data="codeTreeData"
              :filter-node-method="filterCodeNode"
              ref="codeTreeRef"
              :props="defaultProps"
            >
              <template #default="{ node, data }">
                <template v-if="(node.children || []).length">
                  <ElRadio :value="node.id" v-model="singleCodeId">
                    {{ node.name }}
                  </ElRadio>
                </template>
                <template v-else>{{ node.name }}</template>
              </template>
            </ElTree>
          </div>
        </div>
      </ElTabPane>
      <ElTabPane label="批量赋流水码" name="2">
        <div class="random-content">
          <div class="form-content"></div>
          <div class="table-content table"></div>
        </div>
      </ElTabPane>
    </ElTabs>
  </ElDrawer>
</template>

<script lang="ts" setup>
import { ElTree } from 'element-plus'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
interface Tree {
  [key: string]: any
}
const defaultProps = {
  children: 'children',
  label: 'label'
}
const visible = ref<boolean>(false)
const activeTab = ref<'1' | '2'>('1')
const initialSelectedStructures = ref<Array<string>>([])
const codeTreeData = ref<Array<any>>([])
const codeList = ref<Array<any>>([])
const selectedCodeId = ref<string>('')
const modelTreeData = ref<Array<any>>([])
const randoomCodeId = ref<string>('')
const modelTreeKeyword = ref<string>('')
const selectedComponentList = ref<Array<any>>([])

const getSelectedStructures = () => []
const tabDisabled = ref<boolean>(true)
const loadCodeTreeData = async (id: string) => {}
const bindSingleCode = () => {}
const singleComponentId = ref<string>('')
const singleCodeId = ref<string>('')
const modelTreeRef = ref<InstanceType<typeof ElTree>>()
const codeTreeRef = ref<InstanceType<typeof ElTree>>()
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
watch(
  () => selectedCodeId.value,
  (newVal: string | undefined) => {
    if (newVal) {
      loadCodeTreeData(newVal)
    }
  }
)
watch(modelTreeKeyword, (val) => {
  modelTreeRef.value!.filter(val)
})
watch(codeTreeData, (val) => {
  codeTreeRef.value!.filter(val)
})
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

const getSelectedComponents = () => {
  return []
}
const filterModelNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.label.includes(value)
}
const filterCodeNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.label.includes(value)
}

const loadCodeList = async () => {}
const open = () => {
  visible.value = true
  const selectedComponents = getSelectedComponents()
  const selectedComponentsLen = selectedComponents.length
  if (selectedComponentsLen > 0) {
    tabDisabled.value = true
    if (selectedComponentsLen === 1) {
      activeTab.value = '1'
    } else {
      activeTab.value = '2'
    }
  } else {
    tabDisabled.value = false
  }
}

onMounted(() => {
  loadCodeList()
})

defineExpose({ open })
const assignCode = () => {}
</script>
<style scoped lang="scss">
.bind-code-container {
  display: flex;
  width: 960px;

  .box {
    width: 400px;
    height: 520px;
    background: var(---10, #f2f4f7);
  }

  .operation {
    display: flex;
    flex-direction: column;
    width: 120px;
    height: calc(70vh - 52px);
    align-items: center;
    justify-content: center;

    .el-button + .el-button {
      margin: 12px 0 0 0;
    }
  }
}
</style>
