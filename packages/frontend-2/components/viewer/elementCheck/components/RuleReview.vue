<template>
  <div class="rule-review">
    <div class="panel">
      <div class="panel-content">
        <section class="valid-title">
          <i class="icon iconfont icon-xiaoyanguize"></i>
          <span>审查结果</span>
        </section>
        <section class="result">
          <div class="px-4 tree">
            <ElTreeV2
              :data="treeData"
              :props="tree.props"
              :item-size="72"
              :height="450"
            >
              <template #default="{ data }">
                <ElPopover
                  placement="right"
                  width="400"
                  title="结果查看"
                  popper-class="popper-result-table"
                  trigger="click"
                >
                  <template #reference>
                    <div class="result-item" @click="handleNodeClick">
                      <div class="result-item-left">
                        <span class="title">
                          <span class="index">
                            {{ handleGetIndex(treeData, data.id) }}
                          </span>
                          <span class="truncate" :title="data.label">
                            {{ data.label }}
                          </span>
                        </span>
                        <span class="title-sub">
                          <ElTag
                            v-if="handleGetPassNum(data.details) > 0"
                            type="success"
                          >
                            {{ `通过 ${handleGetPassNum(data.details)}` }}
                          </ElTag>
                          <ElTag
                            v-if="handleGetNoPassNum(data.details) > 0"
                            type="danger"
                          >
                            {{ `不通过 ${handleGetNoPassNum(data.details)}` }}
                          </ElTag>
                        </span>
                      </div>
                      <div class="result-item-right">
                        <ElIcon><ArrowRightBold /></ElIcon>
                      </div>
                    </div>
                  </template>

                  <div class="table">
                    <ElTable
                      :data="data.details"
                      :max-height="500"
                      show-overflow-tooltip
                      @row-click="handleRowClick"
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
                      <ElTableColumn prop="type" label="构件编号"></ElTableColumn>
                      <ElTableColumn
                        prop="description"
                        label="审查结果"
                        width="180"
                      ></ElTableColumn>
                    </ElTable>
                  </div>
                </ElPopover>
              </template>
            </ElTreeV2>
          </div>
        </section>
      </div>
      <div class="panel-footer">
        <ElButton type="primary" plain @click="handleViewReport">预览报告</ElButton>
        <ElButton type="primary" :loading="loading" @click="handleGenerateReport">
          {{ loading ? '生成中...' : '生成报告' }}
        </ElButton>
      </div>
    </div>
    <ViewerElementCheckComponentsReport
      ref="reportRef"
      :data="treeData"
      valid-type="ruleView"
      v-bind="$attrs"
    />
    <Teleport to="body">
      <ViewerElementCheckComponentsReportPdf
        ref="reportPdfRef"
        valid-type="ruleView"
        :data="treeData"
        v-bind="$attrs"
      />
    </Teleport>
  </div>
</template>

<script lang="ts" setup>
import { isEmpty } from 'lodash-es'
import { useSelectionUtilities } from '~/lib/viewer/composables/ui'
import { useInjectedViewer } from '~/lib/viewer/composables/setup'
import { MathUtils } from 'three'
import { NodeRenderView, SpeckleType, TreeNode } from '@speckle/viewer'
import { emit } from '~/lib/common/helpers/emitter'

const { setSelectionFromObjectIds } = useSelectionUtilities()
const { instance } = useInjectedViewer()

const props = defineProps({
  treeData: {
    type: Array,
    default: () => {
      return [
        {
          id: '1',
          label: '预制构件的吊钉重心对称审查',
          details: [
            {
              result: 0,
              type: 'V1-IP010',
              description: '吊钉重心不对称',
              objId: 'ea99918bc276fff49f0b13cebf59b270'
            },
            {
              result: 0,
              type: 'V1-IP011',
              description: '吊钉重心不对称',
              objId: '003caf6c6528e0ce6176a209b0324fdc'
            },
            {
              result: 1,
              type: 'V1-IP101',
              description: '通过',
              objId: '9ba8ea06c65bf025070f904765b594d1'
            },
            {
              result: 1,
              type: 'V1-IP102',
              description: '通过',
              objId: '7cab67b67f070b1f34cc3be7a0dd11cc'
            }
          ]
        },
        {
          id: '2',
          label: '预制构件的洞孔与吊点进行碰撞检测',
          details: [
            {
              result: 0,
              type: 'V1-IP010',
              description: '吊钉重心不对称',
              objId: 'ea99918bc276fff49f0b13cebf59b270'
            },
            {
              result: 0,
              type: 'V1-IP011',
              description: '吊钉重心不对称',
              objId: '003caf6c6528e0ce6176a209b0324fdc'
            }
          ]
        },
        {
          id: '3',
          label: '预制构件的吊钉重心对称审查',
          details: [
            {
              result: 1,
              type: 'V1-IP010',
              description: '通过',
              objId: 'ea99918bc276fff49f0b13cebf59b270'
            },
            {
              result: 1,
              type: 'V1-IP011',
              description: '通过',
              objId: '003caf6c6528e0ce6176a209b0324fdc'
            }
          ]
        }
      ]
    }
  },
  partTreeData: {
    type: Array,
    default: () => []
  }
})

const reportRef = ref()
const reportPdfRef = ref()

const loading = ref(false)
const tree = ref({
  props: {
    label: 'label',
    id: 'id'
  }
})

const handleViewReport = () => {
  reportRef.value.handleOpen()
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

//打开碰撞检测面板  设置默认材质
const setDefaultMaterial = () => {
  const worldTree = instance.getWorldTree()
  const renderTree = worldTree.getRenderTree()
  const render = instance.getRenderer()

  // eslint-disable-next-line camelcase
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
      // eslint-disable-next-line camelcase
      id_Material.set(rv.batchId, material)
    }
    materialData.color = 0xdedede
    materialData.opacity = 0.2
    render.setMaterial(rvs, materialData)
  }
  instance.requestRender()
}

const handleGetIndex = (data, id) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return,@typescript-eslint/restrict-plus-operands
  return data.findIndex((item: any) => item.id === id) + 1
}
const handleGetPassNum = (data) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data.filter((item: any) => item.result?.toString() === '1').length
}
const handleGetNoPassNum = (data) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data.filter((item: any) => item.result?.toString() === '0').length
}

const handleNodeClick = () => {
  instance.zoom([])
  emit.emit('trackAndResetFilters')
}

const handleRowClick = (row) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const partObjId = row.objId
  const partId = props.partTreeData.find((item: any) => item.objId === partObjId)?.id
  const childObjectIds = props.partTreeData
    .filter((item: any) => item.parentId === partId)
    .map((item: any) => item.objId)
    .filter(Boolean)
  const objectIds = [partObjId, ...childObjectIds]

  emit.emit('trackAndResetFilters')

  nextTick(() => {
    setDefaultMaterial()
    instance.selection.setUserObjectColors([{ objectIds, color: '#F53F3F', alpha: 1 }])
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    setSelectionFromObjectIds(objectIds)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    instance.zoom(objectIds)
  })
}
</script>

<style scoped lang="scss">
.rule-review {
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

      .result {
        :deep .tree {
          .el-tree-node__content {
            > i {
              display: none;
            }
          }
        }
        &-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(235, 238, 245, 1);
          height: 72px;
          padding: 0 16px;
          width: 100%;
          &:hover {
            background-color: rgba(241, 247, 255, 1);
          }
          &-left {
            max-width: calc(100% - 16px);
            display: flex;
            flex-direction: column;
            gap: 10px;
            .title {
              display: flex;
              gap: 4px;
              font-size: 14px;
              font-weight: 600;
              color: rgba(24, 34, 48, 1);
              .index {
                height: 22px;
                width: 22px;
                display: inline-block;
                background-color: #f2f4f7;
                text-align: center;
                line-height: 22px;
                border-radius: 4px;
              }
              .truncate {
                width: calc(100% - 22px);
              }
            }
            .title-sub {
              display: flex;
              gap: 6px;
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
}
</style>
