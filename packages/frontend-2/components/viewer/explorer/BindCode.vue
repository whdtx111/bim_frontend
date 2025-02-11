<template>
  <ElDialog
    v-model="visible"
    title="分配分类编码"
    width="1000px"
    append-to-body
    style="height: 680px"
    class="bindcode-dialog"
  >
    <div class="tab">
      <ElTabs v-model="activeTab" @tab-change="tabChange">
        <ElTabPane label="直接赋码" name="1">
          <div class="bind-code-container">
            <div class="box">
              <h3>模型结构</h3>
              <div class="header">
                <ElInput
                  v-model="modelTreeKeyword"
                  size="default"
                  style="width: 240px"
                  placeholder="搜索名称"
                  prefix-icon="Search"
                />
              </div>
              <ElTreeV2
                :data="modelTreeData"
                ref="modelTreeRef"
                :height="430"
                :props="modelTreeProps"
                :filter-method="filterMethod"
                show-checkbox
              >
                <template #default="{ node, data }">
                  <div class="flex flex-row justify-between items-center">
                    <div class="w-[180px] truncate" :title="data.label">
                      {{ data.label }}
                    </div>
                    <ElPopover
                      placement="top-start"
                      :width="200"
                      trigger="hover"
                      v-if="data.bindCode"
                      :content="`关联编码：${data.bindCode}`"
                    >
                      <template #reference>
                        <ElTag type="success">已赋码</ElTag>
                      </template>
                    </ElPopover>
                  </div>
                </template>
              </ElTreeV2>
            </div>
            <div class="operation">
              <ElButton type="primary" @click="bindEncodingElement" size="default">
                赋码
              </ElButton>
            </div>
            <div class="box">
              <h3>编码系统</h3>
              <div class="header">
                <ElSelect
                  v-model="selectedCodeId"
                  filterable
                  size="default"
                  style="width: 240px"
                >
                  <ElOption
                    v-for="item in codeList"
                    :value="item.id"
                    :label="item.name"
                  ></ElOption>
                </ElSelect>
                <ElInput
                  v-model="codeTreeKeyword"
                  size="default"
                  style="width: 200px; margin-left: 20px"
                  placeholder="搜索名称"
                  prefix-icon="Search"
                />
              </div>
              <ElScrollbar>
                <ElTreeV2
                  :data="codeTreeData"
                  default-expand-all
                  :height="430"
                  ref="codeTreeRef"
                  :props="codeProps"
                  :filter-method="filterCodeMethod"
                >
                  <template #default="{ node, data }">
                    <template v-if="(data.children || []).length === 0">
                      <ElRadio
                        :value="data.code"
                        v-model="singleCode"
                        @change="getName(data)"
                      >
                        <div
                          style="white-space: pre"
                          :title="data.code + '  ' + data.name"
                        >
                          {{ data.code + '  ' + data.name }}
                        </div>
                      </ElRadio>
                    </template>
                    <template v-else>
                      <div
                        style="white-space: pre"
                        :title="data.code + '  ' + data.name"
                      >
                        {{ data.code + '  ' + data.name }}
                      </div>
                    </template>
                  </template>
                </ElTreeV2>
              </ElScrollbar>
            </div>
          </div>
        </ElTabPane>
        <ElTabPane label="赋流水码" name="2">
          <div class="random-content">
            <div class="box relative gray">
              <ElSelect
                v-model="randomCodeId"
                size="default"
                style="width: 200px; margin: 8px 0 8px 12px"
              >
                <ElOption
                  v-for="item in codeList"
                  :value="item.id"
                  :label="item.name"
                ></ElOption>
              </ElSelect>
              <ElInput
                v-model="randomTreeKeyword"
                size="default"
                style="width: 100px; margin-left: 20px"
                placeholder="搜索名称"
                prefix-icon="Search"
              />
              <ElTreeV2
                :data="randomCodeTreeData"
                ref="randomCodeTreeRef"
                :props="codeProps"
                :height="290"
                :filter-method="filterCodeMethod"
              >
                <template #default="{ node, data }">
                  <template v-if="(data.children || []).length === 0">
                    <ElRadio :value="data.code" v-model="randomCode">
                      {{ data.code + '  ' + data.name }}
                    </ElRadio>
                  </template>
                  <template v-else>{{ data.code + '  ' + data.name }}</template>
                </template>
              </ElTreeV2>
              <div class="random-form">
                <h4>流水码配置</h4>
                <ElForm
                  :model="randomForm"
                  :inline="true"
                  label-width="auto"
                  size="default"
                  ref="formRef"
                >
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
                  <ElFormItem label="连接符">
                    <ElSelect style="width: 60px" v-model="randomForm.symbol">
                      <ElOption value="/">/</ElOption>
                      <ElOption value="-">-</ElOption>
                      <ElOption value="_">_</ElOption>
                      <ElOption value=".">.</ElOption>
                    </ElSelect>
                  </ElFormItem>
                </ElForm>
                <div style="width: 100%; text-align: center">
                  <ElButton
                    type="primary"
                    @click="bindRandomCode"
                    size="default"
                    style="width: 80%; margin: auto"
                  >
                    赋流水码
                  </ElButton>
                </div>
              </div>
            </div>
            <div class="box table">
              <label>构件列表</label>
              <ElTable
                :data="selectedElementParameter"
                ref="elementsTable"
                :height="500"
              >
                <ElTableColumn type="selection" width="55" />
                <ElTableColumn
                  label="elementId"
                  prop="elementId"
                  width="120"
                ></ElTableColumn>
                <ElTableColumn
                  label="category"
                  prop="category"
                  width="120"
                ></ElTableColumn>
                <ElTableColumn label="type" prop="type" width="100"></ElTableColumn>
                <ElTableColumn
                  label="编码"
                  prop="code"
                  style="width: 80px"
                ></ElTableColumn>
                <ElTableColumn label="状态" prop="status" style="width: 60px">
                  <template #default="scope">
                    <ElTag :type="!scope.row.code ? 'warning' : 'success'">
                      {{ !scope.row.code ? '未赋码' : '已赋码' }}
                    </ElTag>
                  </template>
                </ElTableColumn>
              </ElTable>
              <label class="footer">
                共
                <span style="color: #4080ff">{{ selectedRowLen }}</span>
                项
              </label>
            </div>
          </div>
        </ElTabPane>
      </ElTabs>
    </div>
  </ElDialog>
</template>

<script lang="ts" setup>
import { findUsefulIds } from '~~/lib/viewer/helpers/three'
import { ElTree, ElDialog, ElTreeV2 } from 'element-plus'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import {
  addEncodingElement,
  configElementsParameters,
  getAllClassifyCodeList,
  getClassifyCodeConfigById,
  getCodeLevelConfigById,
  getElementsParameters,
  getEncodingElement,
  filterCodeParameter
} from '~~/lib/auth/services/codeSys'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import '~/assets/css/common.scss'
import { TreeNodeData } from 'element-plus/es/components/tree-v2/src/types'

const { activeUser } = useActiveUser()

const bindCodeName = ref<string>('')
interface Tree {
  [key: string]: any
}
const modelTreeProps = {
  value: 'label',
  children: 'children',
  label: 'label'
}
const codeProps = {
  value: 'code',
  children: 'children',
  label: 'name'
}
const route = useRoute()
const elementsTable = ref()
const streamId = computed(() => (route.params.id || '') as string)
const branchId = computed(() => {
  const matchModel = resourceItems.value[0]?.modelId
  return matchModel || ''
})
const visible = ref<boolean>(false)
const activeTab = ref<'1' | '2'>('1')
const formRef = ref()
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
const randomForm = reactive({
  startCount: '',
  stepCount: '',
  preFix: '',
  subFix: '',
  symbol: '-'
})
const selectedRowLen = computed(() => {
  return elementsTable?.value?.getSelectionRows().length || 0
})
const getAllSelectedElements = () => {
  const nodes = instance.selection.selectedNodes
  const res = nodes.map((node) => {
    const elementId = findUsefulIds(node, revitData.value)
    if (elementId) return elementId
  })

  const elementIds = Array.from(new Set(res)).map((item) => {
    return revitData.value.id2RevitId[item]
  })
  return elementIds
}

//data：要遍历的数据， target：查找目标， result用于装查找结果的数组
const findParent = (
  data: any,
  target: any,
  result: any,
  props: any = { value: 'id' }
) => {
  for (let i in data) {
    let item = data[i]
    if (target.id === item[props.value]) {
      //将查找到的目标数据加入结果数组中
      result.unshift(item)
      return true
    }
    if (item.children && item.children.length > 0) {
      let ok = findParent(item.children, target, result, props)
      if (ok) {
        result.unshift(item)
        return true
      }
    }
  }
  //走到这说明没找到目标
  return false
}
const filterMethod = (query: string, node: TreeNodeData) => node.label!.includes(query)
const filterCodeMethod = (query: string, node: TreeNodeData) =>
  node.code!.includes(query)
const loadCodeTreeData = async (id: string) => {
  const rules = await getClassifyCodeConfigById(id)
  const modifiedRules = listToTree(rules)
  codeTreeData.value = modifiedRules
}
const loadRandomCodeTreeData = async (id: string) => {
  const rules = await getClassifyCodeConfigById(id)
  const modifiedRules = listToTree(rules)
  randomCodeTreeData.value = modifiedRules
}
const singleComponentId = ref<string>('')
const singleCode = ref<string>('')
const randomCode = ref<string>('')
const modelTreeRef = ref<InstanceType<typeof ElTreeV2>>()
const codeTreeRef = ref<InstanceType<typeof ElTreeV2>>()
const randomCodeTreeRef = ref<InstanceType<typeof ElTreeV2>>()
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

const getSelectedElementIds = () =>
  elementsTable.value?.getSelectionRows().map((item) => item.elementId)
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
  () => randomCodeId.value,
  (newVal) => {
    loadSelectedElementParameters()
  }
)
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
watch(
  () => visible.value,
  (newVal) => {
    bindCodeName.value = ''
  }
)

const tabChange = (name) => {
  if (name === '2') {
    loadSelectedElementParameters()
  }
}

const bindEncodingElement = async () => {
  const checkNodes = modelTreeRef.value?.getCheckedNodes()
  const leafNodes =
    checkNodes?.filter((item) => (item.children || []).length === 0) || []
  const rule = await filterCodeParameter({
    encodingId: selectedCodeId.value,
    code: singleCode.value
  })
  const name = rule.name
  const data = leafNodes.map((node: any, index: number) => {
    return {
      elementId: node.label,
      code: singleCode.value,
      streamId: streamId.value,
      branchId: branchId.value,
      modifyUser,
      encodingId: randomCodeId.value,
      name
    }
  })

  const res = await configElementsParameters(data)
  if (res) {
    leafNodes.forEach((node) => {
      node.bindCode = singleCode.value
    })

    ElMessage({
      type: 'success',
      message: '绑定成功'
    })
  }
}

const loadSelectedElementParameters = async () => {
  const checkNodes = modelTreeRef.value?.getCheckedNodes()
  const leafNodes =
    checkNodes?.filter((item) => (item.children || []).length === 0) || []
  const elementId = leafNodes.map((item) => item.label)
  if (elementId.length) {
    const params = {
      streamId: streamId.value,
      branchId: branchId.value,
      encodingId: randomCodeId.value,

      elementId
    }

    const res = await getElementsParameters(params)
    if (res.length) {
      selectedElementParameter.value = res
      checkNodes?.forEach((node) => {
        const matchNode = res.find((item) => item.elementId === node.label)
        matchNode && (node.bindCode = matchNode.code)
      })
    } else {
      selectedElementParameter.value = elementId.map((id) => {
        return {
          elementId: id,
          category: '',
          type: '',
          code: '',
          status: 0
        }
      })
    }
    nextTick(() => {
      selectedElementParameter.value.forEach((row) => {
        elementsTable.value?.toggleRowSelection(row, true)
      })
    })
  }
}
const clearRandomCodeId = () => {
  randomCodeId.value = ''
}
const clearSingleCodeId = () => {
  singleCode.value = ''
}
const getSingleElementCode = async () => {
  const elementId = singleComponentId.value
  const encodingId = selectedCodeId.value
  if (elementId && encodingId) {
    const params = {
      streamId: streamId.value,
      branchId: branchId.value,
      elementId,
      encodingId: selectedCodeId.value
    }
    const res = await getEncodingElement(params)
    if (res.id) {
      const { code } = res
      if (code) {
        singleCode.value = code
        const parentNodes: Array<any> = []
        findParent(codeTreeData.value, { id: code }, parentNodes, { value: 'code' })
        codeTreeRef.value?.setExpandedKeys(parentNodes.map((item) => item.code))
        nextTick(() => {
          codeTreeRef.value?.scrollToNode(code, 'center')
          codeTreeRef.value?.setCurrentKey(code)
        })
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
  const modelData = await store.getElementTree(branchId.value)
  const list = treeToList(modelData, { pid: 'parentId' })
  list.forEach((item) => delete item.children)
  const params = {
    streamId: streamId.value,
    branchId: branchId.value,
    encodingId: randomCodeId.value,

    elementId: list
      .filter((item) => (item.children || []).length === 0)
      .map((item) => item.label)
  }

  const res = await getElementsParameters(params)
  res.forEach((item) => {
    const matchModel = list.find((el) => el.label === item.elementId)
    if (matchModel) {
      matchModel.bindCode = item.code
    }
  })
  modelTreeData.value = listToTree(list, { pid: 'parentId' })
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
    selectedCodeId.value = res[0].id as string
    randomCodeId.value = res[0].id as string
    randomCodeTreeData.value = treeData
  }
}
const open = () => {
  activeTab.value = '1'
  visible.value = true
  const selectedElements = getAllSelectedElements()
  const selectedComponentsLen = selectedElements.length
  if (selectedComponentsLen > 0) {
    nextTick(() => {
      modelTreeRef.value?.setCheckedKeys(selectedElements)
      const id = selectedElements[0]
      singleComponentId.value = id
      const parentNodes: Array<any> = []
      findParent(modelTreeData.value, { id }, parentNodes, { value: 'label' })
      modelTreeRef.value?.setExpandedKeys(parentNodes.map((item) => item.label))
      nextTick(() => {
        modelTreeRef.value?.scrollToNode(id, 'center')
        modelTreeRef.value?.setCurrentKey(id)
      })
    })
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
const findParentNodeId = (node: any) => {
  if (node.level === 1) {
    return node.data.id
  } else {
    return findParentNodeId(node.parent)
  }
}
const bindRandomCode = async () => {
  if (randomForm.startCount.trim().length && randomForm.stepCount.trim().length) {
    const selectedElements = getSelectedElementIds()

    if (!randomCode.value) {
      ElMessage({
        type: 'error',
        message: '请选择编码'
      })
      return
    } else if (selectedElements.length === 0) {
      ElMessage({
        type: 'error',
        message: '请选择构件'
      })
      return
    }
    const node = randomCodeTreeRef.value?.getNode(randomCode.value)
    const id = findParentNodeId(node)
    const { config = [{}] } = await getCodeLevelConfigById(id)
    const symbol = config.length
      ? config[config.length - 1].symbol || '-'
      : randomForm.symbol
    const rule = await filterCodeParameter({
      encodingId: randomCodeId.value,
      code: randomCode.value
    })
    const name = rule.name
    const data = selectedElements.map((id: string, index: number) => {
      let count = 0
      count = Number(randomForm.startCount) + Number(randomForm.stepCount) * index
      const newCount = formatString(count, randomForm.startCount)
      return {
        elementId: id,
        code:
          randomForm.preFix + randomCode.value + symbol + newCount + randomForm.subFix,
        streamId: streamId.value,
        branchId: branchId.value,
        modifyUser,
        encodingId: randomCodeId.value,
        name
      }
    })

    const res = await configElementsParameters(data)
    if (res) {
      ElMessage({
        type: 'success',
        message: '赋码成功'
      })
      loadSelectedElementParameters()
    }
  } else {
    ElMessage({
      type: 'error',
      message: '起始数字和步进数字为必填项,请检查后提交'
    })
  }
}

const getName = (data) => {
  console.log(data)
}

onMounted(() => {
  loadCodeList()
  getComponentsTree()
})

defineExpose({ open, visible })
</script>
<style lang="scss">
.bindcode-dialog {
  .bind-code-container {
    margin-top: 16px;
    padding: 0 16px;
    width: 100%;
  }

  padding: 16px 0 0 0;
  .el-tabs__header {
    margin: 0;
  }

  .el-dialog__header {
    padding-left: 16px;
  }

  .is-active {
    color: #4080ff;
  }
}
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
      padding: 8px;
      border-top: 1px solid #e3e3e3;

      h4 {
        font-family: PingFang SC;
        font-size: 14px;
        font-weight: 400;
        line-height: 22px;
        text-align: left;
        margin: 8px 0;
      }

      .el-form-item--default {
        margin-bottom: 12px;
      }
    }

    .tree-content {
      height: 290px;
      overflow: auto;

      .el-tree {
        background: var(--Color-Fill-fill-color-light, #f5f7fa);
      }
    }
  }
  .gray {
    background: var(--Color-Fill-fill-color-light, #f5f7fa);
  }
  .table {
    padding: 0 12px;
    background: transparent !important;
    position: relative;

    .footer {
      position: absolute;
      bottom: 16px;
    }
  }
  .box {
    width: 424px;
    height: 540px;
    // overflow-y: auto;
    background: var(--Color-Fill-fill-color-light, #f2f4f7);
    padding: 12px;

    .header {
      padding-bottom: 12px;
      display: flex;
    }

    .el-tree {
      background: var(--Color-Fill-fill-color-light, #f2f4f7);
    }

    h3 {
      color: #000;
      font-family: 'PingFang SC';
      font-size: 1rem;
      font-style: normal;
      font-weight: 600;
    }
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
.random-content {
  .box {
    height: 580px;
  }

  .el-tree-node__content {
    text-overflow: ellipsis;
  }
}
</style>
