<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="title">
        <span>构件校验</span>
      </div>
    </template>

    <section class="panel">
      <div class="panel-content">
        <div class="title">
          <i class="icon iconfont icon-xiaoyanguize"></i>
          <span>校验规则</span>
        </div>
        <div class="tree">
          <ElTree node-key="id" :data="tree.data" :props="tree.props">
            <template #default="{ node, data }">
              <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
                <i v-if="node.isLeaf" class="iconfont icon-lei"></i>
                <svg v-else class="icon svg-icon icon-bianma" aria-hidden="true">
                  <use xlink:href="#icon-bianma"></use>
                </svg>
                <span>{{ node.label }}</span>
              </div>
            </template>
          </ElTree>
        </div>
        <div class="title">
          <i class="icon iconfont icon-xiaoyanjieguo"></i>
          <span>校验结果</span>
        </div>
        <div class="valid-result">
          <template v-if="isEmpty(validateResult)">
            <ElEmpty description="还没有检测结果">
              <template #image>
                <img src="~~/assets/images/empty-box.png" alt="" />
              </template>
            </ElEmpty>
          </template>
        </div>
      </div>
      <div class="panel-footer">
        <ElButton type="primary" @click="handleGenerateReport">生成报告</ElButton>
      </div>
    </section>
    <ViewerElementCheckComponentsReport ref="reportRef" v-bind="$attrs" />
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
  }
})

const validateResult = ref([])
const handleGenerateReport = () => {
  reportRef.value.handleOpen()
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
    > .title {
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
                font-size: 18px;
              }
            }
          }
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
    padding-right: 12px;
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
