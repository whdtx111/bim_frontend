<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="title">
        <ElTabs v-model="tabs.active">
          <ElTabPane
            v-for="{ label, name } in tabs.list"
            :key="name"
            :name="name"
            :label="label"
          ></ElTabPane>
        </ElTabs>
      </div>
    </template>

    <section v-if="tabs.active === 'elementCheck'" class="panel">
      <div class="panel-content">
        <div class="valid-title">
          <i class="icon iconfont icon-xiaoyanguize"></i>
          <span>校验规则</span>
        </div>
        <div class="tree">
          <ElScrollbar v-if="!isEmpty(tree.data)">
            <ElTree
              node-key="id"
              :data="tree.data"
              :props="tree.props"
              highlight-current
              default-expand-all
              @node-click="handleNodeClick"
            >
              <template #default="{ node, data }">
                <div
                  class="node-item"
                  :class="{ 'is-leaf': node.isLeaf && node.level === 2 }"
                >
                  <svg
                    v-if="node.isLeaf && node.level === 2"
                    class="icon svg-icon"
                    aria-hidden="true"
                  >
                    <use :xlink:href="`#${data.icon || 'icon-lei'}`"></use>
                  </svg>
                  <svg v-else class="icon svg-icon icon-bianma" aria-hidden="true">
                    <use xlink:href="#icon-bianma"></use>
                  </svg>
                  <span>{{ node.label }}</span>
                </div>
              </template>
            </ElTree>
          </ElScrollbar>
          <ElEmpty v-else description="还没有校验规则，请前往资源空间-规则库配置">
            <template #image>
              <img src="~~/assets/images/empty-box.png" alt="" class="!w-[120px]" />
            </template>
          </ElEmpty>
        </div>
        <template v-if="!isEmpty(tree.data)">
          <div class="valid-title">
            <i class="icon iconfont icon-xiaoyanjieguo"></i>
            <span>校验结果</span>
          </div>
          <div v-show="segment.visible" class="valid-option">
            <ElSegmented
              v-model="segment.active"
              :options="segment.options"
              :props="segment.props"
              size="default"
            />
          </div>
          <div class="valid-result">
            <ViewerElementCheckComponentsValidResult
              :valid-type="segment.active"
              :current-node="tree.currentNode"
              :data="aiResult"
              :part-tree-data="partTreeData"
            />
          </div>
        </template>
      </div>
      <div v-if="!isEmpty(tree.data)" class="panel-footer">
        <ElButton type="primary" plain @click="handleViewReport">预览报告</ElButton>
        <ElButton type="primary" :loading="loading" @click="handleGenerateReport">
          {{ loading ? '生成中...' : '生成报告' }}
        </ElButton>
      </div>
    </section>
    <section v-else-if="tabs.active === 'ruleReview'">
      <ViewerElementCheckComponentsRuleReview
        :part-tree-data="partTreeData"
        v-bind="$attrs"
      />
    </section>
    <section v-else>
      <ViewerElementCheckComponentsIndicatorDetectionNew />
    </section>
    <ViewerElementCheckComponentsReport
      ref="reportRef"
      v-bind="$attrs"
      :data="aiResult"
      :valid-type="segment.active"
    />
  </ViewerLayoutPanel>
  <Teleport to="body">
    <ViewerElementCheckComponentsReportPdf
      ref="reportPdfRef"
      :data="aiResult"
      :valid-type="segment.active"
      v-bind="$attrs"
    />
  </Teleport>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { cloneDeep, isEmpty } from 'lodash-es'
import { useAppStore } from '~/lib/core/helpers/pinia'

const fetchService = new FetchService()

const appStore = useAppStore()
const route = useRoute()
const reportRef = ref()
const reportPdfRef = ref()

const tabs = ref({
  active: 'elementCheck',
  list: [
    { label: '构件检验', name: 'elementCheck' },
    { label: '规则审查', name: 'ruleReview' },
    { label: '指标检测', name: 'indicatorDetection' }
  ]
})

const tree = ref({
  data: [],
  props: {
    label: 'name',
    children: 'rulesDetails'
  },
  currentNode: {}
})

const loading = ref(false)

const aiResult: any = ref({
  loi: [],
  lod: []
})

//构件树
const partTreeData = ref([])

const segment = ref({
  active: 'loi',
  visible: false,
  options: [
    {
      value: 'loi',
      label: 'LOI校验'
    },
    {
      value: 'lod',
      label: 'LOD校验'
    }
  ],
  props: {
    label: 'label',
    value: 'value'
  }
})

const handleNodeClick = (_: any, currentNode: any) => {
  tree.value = {
    ...unref(tree),
    currentNode
  }
}

const handleViewReport = () => {
  reportRef.value.handleOpen()
  // handleGenerateReport()
}

const handleGenerateReport = async () => {
  await nextTick()
  try {
    loading.value = true
    setTimeout(async () => {
      await reportPdfRef.value.handlePreviewPDF()
      loading.value = false
    }, 2000) // 根据表格复杂度调整延迟时间
  } catch (e) {
    loading.value = false
  }
}

const handleGetRuleTree = async () => {
  const { id: streamId } = route.params
  const params = {
    streamId
  }
  const { success, data } = (await fetchService.get(
    '/sp/rulesLibrary/getAllRulesLibraryWithDetails.do',
    params
  )) as any
  if (success) {
    const lodList = data.reduce((acc, cur) => {
      acc = acc.concat(cur.rulesParametersLOD)
      return acc
    }, [])
    tree.value = {
      ...unref(tree),
      data
    }
    segment.value = {
      ...unref(segment),
      visible: lodList?.length > 0
    }
  }
}

const handleGetAiMatchData = async () => {
  const { id: streamId } = route.params
  const { data: commitId } = await appStore.getResourceId()
  const params = {
    streamId,
    commitId
  }
  const { success, data } = (await fetchService.post(
    '/ai/api/verification_cparameters/process',
    params
  )) as any
  if (success) {
    aiResult.value = data ?? []
  }
}

const handleGetPropertyItem = (propertyItem: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return propertyItem.parameters.reduce((acc: any, cur: any) => {
    acc[cur.name] = cur.value
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, {})
}

const handleRuleCompare = (propertyItem: any, rulePropertyItem: any) => {
  const { value1, value2, relation, name } = rulePropertyItem
  if (relation === 'IsDefined') {
    //是否存在
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return,no-prototype-builtins
    return propertyItem.hasOwnProperty(name)
  } else if (relation === 'In') {
    //包含
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return value1?.split(',').includes(propertyItem[name])
  } else if (relation === 'Equals') {
    //包含
    return Number(value1) === Number(propertyItem[name])
  } else if (relation === 'GreaterThan') {
    //大于
    return propertyItem[name] > value1
  } else if (relation === 'LessThan') {
    //小于
    return propertyItem[name] < value1
  } else if (relation === 'Between') {
    //范围
    return value1 < propertyItem[name] && propertyItem[name] < value2
  }
}

const handleHasSamePropertyName = (propertyItem: any, rulePropertyItem: any) => {
  const sameNameList = propertyItem.parameters.filter(
    (item: any) => item.name === rulePropertyItem.name
  )
  return sameNameList.length > 1
}

const handleGetTreePropertyByObjIds = async (objIds: any) => {
  const { id: streamId, modelId: branchId } = route.params
  const params = {
    streamId,
    branchId,
    objIds
  }
  const { success, data } = (await fetchService.post(
    '/sp/exp/instances/getExpInstancesDetailByObjIds.do',
    params
  )) as any
  if (success) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data
  }
}

const handleGetPartTreeData = async () => {
  const { id: streamId } = route.params
  const { data: commitId } = (await appStore.getResourceId()) as any
  const params = {
    streamId,
    commitId
  }
  const { code, data } = (await fetchService.get(
    '/bff/psql/assembly/tree',
    params
  )) as any
  if (code === 200) {
    partTreeData.value = data
    const partTreeObjIdList = data
      ?.filter((treeItem: any) => treeItem.level === '1')
      ?.filter((treeItem: any) => treeItem.id !== 'others')
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      .map((item: any) => item.objId)

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await handleGetTreePropertyByObjIds(partTreeObjIdList)
  }
}

const handleGetAiMatchDataFrontByLoi = async () => {
  const allProperties = await handleGetPartTreeData()
  const { data } = unref(tree)
  const cloneData = cloneDeep(data)
  const result: any = []
  cloneData.forEach((ruleItem: any) => {
    const ruleItemObj: any = {
      id: ruleItem.id,
      ruleName: ruleItem.name,
      children: []
    }
    ruleItem.rulesDetails.forEach((typeItem: any) => {
      const typeItemObj: any = {
        typeName: typeItem.name,
        id: typeItem.id,
        children: []
      }
      const targetProperties = allProperties.filter((propertyItem: any) => {
        return (
          propertyItem.parameters.find(
            (parametersItem: any) => parametersItem.name === '名称'
          )?.value === typeItem.name
        )
      })
      targetProperties.forEach((propertyItem: any) => {
        typeItem.parameters.forEach((rulePropertyItem: any) => {
          const propertyObj: any = {
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            elementName: `${propertyItem.family} / ${propertyItem.type}`,
            propertyName: rulePropertyItem.name,
            id: rulePropertyItem.id,
            value1: rulePropertyItem.value1,
            value2: rulePropertyItem.value2,
            validRelation: rulePropertyItem.relation,
            result: handleRuleCompare(
              handleGetPropertyItem(propertyItem),
              rulePropertyItem
            )
              ? 1
              : 0,
            ObjId: propertyItem.objId,
            isSamePropertyName: handleHasSamePropertyName(
              propertyItem,
              rulePropertyItem
            )
          }
          typeItemObj.children.push(propertyObj)
        })
      })

      ruleItemObj.children.push(typeItemObj)
    })
    result.push(ruleItemObj)
  })

  aiResult.value = {
    ...unref(aiResult),
    loi: result
  }
}

const handleGetAiMatchDataFrontByLod = async () => {
  const fileId: string = handleGetFileIdsByBranchId()
  const compareResult = await handleGetLodCompareResult(fileId)
  const targetResult = handleGetDeepestObjects(compareResult)
  aiResult.value = {
    ...unref(aiResult),
    lod: targetResult
  }
}

const handleGetDeepestObjects = (obj: any) => {
  const result: any = []

  // 辅助函数：判断是否为最下级目标对象（包含特征字段）
  const isTargetObject = (item: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return (
      item &&
      typeof item === 'object' &&
      'elementName' in item &&
      'family' in item &&
      'type' in item &&
      'elementId' in item
    )
  }

  // 递归处理函数
  const traverse = (current: any) => {
    if (typeof current !== 'object' || current === null) {
      return // 非对象类型直接返回
    }

    // 若当前是目标对象，加入结果数组
    if (isTargetObject(current)) {
      result.push(current)
      return
    }

    // 遍历所有子节点（数组或对象）
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const keys = Array.isArray(current) ? current.keys() : Object.keys(current)
    for (const key of keys) {
      const value = Array.isArray(current) ? current[key] : current[key]
      traverse(value) // 递归处理子节点
    }
  }

  traverse(obj)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return result
}

const handleGetFileIdsByBranchId = () => {
  const { data } = unref(tree)
  const { modelId: branchId } = route.params
  const lodList = data.reduce((acc: any, cur: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    acc = acc.concat(cur.rulesParametersLOD)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, [])
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return (
    lodList
      .filter((item: any) => item.branchId === branchId)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      .map((item: any) => item.fileId)
      .join(',')
  )
}

const handleGetLodCompareResult = async (pluginBoomsId: string) => {
  const { id: streamId, modelId: branchId } = route.params
  const params = {
    streamId,
    branchId,
    pluginBoomsId
  }
  const { success, data } = (await fetchService.get(
    '/bff/bom/parseFromPluginBooms',
    params
  )) as any
  if (success) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data
  }
}

const handleGetAiMatchDataFront = () => {
  handleGetAiMatchDataFrontByLoi()
  handleGetAiMatchDataFrontByLod()
}

onMounted(async () => {
  await handleGetRuleTree()
  handleGetAiMatchDataFront()
  //handleGetAiMatchData()
})
</script>

<style scoped lang="scss">
.title {
  font-size: 16px;
  color: #303133;
  font-weight: 600;
  :deep .el-tabs {
    &__header {
      .el-tabs__nav-wrap {
        &:after {
          display: none;
        }
      }
      margin-bottom: 0;
      .el-tabs__item {
        padding-right: 0;
        &:not(:first-child) {
          padding-left: 14px;
        }
      }
    }
  }
}
.panel {
  min-height: 300px;
  &-content {
    padding-bottom: 48px;
    .valid-title {
      font-size: 14px;
      color: #182230;
      margin: 0 16px;
      padding: 8px 0;
      border-bottom: 1px solid #ebeef5;
      display: flex;
      align-items: center;
      gap: 4px;
      i {
        display: flex;
        align-items: center;
      }
      span {
        font-weight: 600;
      }
    }
    .valid-option {
      margin: 0 16px;
      padding-top: 8px;
      .el-segmented {
        background-color: #eaecf0;
        --el-segmented-item-selected-color: var(--el-color-primary);
        --el-segmented-item-selected-bg-color: #fff;

        &__item {
          &.is-selected {
            .el-segmented__item-label {
              color: var(--el-color-primary);
            }
          }
        }
      }
    }
    > .tree {
      padding: 8px 12px;
      :deep .el-tree {
        max-height: 160px;
        &-node {
          &__content {
            .node-item {
              display: flex;
              align-items: center;
              gap: 4px;
              font-size: 12px;
              color: #182230;
              font-weight: 600;
              &.is-leaf {
                font-size: 12px;
                color: #475467;
                font-weight: 500;
              }
              .svg-icon {
                width: 18px;
                height: 18px;
              }
            }
          }
        }
      }
      :deep .el-empty {
        &__image {
          display: flex;
          justify-content: center;
        }
      }
    }
    .valid-result {
      :deep .el-empty {
        &__image {
          width: 120px;
        }
      }
    }
  }
  &-footer {
    position: absolute;
    padding-right: 16px;
    right: 0;
    bottom: 0;
    width: 100%;
    display: flex;
    justify-content: flex-end;
    height: 48px;
    align-items: center;
  }
}
</style>
