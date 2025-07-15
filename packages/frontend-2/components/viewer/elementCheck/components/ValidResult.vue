<template>
  <div class="result">
    <template v-if="loading">
      <ElEmpty>
        <template #description>
          <div class="description">
            <span>构件校验中...结果请稍后查看</span>
          </div>
        </template>
        <template #image>
          <ElIcon class="loading"><Loading /></ElIcon>
        </template>
      </ElEmpty>
    </template>
    <template v-else>
      <template v-if="currentNode.isLeaf || validType === 'lod'">
        <template v-if="isEmpty(validateResult.result)">
          <ElEmpty>
            <template #description>
              <div class="description warning">
                <span>模型内没有此类构件，请注意核对类型</span>
              </div>
            </template>
            <template #image>
              <i class="el-icon iconfont icon-warming"></i>
            </template>
          </ElEmpty>
        </template>

        <template v-else-if="validateResult.notPassElementNum === 0">
          <ElEmpty>
            <template #description>
              <div class="description success">
                <span>模型内</span>
                <span class="num">{{ validateResult.passElementNum }}</span>
                <span>个构件符合校验规则</span>
              </div>
            </template>
            <template #image>
              <i class="el-icon iconfont icon-sucess"></i>
            </template>
          </ElEmpty>
        </template>

        <template v-else>
          <div class="result-valid-summary">
            <div class="result-valid-summary-container">
              <span class="num-element">{{ validateResult.elementNum }}</span>
              <span>
                {{ `个构件不符合校验（总计${validateResult.notPassElementNum}个）` }}
              </span>
            </div>
          </div>

          <ElScrollbar @scroll="handleScroll">
            <div class="px-4 max-h-[250px] tree">
              <ElTreeV2
                :data="lodValidateResult.data"
                :props="lodValidateResult.props"
                :item-size="60"
              >
                <template #default="{ data }">
                  <ElPopover
                    :ref="(el) => setPopoverRef(el, data.label)"
                    placement="right"
                    width="400"
                    title="结果查看"
                    popper-class="popper-result-table"
                    trigger="click"
                  >
                    <template #reference>
                      <div
                        class="result-item"
                        @click="
                          handleItemClick(validateResult.result[data.label], data.label)
                        "
                      >
                        <div class="result-item-left">
                          <span class="title">{{ data.label }}</span>
                          <span class="title-sub">
                            {{
                              `${handleGetFailNum(
                                validateResult.result[data.label]
                              )}条属性不符合校验规则`
                            }}
                          </span>
                        </div>
                        <div class="result-item-right">
                          <ElIcon><ArrowRightBold /></ElIcon>
                        </div>
                      </div>
                    </template>

                    <div class="table">
                      <ElTable
                        :data="validateResult.result[data.label]"
                        :max-height="500"
                        show-overflow-tooltip
                      >
                        <ElTableColumn prop="result" label="结果" width="60">
                          <template #default="{ row }">
                            <span v-if="row.result?.toString() === '0'" class="flex">
                              <ElIcon color="#F53F3F"><CloseBold /></ElIcon>
                            </span>
                            <span v-else class="flex">
                              <ElIcon color="#00B42A"><Select /></ElIcon>
                            </span>
                          </template>
                        </ElTableColumn>
                        <ElTableColumn prop="propertyName" label="属性名称">
                          <template #default="{ row }">
                            <div class="flex items-center gap-2">
                              <i
                                v-if="validType === 'loi'"
                                class="iconfont icon-shuxing"
                              ></i>
                              <i
                                v-if="validType === 'lod'"
                                class="iconfont icon-jihexiaoyan"
                              ></i>
                              <span>{{ row.propertyName }}</span>
                            </div>
                          </template>
                        </ElTableColumn>
                        <ElTableColumn
                          prop="validRelation"
                          label="校验关系"
                          width="180"
                        >
                          <template #default="{ row }">
                            <span
                              v-if="row.isSamePropertyName"
                              class="flex items-center"
                            >
                              <span>
                                {{ handleGetDicLabelByValue(validateRule, row) }}
                              </span>
                              <span>
                                <ElTooltip
                                  content="存在多条相同属性,无法校验"
                                  placement="top"
                                >
                                  <ElButton type="warning" link class="!px-0 !flex">
                                    <ElIcon class="!text-base">
                                      <WarnTriangleFilled />
                                    </ElIcon>
                                  </ElButton>
                                </ElTooltip>
                              </span>
                            </span>
                            <span v-else>
                              {{
                                handleGetBindLabel(
                                  handleGetDicLabelByValue(validateRule, row),
                                  row
                                )
                              }}
                            </span>
                          </template>
                        </ElTableColumn>
                      </ElTable>
                    </div>
                  </ElPopover>
                </template>
              </ElTreeV2>
              <!--              <div v-for="(value, key) in validateResult.result" :key="key">
                <ElPopover
                  :ref="(el) => setPopoverRef(el, key)"
                  placement="right"
                  width="400"
                  title="结果查看"
                  popper-class="popper-result-table"
                  trigger="click"
                >
                  <template #reference>
                    <div class="result-item" @click="handleItemClick(value, key)">
                      <div class="result-item-left">
                        <span class="title">{{ key }}</span>
                        <span class="title-sub">
                          {{ `${handleGetFailNum(value)}条属性不符合校验规则` }}
                        </span>
                      </div>
                      <div class="result-item-right">
                        <ElIcon><ArrowRightBold /></ElIcon>
                      </div>
                    </div>
                  </template>

                  <div class="table">
                    <ElTable :data="value" show-overflow-tooltip>
                      <ElTableColumn prop="result" label="结果" width="60">
                        <template #default="{ row }">
                          <span v-if="row.result?.toString() === '0'" class="flex">
                            <ElIcon color="#F53F3F"><CloseBold /></ElIcon>
                          </span>
                          <span v-else class="flex">
                            <ElIcon color="#00B42A"><Select /></ElIcon>
                          </span>
                        </template>
                      </ElTableColumn>
                      <ElTableColumn prop="propertyName" label="属性名称">
                        <template #default="{ row }">
                          <div class="flex items-center gap-2">
                            <i class="iconfont icon-shuxing"></i>
                            <span>{{ row.propertyName }}</span>
                          </div>
                        </template>
                      </ElTableColumn>
                      <ElTableColumn prop="validRelation" label="校验关系" width="180">
                        <template #default="{ row }">
                          <span v-if="row.isSamePropertyName" class="flex items-center">
                            <span>
                              {{ handleGetDicLabelByValue(validateRule, row) }}
                            </span>
                            <span>
                              <ElTooltip
                                content="存在多条相同属性,无法校验"
                                placement="top"
                              >
                                <ElButton type="warning" link class="!px-0 !flex">
                                  <ElIcon class="!text-base">
                                    <WarnTriangleFilled />
                                  </ElIcon>
                                </ElButton>
                              </ElTooltip>
                            </span>
                          </span>
                          <span v-else>
                            {{
                              handleGetBindLabel(
                                handleGetDicLabelByValue(validateRule, row),
                                row
                              )
                            }}
                          </span>
                        </template>
                      </ElTableColumn>
                    </ElTable>
                  </div>
                </ElPopover>
              </div>-->
            </div>
          </ElScrollbar>
        </template>
      </template>
      <template v-else>
        <ElEmpty description="还没有检测结果">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" />
          </template>
        </ElEmpty>
      </template>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { groupBy, isEmpty } from 'lodash-es'
import { useDict } from '~/lib/common/helpers/dict'
import { useFilterUtilities, useSelectionUtilities } from '~/lib/viewer/composables/ui'
import { NodeRenderView, SpeckleType, TreeNode } from '@speckle/viewer'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~/lib/viewer/composables/setup'
import { MathUtils } from 'three'
import { emit } from '~/lib/common/helpers/emitter'
import { validateType } from 'vue-types'

const { setSelectionFromObjectIds } = useSelectionUtilities()

/*const { hideObjects, showObjects, isolateObjects, unIsolateObjects } =
  useFilterUtilities()*/

/*const {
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
} = useInjectedViewerState()*/

const { instance } = useInjectedViewer()

const { validateRule } = useDict()

const emits = defineEmits(['validType'])

const props: any = defineProps({
  currentNode: {
    type: Object,
    default: () => {}
  },
  data: {
    type: Array,
    default: () => []
  },
  partTreeData: {
    type: Array,
    default: () => []
  },
  validType: {
    type: String,
    default: 'loi'
  }
})

const popoverCurrentKey = ref<any>('')
const popoverRef = ref<any>({})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => props.currentNode,
  (currentNode) => {
    if (currentNode.isLeaf && !isEmpty(currentNode)) {
      setDefaultMaterial()
    }
  }
)
const loading = computed(() => !props?.data?.loi.length > 0)

const currentObjIds = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return [
    ...new Set(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      Object.values(validateResult.value.result ?? {})
        ?.flat()
        .map((item: any) => item.ObjId)
    )
  ]
})

const lodValidateResult = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const data = Object.keys(validateResult.value.result).map((key: string) => {
    return {
      label: key,
      id: key
    }
  })
  return {
    data,
    props: {
      id: 'id',
      label: 'label'
    }
  }
})

const validateResult = computed(() => {
  const { currentNode, validType } = props
  let matchList: any = []
  if (validType === 'loi' && (!currentNode.isLeaf || isEmpty(currentNode))) {
    return {}
  }

  if (validType === 'loi') {
    const reduceChildren: any = props.data[validType].reduce((acc: any, cur: any) => {
      acc = acc.concat(cur.children)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    }, [])

    const findElementChildren = reduceChildren.find(
      (item: any) => item.id === currentNode.data.id
    )

    if (!findElementChildren) {
      return {
        result: []
      }
    }
    matchList = findElementChildren.children ?? []
  }
  if (validType === 'lod') {
    matchList = props.data[validType]
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const allElementMap: any = groupBy(matchList, (item: any) => item.elementName) || {}

  const notPassElementMap: any = {}
  let elementNum = 0
  let notPassElementNum = 0
  let passElementNum = 0
  for (const allElementMapItem in allElementMap) {
    elementNum += 1
    const notPass = allElementMap[allElementMapItem].some(
      (item: any) => item.result?.toString() === '0'
    )
    if (notPass) {
      //只要属性不合格得
      notPassElementNum += 1
      notPassElementMap[allElementMapItem] = allElementMap[allElementMapItem]
    } else {
      passElementNum += 1
    }
  }

  return {
    result: notPassElementMap,
    elementNum,
    notPassElementNum,
    passElementNum
  }
})

//打开碰撞检测面板  设置默认材质
const setDefaultMaterial = () => {
  const worldTree = instance.getWorldTree()
  const renderTree = worldTree.getRenderTree()
  const render = instance.getRenderer()

  const id_Material = new Map()
  const materialData = {
    id: MathUtils.generateUUID(),
    color: 0x1f87e8,
    opacity: 1,
    roughness: 1,
    metalness: 0,
    vertexColors: false
  }

  const meshNodes = worldTree.findAll((node: TreeNode) => {
    return node.model.renderView?.speckleType === SpeckleType.Mesh
  })

  for (const meshnode of meshNodes) {
    const rvs: NodeRenderView[] = renderTree.getRenderViewsForNode(meshnode)
    //   if (!meshnode.model.id.includes('~')) id_rvs_collidee.set(meshnode.model.id, rvs)
    for (const rv of rvs) {
      const material = render.getMaterial(rv)
      id_Material.set(rv.batchId, material)
    }
    materialData.color = 0xdedede
    materialData.opacity = 0.2
    render.setMaterial(rvs, materialData)
  }
  instance.requestRender()
}

const setPopoverRef = (el: any, key: string) => {
  popoverRef.value[key] = el
}

const handleScroll = ({ scrollLeft, scrollTop }) => {
  /*if (popoverCurrentKey.value) {
    popoverRef.value[popoverCurrentKey.value]?.hide?.()
  }*/
}

const handleItemClick = (values: any, key: string) => {
  const { validType } = unref(props)
  if (validType === 'loi') {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const [partObjId] = [...new Set(values.map((item: any) => item.ObjId))] as any
    const partId = props.partTreeData.find((item: any) => item.objId === partObjId)?.id
    const childObjectIds = props.partTreeData
      .filter((item: any) => item.parentId === partId)
      .map((item: any) => item.objId)
      .filter(Boolean)
    const objectIds = [partObjId, ...childObjectIds]
    /*instance.selection.resetColor()
    instance.selection.clearChangedColorObj()*/

    emit.emit('trackAndResetFilters')

    nextTick(() => {
      setDefaultMaterial()
      instance.selection.setUserObjectColors([
        { objectIds, color: '#F53F3F', alpha: 1 }
      ])
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      setSelectionFromObjectIds(objectIds)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      instance.zoom(objectIds)
    })
  }
  popoverCurrentKey.value = key
}

const handleGetBindLabel = (dictLabel: string, row: any) => {
  const { validType } = unref(props)
  if (validType === 'loi') {
    if (row.validRelation === 'IsDefined') {
      return dictLabel
    } else if (row.validRelation === 'Between') {
      // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
      return dictLabel + row.value1 + '-' + row.value2
    } else {
      // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
      return dictLabel + row.value1
    }
  } else {
    return dictLabel
  }
}

const handleGetDicLabelByValue = (data: any, row: any) => {
  const { validRelation } = row
  const { validType } = unref(props)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return validType === 'loi'
    ? data?.find((item: any) => item.value === validRelation)?.label || ''
    : validRelation
}

const handleGetFailNum = (list: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return list.filter((item: any) => item.result?.toString() === '0')?.length
}
</script>

<style lang="scss">
.popper-result-table {
  background: linear-gradient(180deg, #dcebff 0%, #ffffff 12.83%) !important;
  padding: 0 !important;
  .el-popover__title {
    padding: 16px !important;
    margin-bottom: 0 !important;
    font-size: 18px;
    font-weight: 500;
    color: rgba(52, 64, 84, 1);
  }
}
</style>
<style scoped lang="scss">
.result {
  :deep .tree {
    .el-tree-node__content {
      > i {
        display: none;
      }
    }
  }
  &-valid-summary {
    padding: 12px 16px;
    &-container {
      .num-element {
        font-weight: 700;
        color: var(--el-color-primary);
        font-size: 14px;
      }
      background-color: rgba(235, 238, 245, 1);
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 500;
      color: rgba(144, 147, 153, 1);
    }
  }
  &-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(235, 238, 245, 1);
    height: 60px;
    padding: 0 16px;
    width: 100%;
    &:hover {
      background-color: rgba(241, 247, 255, 1);
    }
    &-left {
      display: flex;
      flex-direction: column;
      gap: 2px;
      .title {
        font-size: 14px;
        font-weight: 600;
        color: rgba(24, 34, 48, 1);
      }
      .title-sub {
        font-size: 12px;
        font-weight: 500;
        color: rgba(102, 112, 133, 1);
      }
    }
    &-right {
      display: flex;
      .el-icon {
        color: rgba(152, 162, 179, 1);
        cursor: pointer;
      }
    }
  }
  :deep .el-empty {
    .el-empty__image {
      .iconfont {
        font-size: 40px;
        &.icon-sucess {
          color: rgba(0, 180, 42, 1);
        }
        &.icon-warming {
          color: rgba(230, 162, 60, 1);
        }
      }
      .loading {
        font-size: 40px;
        animation: loading-rotate 2s linear infinite;
      }
    }
    .el-empty__description {
      .description {
        color: var(--el-text-color-secondary);
        font-size: 14px;
        &.success {
          .num {
            color: var(--el-color-primary);
            font-weight: 600;
            padding: 0 1px;
          }
        }
      }
    }
  }
}
</style>
