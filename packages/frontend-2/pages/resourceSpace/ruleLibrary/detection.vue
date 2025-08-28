<template>
  <div class="detection-content">
    <section class="selection-title">
      <ElFormItem label="指定项目" size="default">
        <ElSelect v-model="activeProject" style="width: 240px">
          <ElOption
            v-for="item in projects"
            :key="item.streamId"
            :label="item.name"
            :value="item.streamId"
          ></ElOption>
        </ElSelect>
      </ElFormItem>
    </section>
    <section class="detection-table">
      <div style="border-right: 1px solid #d0d5dd">
        <ElInput
          v-model="keyword"
          placeholder="关键词搜索"
          class="keyword-input"
          size="middle"
          clearable
        />

        <div class="tree-content">
          <el-scrollbar height="100%">
            <ElTree
              ref="treeRef"
              :data="objTreeData"
              default-expand-all
              node-key="id"
              draggable
              :expand-on-click-node="false"
              :current-node-key="objId"
              @node-click="nodeClick"
              :filter-node-method="filterNode"
            >
              <template #default="scope">
                <div :class="['node-data', { current: objId === scope.data.id }]">
                  <svg
                    v-if="scope.node.level === 2"
                    class="icon inline-block text-base svg-icon"
                    aria-hidden="true"
                  >
                    <use xlink:href="#icon-guizeku"></use>
                  </svg>
                  <span class="pl-1 label">{{ scope.data.name }}</span>
                </div>
              </template>
            </ElTree>
          </el-scrollbar>
        </div>
      </div>
      <el-scrollbar height="100%">
        <div class="table-content table">
          <ElTable
            ref="tableRef"
            :data="rulesData"
            :span-method="handleSpanMethod"
            style="width: 100%; margin-top: 20px"
            border
          >
            <el-table-column prop="order" label="序号" width="60"></el-table-column>
            <el-table-column prop="typeName" label="检测对象">
              <template #default="scope">
                <ElInput
                  v-model="scope.row.typeName"
                  size="default"
                  :disabled="!scope.row.editable"
                  @change="updateOrNewCheckTarget(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column prop="checkTarget" label="检测指标" width="180">
              <template #default="scope">
                <ElSelect
                  v-model="scope.row.checkTarget"
                  size="default"
                  @change="valueCompelete(scope.row)"
                >
                  <ElOption
                    v-for="item in getElementOptions(scope.row)"
                    :label="item.label"
                    :value="item.value"
                    :disabled="item.disabled"
                  ></ElOption>
                </ElSelect>
              </template>
            </el-table-column>
            <el-table-column prop="standardValue" label="标准值" width="180">
              <template #default="scope">
                <ElInputNumber
                  size="default"
                  controls-position="right"
                  v-model="scope.row.standardValue"
                  @change="valueCompelete(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column prop="allowedDeviation" label="允许偏差" width="240">
              <template #default="scope">
                <div class="flex" style="gap: 12px">
                  <ElInputNumber
                    size="default"
                    controls-position="right"
                    v-model="scope.row.allowedDeviation.min"
                    @change="valueCompelete(scope.row)"
                  />
                  ,
                  <ElInputNumber
                    size="default"
                    controls-position="right"
                    v-model="scope.row.allowedDeviation.max"
                    @change="valueCompelete(scope.row)"
                  />
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="operation" label="操作" width="180">
              <template #default="scope">
                <ElButton
                  link
                  type="primary"
                  @click="newRow(scope.row)"
                  :disabled="getNewDisabled(scope.row)"
                >
                  <span class="flex gap-1 items-center">
                    <span>
                      <i class="el-icon iconfont icon-plus-circle !text-lg"></i>
                    </span>
                    <span>新增</span>
                  </span>
                </ElButton>
                <ElPopconfirm
                  width="220"
                  confirm-button-text="确认"
                  cancel-button-text="取消"
                  icon="InfoFilled"
                  icon-color="#626AEF"
                  title="是否确认删除？"
                  @confirm="deleteRow(scope.row)"
                >
                  >
                  <template #reference>
                    <ElButton link type="danger">
                      <span class="flex gap-1 items-center">
                        <span>
                          <i class="el-icon iconfont icon-shanchu !text-lg"></i>
                        </span>
                        <span>删除</span>
                      </span>
                    </ElButton>
                  </template>
                </ElPopconfirm>
              </template>
            </el-table-column>
          </ElTable>
          <ElButton
            v-if="objId"
            size="default"
            icon="CirclePlus"
            @click="newCheckTarget"
            style="margin-top: 20px"
          >
            添加检测对象
          </ElButton>
        </div>
      </el-scrollbar>
    </section>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { FetchService } from '~~/lib/server/fetch/service'
import { TreeNodeData } from 'element-plus/es/components/tree/src/tree.type'
import { spanMethod } from '~/lib/common/helpers/utils'
import { MathUtils } from 'three'
import {
  getStreamConfigByStreamId,
  getComponentConfigByComponentName,
  addNewCheckItem,
  updateCheckItemByIndex,
  deleteCheckItemByIndex,
  newElement,
  updateElement,
  deleteDetectionElement
} from '~/pages/resourceSpace/ruleLibrary/fetch'
import type { CheckTarget } from '~/pages/resourceSpace/ruleLibrary/fetch'
import { FilterNodeMethodFunction } from 'element-plus'
interface Project {
  name: string
  streamId: string
}

interface ObjTree {
  name: string
  id: string
  children?: Array<ObjTree>
}

const dimensions: Array<CheckTarget> = [
  '水平方向位置（X）',
  '水平方向位置（Y）',
  '垂直方向位置（Z）',
  '总长度',
  '锚固长度',
  '宽度',
  '高度',
  '长度',
  '对角线差'
]

const fetchService = new FetchService()
const emit = defineEmits(['update:projectId'])
const activeProject = ref<string>('')
const route = useRoute()
const keyword = ref('')
// 监听activeProject的变化
watch(
  () => activeProject.value,
  (newVal) => {
    // 发送事件到父组件
    localStorage.setItem('detectionActiveProject', newVal)
  }
)
const projects = ref<Array<Project>>([])
const objId = ref<string>('')
const objTreeData = ref<Array<ObjTree>>([])
interface Rule {
  order: number
  typeName: string
  oldTypeName: string
  elementId: string
  checkTarget: string
  standardValue: number
  allowedDeviation: {
    min: number
    max: number
  }
  isbackend?: boolean
}
const rulesData = ref<Array<Rule>>([])
const treeRef = ref()
const resetData = () => {
  objTreeData.value = []
  rulesData.value = []
  objId.value = ''
}
const loadProjects = async () => {
  const { code, data } = (await fetchService.get('/bff/psql/ai/projects')) as any
  if (code === 200) {
    projects.value = data?.map((item: any) => {
      return {
        name: item.streamName,
        streamId: item.streamId
      }
    })
    activeProject.value = route.query.cacheStreamId
      ? route.query.cacheStreamId
      : projects.value[0]?.streamId
  }
}
const getElementOptions = (row: Rule) => {
  const rowTarget = row.checkTarget
  const typeName = row.typeName
  const usedOptions = rulesData.value
    .filter((item) => item.typeName === typeName)
    .map((item) => item.checkTarget)
    .filter((target) => target !== rowTarget)
  return getOptions(usedOptions)
}
const getOptions = (usedOptions: Array<CheckTarget>) => {
  return dimensions.map((item) => {
    return {
      label: item,
      value: item,
      disabled: usedOptions.includes(item)
    }
  })
}

const newCheckTarget = () => {
  const newTargetData = {
    order: rulesData.value[rulesData.value.length - 1].order + 1,
    typeName: '',
    oldTypeName: '',
    elementId: MathUtils.generateUUID(),
    checkTarget: '',
    standardValue: '',
    allowedDeviation: {
      min: '',
      max: ''
    },
    editable: true,
    isbackend: false
  }
  rulesData.value.push(newTargetData)
}

const getNewDisabled = (row: Rule) => {
  const { typeName } = row
  const unValid = rulesData.value.find((item) => {
    return item.typeName === typeName && !getRowValid(item)
  })
  return unValid
}

const newRow = (row: Rule) => {
  const index = rulesData.value.indexOf(row)
  const { order, typeName, elementId } = row
  const newRowData = {
    order,
    typeName,
    elementId,
    checkTarget: '',
    standardValue: null,
    allowedDeviation: {
      min: null,
      max: null
    },
    isbackend: false
  }
  rulesData.value.splice(index + 1, 0, newRowData)
}

const deleteRow = async (row: Rule) => {
  const index = getCheckItemIndex(row)
  if (row.isbackend === false) {
    const elementCheckItems = rulesData.value.filter((item) => item.order === row.order)
    if (elementCheckItems.length === 1) {
      const deleteRes = await deleteDetectionElement({
        streamId: activeProject.value,
        branchId: objTreeData.value.find((model) =>
          model.children?.find((child) => child.id === objId.value)
        )?.id,
        componentName: objId.value,
        typeName: row.typeName
      })
    } else {
      const tableIndex = rulesData.value.findIndex((item) => {
        return item.typeName === row.typeName && item.checkTarget === row.checkTarget
      })

      rulesData.value.splice(tableIndex, 1)
      return
    }
  } else {
    const res = await deleteCheckItemByIndex({
      streamId: activeProject.value,
      branchId: objTreeData.value.find((model) =>
        model.children?.find((child) => child.id === objId.value)
      )?.id,
      componentName: objId.value,
      partTypeName: row.typeName,
      checkItemIndex: index
    })
  }
  loadRules()
}

const getDefaultCheckItemsByTypeName = (item: Part, index: number) => {
  const typeName = item.typeName
  const defaultCheckItemRules = [
    { key: '预埋线盒', dimensions: ['水平方向位置（X）', '水平方向位置（Y）'] },
    { key: '波纹管', dimensions: ['水平方向位置（X）', '垂直方向位置（Z）', '总长度'] },
    {
      key: '预埋钢板',
      dimensions: ['水平方向位置（X）', '水平方向位置（Y）', '垂直方向位置（Z）']
    },
    { key: '插筋', dimensions: ['水平方向位置（X）', '垂直方向位置（Z）', '锚固长度'] },
    { key: '吊钉', dimensions: ['垂直方向位置（Z）'] },
    {
      key: '门窗',
      dimensions: ['水平方向位置（X）', '水平方向位置（Y）', '宽度', '高度', '对角线差']
    }
  ]
  const keyNameIndex = defaultCheckItemRules.findIndex((config) => {
    return typeName.includes(config.key)
  })
  return (defaultCheckItemRules[keyNameIndex] || { dimensions: [] }).dimensions.length
    ? defaultCheckItemRules[keyNameIndex].dimensions.map((dimension) => {
        return {
          order: index + 1,
          typeName: item.typeName,
          oldTypeName: item.typeName,
          elementId: item.elementId,
          checkTarget: dimension,
          standardValue: null,
          allowedDeviation: {
            min: null,
            max: null
          },
          editable: item.editable,
          isbackend: false
        }
      })
    : [
        {
          order: index + 1,
          typeName: item.typeName,
          oldTypeName: item.typeName,
          elementId: item.elementId,
          checkTarget: '',
          standardValue: null,
          allowedDeviation: {
            min: null,
            max: null
          },
          editable: item.editable,
          isbackend: false
        }
      ]
}

const loadRules = async () => {
  const res = await getComponentConfigByComponentName({
    streamId: activeProject.value,
    branchId: objTreeData.value.find((model) =>
      model.children?.find((child) => child.id === objId.value)
    )?.id,
    name: objId.value
  })

  const tableData = res.parts
    .map((item, index) => {
      return (item.checkItems || []).length
        ? item.checkItems.map((checkItem) => {
            return {
              standardValue: Number(checkItem.standardValue),
              checkTarget: checkItem.checkTarget,
              allowedDeviation: {
                min: Number(checkItem.allowedDeviation.min),
                max: Number(checkItem.allowedDeviation.max)
              },
              typeName: item.typeName,
              oldTypeName: item.typeName,
              elementId: item.elementId,
              order: index + 1,
              editable: item.editable
            }
          })
        : [
            {
              order: index + 1,
              typeName: item.typeName,
              oldTypeName: item.typeName,
              elementId: item.elementId,
              checkTarget: '',
              standardValue: null,
              allowedDeviation: {
                min: null,
                max: null
              },
              editable: item.editable,
              isbackend: false
            }
          ]
    })
    .flat()
  rulesData.value = tableData
}

const handleSpanMethod = (params: any) => {
  const fields = ['typeName', 'order']
  return spanMethod(params, fields, unref(rulesData))
}

const nodeClick = async (nodeData: TreeNodeData, node: Node) => {
  if (node.level === 2) {
    objId.value = nodeData.id
  }
}

const isNumber = (value: number) => {
  return typeof value === 'number' && !isNaN(value)
}
const getCheckItemIndex = (row: Rule) => {
  const { order } = row
  return rulesData.value
    .filter((item) => item.order === order)
    .findIndex((item) => item.checkTarget === row.checkTarget) as number
}

const getRowValid = (row: Rule) => {
  return (
    row.typeName &&
    row.checkTarget &&
    isNumber(row.standardValue) &&
    isNumber(row.allowedDeviation.max) &&
    isNumber(row.allowedDeviation.min)
  )
}

const valueCompelete = async (row: Rule) => {
  if (getRowValid(row)) {
    const isNew = row.isbackend === false
    const data = isNew
      ? {
          streamId: activeProject.value,
          branchId: objTreeData.value.find((model) =>
            model.children?.find((child) => child.id === objId.value)
          )?.id,
          componentName: objId.value,
          partTypeName: row.typeName,
          checkItem: {
            checkTarget: row.checkTarget,
            standardValue: `${row.standardValue}`,
            allowedDeviation: {
              max: `${row.allowedDeviation.max}`,
              min: `${row.allowedDeviation.min}`
            }
          }
        }
      : {
          streamId: activeProject.value,
          branchId: objTreeData.value.find((model) =>
            model.children?.find((child) => child.id === objId.value)
          )?.id,
          componentName: objId.value,
          partTypeName: row.typeName,
          checkItem: {
            checkTarget: row.checkTarget,
            standardValue: `${row.standardValue}`,
            allowedDeviation: {
              max: `${row.allowedDeviation.max}`,
              min: `${row.allowedDeviation.min}`
            }
          },
          checkItemIndex: getCheckItemIndex(row)
        }
    const res = isNew ? await addNewCheckItem(data) : await updateCheckItemByIndex(data)
    loadRules()
  }
}

const updateOrNewCheckTarget = async (row: Rule) => {
  const isNew = row.isbackend === false
  const data = isNew
    ? {
        streamId: activeProject.value,
        branchId: objTreeData.value.find((model) =>
          model.children?.find((child) => child.id === objId.value)
        )?.id,
        componentName: objId.value,
        typeName: row.typeName
      }
    : {
        streamId: activeProject.value,
        branchId: objTreeData.value.find((model) =>
          model.children?.find((child) => child.id === objId.value)
        )?.id,
        componentName: objId.value,
        currentTypeName: row.oldTypeName,
        newTypeName: row.typeName
      }
  const res = isNew ? await newElement(data) : await updateElement(data)
  loadRules()
}

interface Tree {
  [key: string]: any
}

const filterNode: FilterNodeMethodFunction = (value: string, data: Tree) => {
  debugger
  if (!value) return true
  return data.name.includes(value)
}

watch(
  () => objId.value,
  (val) => {
    if (val) {
      loadRules()
    }
  }
)

watch(keyword, (val) => {
  debugger
  treeRef.value!.filter(val)
})

watch(
  () => activeProject.value,
  async (newVal) => {
    resetData()
    const res = await getStreamConfigByStreamId(newVal)
    const treeData = res.branches.map((item) => {
      return {
        name: item.branchName,
        id: item.branchId,
        children: item.componentNames.map((name) => {
          return {
            name,
            id: name
          }
        })
      }
    })
    objTreeData.value = treeData
  }
)

onMounted(() => {
  loadProjects()
})
</script>
<style scoped lang="scss">
.detection-content {
  width: 100%;
  height: 100%;
  overflow: auto;
  padding: 24px 12px;
  .selection-title {
    width: 100%;
    height: 40px;
    background-color: #f5f5f5;
  }
  .detection-table {
    width: 100%;
    height: calc(100% - 40px);
    display: flex;
    background: #fff;
    border-radius: var(--Radius-border-radius-base, 4px);
    background: var(--Color-Background-bg-color, #fff);

    /* light/box-shadow-lighter */
    box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.12);

    :deep(.el-scrollbar) {
      .el-scrollbar__view {
        height: 100%;
      }
    }

    .keyword-input {
      margin: 8px;
      width: 220px;
    }

    .tree-content {
      width: 240px;
      padding: 0 12px;
      height: calc(100% - 48px);

      .node-data {
        display: flex;
        padding: 0 12px;
        align-items: center;
        width: 192px;

        .label {
          max-width: 180px;
          text-overflow: ellipsis;
          overflow: hidden;
        }
      }

      .current {
        background: #ecf5ff;
      }
    }

    .table-content {
      width: 1090px;
      padding: 12px;

      :deep() {
        .el-input__wrapper {
          input {
            color: rgba(96, 98, 102, 1);
          }
        }
      }

      :deep .el-table {
        border: 1px solid #d0d5dd;
        border-radius: 4px;
        .el-table__inner-wrapper {
          &::before {
            display: none;
          }
        }
      }
    }
  }
}
</style>
