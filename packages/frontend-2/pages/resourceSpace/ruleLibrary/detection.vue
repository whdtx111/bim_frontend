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
      <div class="tree-content">
        <ElTree
          :ref="treeRef"
          :data="objTreeData"
          default-expand-all
          node-key="id"
          draggable
          :expand-on-click-node="false"
          :current-node-key="objId"
          @node-click="nodeClick"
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
              <span class="pl-1">{{ scope.data.name }}</span>
            </div>
          </template>
        </ElTree>
      </div>
      <div class="table-content">
        <ElTable
          ref="tableRef"
          :data="rulesData"
          :span-method="handleSpanMethod"
          border
          style="width: 100%; margin-top: 20px"
        >
          <el-table-column prop="order" label="序号" width="100"></el-table-column>
          <el-table-column prop="typeName" label="检测对象">
            <template #default="scope">
              <ElInput v-model="scope.row.typeName" size="default" />
            </template>
          </el-table-column>
          <el-table-column prop="checkTarget" label="检测指标" width="180">
            <template #default="scope">
              <ElSelect v-model="scope.row.checkTarget" size="default">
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
                :precision="2"
                size="default"
                :controls="false"
                v-model="scope.row.standardValue"
              />
            </template>
          </el-table-column>
          <el-table-column prop="allowedDeviation" label="允许偏差" width="240">
            <template #default="scope">
              <div class="flex" style="gap: 12px">
                <ElInputNumber
                  :precision="2"
                  size="default"
                  :controls="false"
                  v-model="scope.row.allowedDeviation.min"
                />
                ,
                <ElInputNumber
                  :precision="2"
                  size="default"
                  :controls="false"
                  v-model="scope.row.allowedDeviation.max"
                />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="operation" label="操作" width="180">
            <template #default="scope">
              <ElButton type="primary" @click="newRow(scope.row)">新增</ElButton>
              <ElButton type="danger" @click="deleteRow(scope.row)">删除</ElButton>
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
    </section>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { FetchService } from '~~/lib/server/fetch/service'
import { TreeNodeData } from 'element-plus/es/components/tree/src/tree.type'
import { spanMethod } from '~/lib/common/helpers/utils'
import { MathUtils } from 'three'

interface Project {
  name: string
  streamId: string
}

interface ObjTree {
  name: string
  id: string
  children: Array<ObjTree>
}

type DimensionType =
  | 'X'
  | 'Y'
  | 'Z'
  | 'TotalLength'
  | 'AnchorLength'
  | 'Width'
  | 'Height'
  | 'Length'
  | 'DiagonalDValue'

type Dimension =
  | '水平方向位置 (X)'
  | '水平方向位置 (Y)'
  | '垂直方向位置 (Z)'
  | '总长度'
  | '锚固长度'
  | '宽度'
  | '高度'
  | '长度'
  | '对角线差'
  | ''

const dimensions: Array<Dimension> = [
  '水平方向位置 (X)',
  '水平方向位置 (Y)',
  '垂直方向位置 (Z)',
  '总长度',
  '锚固长度',
  '宽度',
  '高度',
  '长度',
  '对角线差'
]

const fetchService = new FetchService()
const activeProject = ref<String>('')
const projects = ref<Array<Project>>([])
const objId = ref<string>('')
const objTreeData = ref<Array<ObjTree>>([
  {
    name: 'VL1N',
    id: '1',
    children: [
      {
        name: 'VL1N-IP009-C',
        id: '11',
        children: []
      },
      {
        name: 'VL1N-IP0010-C',
        id: '12',
        children: []
      },
      {
        name: 'VL1N-IP0011-C',
        id: '13',
        children: []
      },
      {
        name: 'VL1N-IP0012-C',
        id: '14',
        children: []
      },
      {
        name: 'VL1N-IP0013-C',
        id: '15',
        children: []
      }
    ]
  }
])
interface Rule {
  order: number
  typeName: string
  elementId: string
  checkTarget: Dimension
  standardValue: Number
  allowedDeviation: {
    min: Number
    max: Number
  }
}
const rulesData = ref<Array<Rule>>([])
const treeRef = ref()
const loadProjects = async () => {
  const { code, data } = (await fetchService.get('/bff/psql/ai/projects')) as any
  if (code === 200) {
    projects.value = data?.map((item: any) => {
      return {
        name: item.streamName,
        streamId: item.streamId
      }
    })
    activeProject.value = projects.value[0]?.streamId
  }
}
const getElementOptions = (row: Rule) => {
  const rowTarget = row.checkTarget
  const elementId = row.elementId
  const usedOptions = rulesData.value
    .filter((item) => item.elementId === elementId)
    .map((item) => item.checkTarget)
    .filter((target) => target !== rowTarget)
  return getOptions(usedOptions)
}
const getOptions = (usedOptions: Array<Dimension>) => {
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
    elementId: MathUtils.generateUUID(),
    checkTarget: '',
    standardValue: null,
    allowedDeviation: {
      min: null,
      max: null
    }
  }
  rulesData.value.push(newTargetData)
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
    }
  }
  rulesData.value.splice(index + 1, 0, newRowData)
}

const deleteRow = (row: Rule) => {
  const index = rulesData.value.indexOf(row)
  rulesData.value.splice(index, 1)
}

const loadRules = async () => {
  const res = {
    name: 'VL1-IP009', // 部件名称
    elementId: '', // 部件的 elementId
    parts: [
      // 部件内的零件列表
      {
        id: 2, // 排序用 id
        typeName: '波纹管1', // 零件类型名称
        elementId: 'def456', // 零件的 elementId
        checkItems: [
          // 检测项组数组
          {
            checkTarget: '水平方向位置 (X)', // 检测指标
            standardValue: '2000', // 标准值
            allowedDeviation: {
              // 允许偏差
              min: '-5',
              max: '+5'
            }
          },
          {
            checkTarget: '垂直方向位置 (Z)',
            standardValue: '2000',
            allowedDeviation: {
              min: '-5',
              max: '+5'
            }
          },
          {
            checkTarget: '总长度',
            standardValue: '2000',
            allowedDeviation: {
              min: '-5',
              max: '+5'
            }
          }
        ]
      },
      {
        id: 3,
        typeName: '预埋线盒2',
        elementId: 'ghi789',
        checkItems: [] // 新建时为空数组
      }
    ]
  }
  const tableData = res.parts
    .map((item, index) => {
      return item.checkItems.length
        ? item.checkItems.map((checkItem) => {
            return {
              standardValue: Number(checkItem.standardValue),
              checkTarget: checkItem.checkTarget,
              allowedDeviation: {
                min: Number(checkItem.allowedDeviation.min),
                max: Number(checkItem.allowedDeviation.max)
              },
              typeName: item.typeName,
              elementId: item.elementId,
              order: index + 1
            }
          })
        : [
            {
              order: index + 1,
              typeName: item.typeName,
              elementId: item.elementId,
              checkTarget: '',
              standardValue: null,
              allowedDeviation: {
                min: null,
                max: null
              }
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

watch(
  () => objId.value,
  (val) => {
    if (val) {
      loadRules()
    }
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

    .tree-content {
      width: 240px;
      padding: 12px;
      border-right: 1px solid var(---gray-4, #d0d5dd);

      .node-data {
        display: flex;
        padding: 0 12px;
        align-items: center;
      }

      .current {
        background: #ecf5ff;
      }
    }

    .table-content {
      flex: 1;
      padding: 12px;
      overflow: auto;
    }
  }
}
</style>
