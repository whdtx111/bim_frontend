<template>
  <div class="issue-list">
    <div v-for="(item, index) in issueData" :key="item.id" class="issue-item">
      <div class="issue-icon" @click="editOne(index)">
        <ElIcon><Document /></ElIcon>
      </div>
      <div class="issue-content">
        <div class="issue-header">
          <span class="issue-id">#{{ index + 1 }}</span>
          <span class="issue-title" :title="item.title">{{ item.title }}</span>
          <ElTag
            :type="item.taskStatus === '已处理' ? 'success' : 'warning'"
            size="small"
          >
            {{ item.taskStatus }}
          </ElTag>
        </div>
        <div class="issue-footer">
          <span class="issue-sender">发送人：{{ item.modifyUser }}</span>
          <span class="issue-time">{{ getTimeDifference(item.deadLine) + '前' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Document } from '@element-plus/icons-vue'
import { getIssueList } from '~/lib/auth/services/issue'

interface IssueItem {
  id: string
  title: string
  taskStatus: string
  modifyUser: string
  deadLine: string
}
const props = defineProps<{
  streamId: string
  commitId: string
  editIssue: () => void
}>()

const issueData = ref<IssueItem[]>([])

const editOne = (index: number) => {
  props.editIssue(issueData.value[index])
}

const reFresh = async () => {
  const res = await getIssueList({ streamId: props.streamId, commitId: props.commitId })

  issueData.value = res.data
}

const getTimeDifference = (targetDateString: string): string => {
  const targetDate: Date = new Date(targetDateString)
  const currentDate: Date = new Date()

  const difference: number = currentDate.getTime() - targetDate.getTime()

  if (difference < 0) {
    return '目标日期已经过去'
  }

  const days: number = Math.floor(difference / (1000 * 60 * 60 * 24))
  const hours: number = Math.floor(
    (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  )
  const minutes: number = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
  const seconds: number = Math.floor((difference % (1000 * 60)) / 1000)

  const parts: string[] = []
  if (days > 0) parts.push(`${days}天`)
  if (hours > 0) parts.push(`${hours}小时`)
  // if (minutes > 0) parts.push(`${minutes}分钟`)
  // if (seconds > 0) parts.push(`${seconds}秒`)

  return parts.join(' ')
}

defineExpose({
  reFresh
})
</script>

<style scoped>
.issue-list {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  font-size: 13px;
}

.issue-item {
  display: flex;
  padding: 10px;
  border-bottom: 1px solid #ebeef5;
}

.issue-item:last-child {
  border-bottom: none;
}

.issue-icon {
  margin-right: 10px;
  font-size: 18px;
  color: #409eff;
  display: flex;
  align-items: center;
}

.issue-content {
  flex: 1;
}

.issue-header {
  display: flex;
  align-items: center;
  margin-bottom: 3px;
}

.issue-id {
  font-weight: bold;
  margin-right: 8px;
}

.issue-title {
  flex: 1;
  margin-right: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px; /* 根据需要调整 */
}

.issue-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

:deep(.el-tag--small) {
  height: 18px;
  padding: 0 4px;
  font-size: 11px;
}
</style>
