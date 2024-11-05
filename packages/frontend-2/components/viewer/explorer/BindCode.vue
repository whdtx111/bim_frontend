<template>
  <ElDialog v-model="visible" title="分配分类编码" width="1000px" append-to-body>
    <ElTabs v-model="activeTab">
      <ElTabPane label="直接赋码" name="1" :disabled="tabDisabled">
        <div class="bind-code-container">
          <div class="box">
            <ElInput v-model="modelTreeKeyword" />
            <ElTree
              :data="modelTreeData"
              :filter-node-method="filterModelNode"
              ref="modelTreeRef"
              :props="modelTreeProps"
              node-key="label"
            >
              <template #default="{ node, data }">
                <template v-if="(data.children || []).length === 0">
                  <ElRadio
                    :value="data.label"
                    v-model="singleComponentId"
                    :class="data.label"
                  >
                    {{ data.label }}
                  </ElRadio>
                </template>
                <template v-else>{{ data.label }}</template>
              </template>
            </ElTree>
          </div>
          <div class="operation">
            <ElButton type="primary">绑定</ElButton>
          </div>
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
              default-expand-all
              ref="codeTreeRef"
              :props="codeProps"
            >
              <template #default="{ node, data }">
                <template v-if="(data.children || []).length === 0">
                  <ElRadio :value="data.code" v-model="singleCode">
                    <span style="white-space: pre">
                      {{ data.code + '  ' + data.name }}
                    </span>
                  </ElRadio>
                </template>
                <template v-else>
                  <span style="white-space: pre">
                    {{ data.code + '  ' + data.name }}
                  </span>
                </template>
              </template>
            </ElTree>
          </div>
        </div>
      </ElTabPane>
      <ElTabPane label="批量赋流水码" name="2" :disabled="tabDisabled">
        <div class="random-content">
          <div class="box relative">
            <ElSelect v-model="randomCodeId">
              <ElOption
                v-for="item in codeList"
                :value="item.id"
                :label="item.name"
              ></ElOption>
            </ElSelect>
            <div class="tree-content">
              <ElTree
                :data="randomCodeTreeData"
                :filter-node-method="filterRandomCodeNode"
                ref="randomCodeTreeRef"
                :props="modelTreeProps"
              >
                <template #default="{ node, data }">
                  <template v-if="(data.children || []).length === 0">
                    <ElRadio :value="data.code" v-model="randomCode">
                      {{ data.code + '  ' + data.name }}
                    </ElRadio>
                  </template>
                  <template v-else>{{ data.code + '  ' + data.name }}</template>
                </template>
              </ElTree>
            </div>
            <div class="random-form">
              <h3>流水码配置</h3>
              <ElForm :model="randomForm" :inline="true" label-width="auto">
                <ElFormItem label="起始数字">
                  <ElInput
                    style="width: 60px"
                    v-model="randomForm.startCount"
                    :formatter="(value: string) => value.replace(/[^0-9]/g, '')"
                  ></ElInput>
                </ElFormItem>
                <ElFormItem label="步进数字">
                  <ElInput
                    style="width: 60px"
                    v-model="randomForm.stepCount"
                    :formatter="(value: string) => value.replace(/[^0-9]/g, '')"
                  ></ElInput>
                </ElFormItem>
                <ElFormItem label="前缀">
                  <ElInput style="width: 60px" v-model="randomForm.preFix"></ElInput>
                </ElFormItem>
                <ElFormItem label="后缀">
                  <ElInput style="width: 60px" v-model="randomForm.subFix"></ElInput>
                </ElFormItem>
              </ElForm>
              <ElButton type="primary" @click="bindRandomCode">赋流水码</ElButton>
            </div>
          </div>
          <div class="box table">
            <ElTable :data="selectedElementParameter" ref="elementsTable">
              <ElTableColumn type="selection" width="55" />
              <ElTableColumn
                label="elementId"
                prop="elementId"
                width="100"
              ></ElTableColumn>
              <ElTableColumn
                label="category"
                prop="category"
                width="100"
              ></ElTableColumn>
              <ElTableColumn label="type" prop="category" width="100"></ElTableColumn>
              <ElTableColumn
                label="编码"
                prop="code"
                style="width: 60px"
              ></ElTableColumn>
              <ElTableColumn label="状态" prop="status" style="width: 60px">
                <template #default="scope">
                  <ElTag :type="scope.row.status === 1 ? 'warning' : 'success'">
                    {{ scope.row.status === 1 ? '未赋码' : '已赋码' }}
                  </ElTag>
                </template>
              </ElTableColumn>
            </ElTable>
          </div>
        </div>
      </ElTabPane>
    </ElTabs>
  </ElDialog>
</template>

<script lang="ts" setup>
import { ElTree, ElDialog } from 'element-plus'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import {
  configElementsParameters,
  getAllClassifyCodeList,
  getClassifyCodeConfigById,
  getElementsParameters,
  getEncodingElement
} from '~~/lib/auth/services/codeSys'
import { listToTree } from '~~/lib/core/helpers/tree'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
const { activeUser } = useActiveUser()

interface Tree {
  [key: string]: any
}
const modelTreeProps = {
  id: 'label',
  children: 'children',
  label: 'label'
}
const codeProps = {
  id: 'id',
  children: 'children',
  label: 'name'
}
const route = useRoute()
const elementsTable = ref()
const streamId = computed(() => (route.params.id || '') as string)
const branchId = computed(() => (route.params.modelId || '') as string)
const visible = ref<boolean>(false)
const activeTab = ref<'1' | '2'>('1')
const initialSelectedStructures = ref<Array<string>>([])
const codeTreeData = ref<Array<any>>([])
const randomCodeTreeData = ref<Array<any>>([])
const codeList = ref<Array<any>>([])
const selectedCodeId = ref<string>('')
const modelTreeData = ref<Array<any>>([])
const randomCodeId = ref<string>('')
const modelTreeKeyword = ref<string>('')
const codeTreeKeyword = ref<string>('')
const randomTreeKeyword = ref<string>('')
const selectedElementParameter = ref<Array<any>>([])
const randomForm = reactive({ startCount: '', stepCount: '', preFix: '', subFix: '' })
const getAllSelectedElements = () => {
  return selectedObjects.value
}
const tabDisabled = ref<boolean>(true)
const loadCodeTreeData = async (id: string) => {
  const rules = await getClassifyCodeConfigById(id)
  const modifiedRules = listToTree(rules)
  codeTreeData.value = modifiedRules
}
const loadRandomCodeTreeData = async (id: string) => {
  const rules = await getClassifyCodeConfigById(id)
  const modifiedRules = listToTree(rules)
  codeTreeData.value = modifiedRules
}
const bindSingleCode = () => {}
const singleComponentId = ref<string>('')
const singleCode = ref<string>('')
const randomCode = ref<string>('')
const modelTreeRef = ref<InstanceType<typeof ElTree>>()
const codeTreeRef = ref<InstanceType<typeof ElTree>>()
const randomCodeTreeRef = ref<InstanceType<typeof ElTree>>()
const modifyUser = activeUser.value.name
const store = useAppStore()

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
const getSelectedElementIds = elementsTable.value?.getSelectionRows()
watch(modelTreeKeyword, (val) => {
  modelTreeRef.value!.filter(val)
})
watch(codeTreeKeyword, (val) => {
  codeTreeRef.value!.filter(val)
})
watch(randomTreeKeyword, (val) => {
  randomCodeTreeRef.value!.filter(val)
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
  () => randomCodeId.value,
  (newVal) => {
    if (newVal) {
      loadRandomCodeTreeData(newVal)
    } else {
      codeTreeData.value = []
    }
  }
)
// watch(
//   () => visible.value,
//   (newVal) => {
//     if (newVal === true) {
//       const selectedStructures = getAllSelectedElements()
//       initialSelectedStructures.value = selectedStructures
//       if (selectedStructures.length <= 1) {
//         activeTab.value = '1'
//       } else {
//         activeTab.value = '2'
//         getSelectedComponentList(selectedStructures)
//       }
//     }
//   }
// )
const loadSelectedElementParameters = async () => {
  const params = {
    streamId: streamId.value,
    branchId: branchId.value,
    encodingId: randomCodeId.value,

    elementIds: getAllSelectedElements()?.map((item) => item.elementId)
  }
  const res = await getElementsParameters(params)
  if (res.length) {
    selectedElementParameter.value = res
  }
}
const clearRandomCodeId = () => {
  randomCodeId.value = ''
}
const clearSingleCodeId = () => {
  singleCode.value = ''
}
const getSingleElementCode = async () => {
  const elementId = getAllSelectedElements()[0]?.elementId
  const encodingId = selectedCodeId.value
  if (elementId && encodingId) {
    const params = {
      streamId: streamId.value,
      branchId: branchId.value,
      modifyUser,
      elementId,
      encodingId: selectedCodeId.value
    }
    const res = await getEncodingElement(params)
    if (res) {
      const { code } = res
      if (code) {
        singleCode.value = code
      }
    } else {
      clearSingleCodeId()
    }
  } else {
    clearSingleCodeId()
  }
}
watch(
  () => singleComponentId.value,
  (newVal) => {
    if (newVal) {
      getSingleElementCode()
    }
  }
)
watch(
  () => selectedCodeId.value,
  (newVal) => {
    if (newVal) {
      getSingleElementCode()
    }
  }
)

const getComponentsTree = async () => {
  const modelData = await store.getElementTree()
  console.log(modelData)

  modelTreeData.value = modelData
}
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
const filterRandomCodeNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.label.includes(value)
}

const loadCodeList = async () => {
  const res = await getAllClassifyCodeList()
  codeList.value = res
  if (res.length) {
    const newCodeTreeData = await getClassifyCodeConfigById(res[0].id as string)
    const treeData = listToTree(newCodeTreeData)
    codeTreeData.value = treeData
    randomCodeTreeData.value = treeData
  }
}
const open = () => {
  visible.value = true
  const selectedElements = getAllSelectedElements()
  console.log(selectedElements)
  const selectedComponentsLen = selectedElements.length
  if (selectedComponentsLen > 0) {
    tabDisabled.value = true
    if (selectedComponentsLen === 1) {
      activeTab.value = '1'
      nextTick(() => {
        const id = selectedElements[0].elementId as string
        singleComponentId.value = id

        modelTreeRef.value?.setCurrentKey(id)
        nextTick(() => {
          setTimeout(() => {
            const divElement = document.querySelector(`div[data-key="${id}"]`)
            divElement?.scrollIntoView({ block: 'center' })
          })
        })
      })
    } else {
      activeTab.value = '2'
      loadSelectedElementParameters()
    }
  } else {
    tabDisabled.value = false
  }
}
const formatString = (m: number, n: string) => {
  // 将m转为字符串
  let mStr = m.toString()
  // 获取n的长度
  let nLength = n.length

  // 如果m的长度小于n的长度
  if (mStr.length < nLength) {
    // 计算要补0的个数
    let zerosNeeded = nLength - mStr.length
    // 返回由0和m组成的字符串
    return '0'.repeat(zerosNeeded) + mStr
  } else {
    // 如果m的长度大于或等于n的长度，直接返回m
    return mStr
  }
}
const bindRandomCode = async () => {
  const selectedElements = getSelectedElementIds()
  if (selectedElements.length === 0) {
    return
  }
  const data = selectedElements.map((id: string, index: number) => {
    let count = 0
    count = Number(randomForm.startCount) + Number(randomForm.stepCount) * index
    const newCount = formatString(count, randomForm.startCount)
    return {
      elementId: id,
      code: newCount
    }
  })
  const params = {
    data,
    streamId: streamId.value,
    branchId: branchId.value,
    modifyUser,
    encodingId: randomCodeId.value
  }
  const res = await configElementsParameters(params)
  if (res) {
    loadSelectedElementParameters()
  }
}
onMounted(() => {
  console.log('mounted')
  loadCodeList()
  getComponentsTree()
})

defineExpose({ open, visible })
const assignCode = () => {}
</script>
<style scoped lang="scss">
.random-content,
.bind-code-container {
  display: flex;
  width: 960px;

  .relative {
    position: relative;
    width: 308px;

    .random-form {
      position: absolute;
      bottom: 8px;
    }

    .tree-content {
      height: 360px;
      overflow: auto;
    }
  }
  .box {
    width: 400px;
    height: 520px;
    background: var(---10, #f2f4f7);
    overflow-y: auto;
  }

  .table {
    width: 600px;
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
