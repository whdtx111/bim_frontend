<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="title">
        <span>构件校验</span>
      </div>
    </template>

    <section class="panel">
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
                <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
                  <svg v-if="node.isLeaf" class="icon svg-icon" aria-hidden="true">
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
          <div class="valid-result">
            <ViewerElementCheckComponentsValidResult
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
    <ViewerElementCheckComponentsReport
      ref="reportRef"
      v-bind="$attrs"
      :data="aiResult"
    />
  </ViewerLayoutPanel>
  <Teleport to="body">
    <ViewerElementCheckComponentsReportPdf
      ref="reportPdfRef"
      :data="aiResult"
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

const tree = ref({
  data: [],
  props: {
    label: 'name',
    children: 'rulesDetails'
  },
  currentNode: {}
})

const loading = ref(false)

const aiResult = ref([])

//构件树
const partTreeData = ref([])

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
    tree.value = {
      ...unref(tree),
      data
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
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
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      .map((item: any) => item.objId)

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await handleGetTreePropertyByObjIds(partTreeObjIdList)
  }
}

const handleGetAiMatchDataFront = async () => {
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
            (parametersItem: any) => parametersItem.name === '部件类型'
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
            ),
            type: 'loi'
          }
          typeItemObj.children.push(propertyObj)
        })
        debugger
        /* typeItemObj.children.unshift({
          elementName: `${propertyItem.family} / ${propertyItem.type}`,
          propertyName: '几何对比分析',
          result: 1,
          validRelation: '几何对比相同',
          type: 'lod'
        })*/
      })

      ruleItemObj.children.push(typeItemObj)
    })
    result.push(ruleItemObj)
  })
  console.log('result is ', result)
  aiResult.value = result ?? []
}

onMounted(() => {
  handleGetRuleTree()
  handleGetAiMatchDataFront()
  //handleGetAiMatchData()
})
</script>

<style scoped lang="scss">
.title {
  font-size: 16px;
  color: #303133;
  font-weight: 600;
}
.panel {
  min-height: 300px;
  &-content {
    padding-bottom: 48px;
    .valid-title {
      font-size: 14px;
      font-weight: 600;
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
