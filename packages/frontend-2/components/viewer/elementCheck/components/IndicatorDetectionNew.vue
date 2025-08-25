<template>
  <div class="indicator-detection">
    <div class="panel">
      <div class="panel-content">
        <section class="valid-title">
          <i class="icon iconfont icon-xiaoyanguize"></i>
          <span>检测结果</span>
        </section>
        <div class="result-valid-summary-container">
          <span class="num-element">{{ unpassNum }}</span>
          <span>
            {{ `个构件不符合校验（总计${totalNum}个）` }}
          </span>
        </div>
        <section class="result">
          <div class="px-4 tree">
            <ElTreeV2 :data="objData" :props="treeProps" :item-size="72" :height="450">
              <template #default="{ data }">
                <ElPopover
                  placement="right"
                  width="400"
                  title="结果查看"
                  popper-class="popper-result-table"
                  trigger="click"
                >
                  <template #reference>
                    <div class="result-item" @click="handleNodeClick(data.objId)">
                      <div class="result-item-left">
                        <span class="title">
                          <span class="truncate" :title="data.label">
                            {{ data.label }}
                          </span>
                        </span>
                        <span class="title-sub">
                          <span>{{ `${data.unpassNum}项指标不合格` }}</span>
                        </span>
                      </div>
                      <div class="result-item-right">
                        <ElIcon><ArrowRightBold /></ElIcon>
                      </div>
                    </div>
                  </template>

                  <div class="table">
                    <ElTable
                      :data="data.detail"
                      :max-height="500"
                      show-overflow-tooltip
                    >
                      <ElTableColumn prop="result" label="结果" width="60">
                        <template #default="{ row }">
                          <span class="flex">
                            <ElIcon color="#F53F3F"><CloseBold /></ElIcon>
                          </span>
                        </template>
                      </ElTableColumn>
                      <ElTableColumn
                        prop="objName"
                        label="检测对象"
                        width="100"
                      ></ElTableColumn>
                      <ElTableColumn
                        prop="checkTarget"
                        label="检测指标"
                        width="100"
                      ></ElTableColumn>
                      <ElTableColumn prop="checkResult" label="审查情况" width="180">
                        <template #default="{ row }">
                          {{ `实际偏差${row.checkResult}，不合格` }}
                        </template>
                      </ElTableColumn>
                    </ElTable>
                  </div>
                </ElPopover>
              </template>
            </ElTreeV2>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { CheckTarget } from '~/pages/resourceSpace/ruleLibrary/fetch'
import { useInjectedViewer } from '~/lib/viewer/composables/setup'
import { useSelectionUtilities } from '~/lib/viewer/composables/ui'

const { setSelectionFromObjectIds } = useSelectionUtilities()

const { instance } = useInjectedViewer()

interface CheckDetail {
  objName: string
  checkTarget: CheckTarget
  checkResult: number
}

interface Obj {
  objId: string
  label: string
}

interface CheckItem {
  unpassNum: number
  detail: CheckDetail[]
}

type CheckObj = Obj & CheckItem

const objData = ref<CheckObj[]>([
  {
    objId: '1',
    label: '预制墙 部件 / V1-SP001',
    unpassNum: 3,
    detail: [
      {
        objName: '预埋线盒1',
        checkTarget: '垂直方向位置（Z）',
        checkResult: 1
      },
      {
        objName: '预埋线盒1',
        checkTarget: '水平方向位置（X）',
        checkResult: 1
      },
      {
        objName: '预埋钢板',
        checkTarget: '垂直方向位置（Z）',

        checkResult: 1
      }
    ]
  }
])

const totalNum = ref<number>(0)
const unpassNum = ref<number>(0)
const treeProps = {
  label: 'label',
  id: 'id'
}

const handleNodeClick = (id: string) => {
  const objectIds = [id]
  nextTick(() => {
    //   setDefaultMaterial()
    instance.selection.setUserObjectColors([{ objectIds, color: '#F53F3F', alpha: 1 }])
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    setSelectionFromObjectIds(objectIds)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    instance.zoom(objectIds)
  })
}
</script>

<style scoped lang="scss">
.indicator-detection {
  .panel {
    min-height: 300px;

    .result-valid-summary-container {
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
