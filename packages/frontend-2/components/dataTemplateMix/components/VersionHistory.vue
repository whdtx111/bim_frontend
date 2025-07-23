<template>
  <ClientOnly>
    <ElDrawer
      v-model="drawer.visible"
      title="版本历史"
      class="drawer"
      size="400"
      destroy-on-close
      align-center
      append-to=".content"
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
        <section class="drawer-content">
          <ElTimeline>
            <ElTimelineItem
              v-for="(item, index) in drawer.data"
              :key="index"
              :timestamp="item.time"
            >
              {{ handleContent(item) }}
              <template v-if="item.version" #dot>
                <div class="tag">
                  <ElTag size="default">{{ item.version }}</ElTag>
                </div>
              </template>
            </ElTimelineItem>
          </ElTimeline>
        </section>
      </ElScrollbar>
    </ElDrawer>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { Clock } from '@element-plus/icons-vue'

const drawer = ref({
  visible: false,
  loading: false,
  data: [
    {
      insert: 160,
      del: 0,
      update: 24,
      time: '2025.05.14 15:20',
      version: 'V5'
    },
    {
      insert: 60,
      del: 0,
      update: 0,
      time: '2025.05.10 15:20',
      version: 'V4'
    },
    {
      insert: 0,
      del: 0,
      update: 128,
      time: '2025.05.9 15:20',
      version: 'V3'
    },
    {
      insert: 0,
      del: 5,
      update: 0,
      time: '2025.05.7 15:20',
      version: ''
    },
    {
      insert: 160,
      del: 6,
      update: 24,
      time: '2025.05.6 15:20',
      version: ''
    },
    {
      insert: 160,
      del: 0,
      update: 24,
      time: '2025.05.4 15:20',
      version: 'V2'
    }
  ]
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
}

const handleContent = (item) => {
  const { insert, del, update } = item
  const contentList = []
  if (Number(insert) > 0) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    contentList.push(`新增${insert}条`)
  }
  if (Number(del) > 0) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    contentList.push(`删除${del}条`)
  }
  if (Number(update) > 0) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    contentList.push(`修改${update}条`)
  }
  return contentList.join(' | ')
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.drawer {
  &-content {
    padding-left: 24px;
    :deep .el-timeline {
      &-item {
        &:first-child {
          .el-timeline-item__tail {
            top: 2px;
          }
          .el-timeline-item__dot {
            .tag {
              .el-tag {
                background-color: #182230;
                color: #ffffff;
              }
            }
          }
        }
        &__dot {
          .tag {
            margin-left: -12px;
            .el-tag {
              font-weight: 700;
              font-size: 14px;
              background-color: #eaecf0;
              color: #475467;
            }
          }
        }
        &__wrapper {
          padding-left: 42px;
          .el-timeline-item__content {
            font-weight: 600;
            font-size: 14px;
            color: #182230;
          }
        }
      }
    }
  }
}
</style>
