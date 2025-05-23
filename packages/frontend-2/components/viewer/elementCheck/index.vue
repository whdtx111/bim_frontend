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
              @node-click="handleNodeClick"
            >
              <template #default="{ node, data }">
                <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
                  <svg
                    v-if="node.isLeaf"
                    class="icon svg-icon icon-lei"
                    aria-hidden="true"
                  >
                    <use xlink:href="#icon-lei"></use>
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
            />
          </div>
        </template>
      </div>
      <div v-if="!isEmpty(tree.data)" class="panel-footer">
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
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { isEmpty } from 'lodash-es'

const fetchService = new FetchService()

const route = useRoute()
const reportRef = ref()

const tree = ref({
  data: [],
  props: {
    label: 'name',
    children: 'rulesDetails'
  },
  currentNode: {}
})

const loading = ref(false)

const aiResult = ref([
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

const handleNodeClick = (_: any, currentNode: any) => {
  tree.value = {
    ...unref(tree),
    currentNode
  }
}
const handleGenerateReport = async () => {
  reportRef.value.handleOpen()
  try {
    loading.value = true
    await nextTick()
    setTimeout(() => {
      reportRef.value.handlePreviewPDF()
      loading.value = false
    }, 500) // 根据表格复杂度调整延迟时间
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

onMounted(() => {
  handleGetRuleTree()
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
