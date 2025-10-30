<template>
  <ClientOnly>
    <ElDrawer
      v-model="drawer.visible"
      title="版本历史"
      class="drawer"
      size="400"
      destroy-on-close
      align-center
      append-to=".history-container"
      @closed="handleClose"
    >
      <template #title>
        <span class="el-drawer__title flex gap-[2px] items-center">
          <ElIcon class="icon">
            <Clock />
          </ElIcon>
          <span>版本历史</span>
        </span>
      </template>
      <ElScrollbar>
        <section v-if="!isEmpty(drawer.data)" class="drawer-content">
          <ElTimeline>
            <ElTimelineItem
              v-for="(item, index) in drawer.data"
              :key="index"
              :timestamp="item.checkTime"
              :class="{ version: !!item.version }"
            >
              <ElSpace class="content" :size="4" :spacer="spacer">
                <span v-for="(contentItem, key) in handleContent(item)" :key="key">
                  {{ contentItem }}
                </span>
              </ElSpace>
              <span v-if="!!item.version" class="download">
                <ElButton
                  :loading="drawer.loading"
                  text
                  link
                  @click="handleDownload(item)"
                >
                  <span v-if="drawer.loading">下载中...</span>
                  <span v-else class="flex items-center">
                    <i class="iconfont icon-download-cloud px-[1px] pt-[2px]"></i>
                    <span>下载</span>
                  </span>
                </ElButton>
              </span>
              <template v-if="item.version" #dot>
                <div class="tag">
                  <ElTag size="default" class="w-[40px]">{{ item.version }}</ElTag>
                </div>
              </template>
            </ElTimelineItem>
          </ElTimeline>
        </section>
        <ElEmpty v-else class="h-full" description="暂无历史数据">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" />
          </template>
        </ElEmpty>
      </ElScrollbar>
    </ElDrawer>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { ElDivider } from 'element-plus'
import { Clock } from '@element-plus/icons-vue'
import { isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const fetchService = new FetchService()

const dataTemplateMixStore = useDataTemplateMixStore()

const { currentTreeNodeData } = storeToRefs(dataTemplateMixStore)

const drawer: any = ref({
  visible: false,
  loading: false,
  data: []
})

watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value.id,
  (id) => {
    if (id && drawer.value.visible) {
      handleClose()
    }
  }
)

const spacer = h(ElDivider, {
  direction: 'vertical'
})

const handleClose = () => {
  drawer.value = {
    ...unref(drawer),
    visible: false
  }
}

const handleOpen = () => {
  drawer.value = {
    ...unref(drawer),
    visible: true
  }
  handleGetVersionHistoryList()
}

const handleContent = (item: any) => {
  const { insertCount, deleteCount, updateCount } = item
  const contentList = []
  if (Number(insertCount) > 0) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    contentList.push(`新增${insertCount}条`)
  }
  if (Number(deleteCount) > 0) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    contentList.push(`删除${deleteCount}条`)
  }
  if (Number(updateCount) > 0) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    contentList.push(`修改${updateCount}条`)
  }
  return contentList
}

const handleDownload = async (item) => {
  try {
    drawer.value = {
      ...unref(drawer),
      loading: true
    }
    const params = {
      id: item.id
    }
    await fetchService.download(
      '/sp/templateUpdate/downloadTemplateVersionData.do',
      params
    )
  } finally {
    drawer.value = {
      ...unref(drawer),
      loading: false
    }
  }
}

const handleGetVersionHistoryList = async () => {
  try {
    const { id: streamId, modelId: branchId } = useRoute().params
    const params = {
      templateId: currentTreeNodeData.value.id,
      streamId,
      branchId
    }
    const { success, data } = await fetchService.get(
      '/sp/templateUpdate/checkTemplate.do',
      params
    )
    if (success) {
      drawer.value = {
        ...unref(drawer),
        data
      }
    }
  } finally {
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.drawer {
  &-content {
    :deep .el-timeline {
      &-item {
        &:hover {
          background-color: #f9fafb;
          border-radius: 4px;
          .download {
            display: block !important;
          }
        }
        &.version {
          .el-timeline-item__content {
            padding-top: 4px;
          }
        }
        &:first-child {
          .el-timeline-item__dot {
            .tag {
              .el-tag {
                background-color: #182230;
                color: #ffffff;
              }
            }
          }
        }
        &__tail {
          left: 30px;
          top: 12px;
        }
        &__dot {
          left: 30px;
          top: 12px;
          .tag {
            margin-left: -18px;
            .el-tag {
              font-weight: 700;
              font-size: 14px;
              background-color: #eaecf0;
              color: #475467;
            }
          }
        }
        .el-timeline-item__node {
          top: 14px;
          left: 25px;
        }
        &__wrapper {
          padding-left: 60px;
          padding-top: 12px;
          .el-timeline-item__content {
            font-weight: 600;
            font-size: 14px;
            color: #182230;
            .el-space {
              > span {
                display: flex;
              }
              .el-divider {
                border-left: 2px solid #182230;
                margin: 0 4px;
              }
            }
            .download {
              position: absolute;
              right: 16px;
              top: 30px;
              display: none;
            }
          }
        }
      }
    }
  }
}
</style>
