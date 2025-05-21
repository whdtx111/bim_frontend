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
      <template v-if="currentNode.isLeaf">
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

        <template v-else-if="validateResult.notPassPropertyNum === 0">
          <ElEmpty>
            <template #description>
              <div class="description success">
                <span>模型内</span>
                <span class="num">{{ validateResult.passPropertyNum }}</span>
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
                {{ `个构件不符合校验（总计${validateResult.notPassPropertyNum}个）` }}
              </span>
            </div>
          </div>
          <div v-for="(value, key) in validateResult.result" :key="key" class="px-4">
            <div class="result-item">
              <div class="result-item-left">
                <span class="title">{{ key }}</span>
                <span class="title-sub">
                  {{ `${handleGetFailNum(value)}条属性校验失败` }}
                </span>
              </div>
              <div class="result-item-right">
                <ElPopover
                  placement="right"
                  width="400"
                  title="结果查看"
                  popper-class="popper-result-table"
                  :show-arrow="false"
                >
                  <template #reference>
                    <ElIcon><ArrowRightBold /></ElIcon>
                  </template>
                  <div class="table">
                    <ElTable :data="value">
                      <ElTableColumn prop="result" label="结果" width="80">
                        <template #default="{ row }">
                          <span v-if="row.result?.toString() === '0'">
                            <ElIcon color="#F53F3F"><CloseBold /></ElIcon>
                          </span>
                          <span v-else>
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
                      <ElTableColumn prop="validRelation" label="校验关系" width="140">
                        <template #default="{ row }">
                          <span>
                            {{
                              handleGetDicLabelByValue(validateRule, row.validRelation)
                            }}
                          </span>
                        </template>
                      </ElTableColumn>
                    </ElTable>
                  </div>
                </ElPopover>
              </div>
            </div>
          </div>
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

const { validateRule } = useDict()

const props = defineProps({
  currentNode: {
    type: Object,
    default: () => {}
  }
})

const loading = ref(false)
const data = ref([
  {
    ruleName: '沙特部件校验',
    children: [
      {
        id: '6222be9e-8488-4cfb-b77c-21ba3fc7f012',
        typeName: '预制墙-带门窗洞',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      },
      {
        id: '5ac7190b-1074-4bff-b4bf-63c5f6dab992',
        typeName: '预制S型楼板',
        children: []
      },
      {
        id: 'b4a5a1be-d0ec-4b87-8b1a-c889fa630877',
        typeName: '预制H型楼板',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'GreaterThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'LessThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          }
        ]
      },
      {
        typeName: '预制Q形墙',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'GreaterThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'LessThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      }
    ]
  },
  {
    ruleName: '长沙水闸',
    children: [
      {
        typeName: '预制墙-带门窗洞',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      },
      {
        typeName: '预制Q形墙',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'GreaterThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'LessThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      }
    ]
  }
])

const handleGetDicLabelByValue = (data: any, value: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data?.find((item: any) => item.value === value)?.label || ''
}

const validateResult = computed(() => {
  const { currentNode } = props
  if (!currentNode.isLeaf || isEmpty(currentNode)) {
    return {}
  }

  const reduceChildren = data.value.reduce((acc: any, cur: any) => {
    acc = acc.concat(cur.children)
    return acc
  }, [])
  const findElementChildren = reduceChildren.find(
    (item: any) => item.id === currentNode.data.id
  )

  const result: any =
    groupBy(findElementChildren.children ?? [], (item: any) => item.elementName) || {}

  const elementNum = Object.keys(result)?.length
  const notPassPropertyNum = findElementChildren.children.filter(
    (item: any) => item.result?.toString() === '0'
  )?.length
  const passPropertyNum = findElementChildren.children.filter(
    (item: any) => item.result?.toString() === '1'
  )?.length
  return {
    result,
    elementNum,
    notPassPropertyNum,
    passPropertyNum
  }
})

const handleGetFailNum = (list: any) => {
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
    font-weight: 600;
    color: rgba(52, 64, 84, 1);
  }
}
</style>
<style scoped lang="scss">
.result {
  &-valid-summary {
    padding: 16px;
    &-container {
      .num-element {
        font-weight: 700;
        color: var(--el-color-primary);
        font-size: 14px;
      }
      background-color: rgba(235, 238, 245, 1);
      padding: 12px 16px;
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
