<template>
  <div class="issue-list">
    <div v-for="(item, index) in issueData" :key="item.id" class="issue-item">
      <div class="issue-item-top">
        <img :src="item.url" alt="" @click="zoom(item)" />
        <div class="issue-item-info">
          <div class="flex items-center justify-between row">
            <div>
              <span style="background-color: #f2f4f7">{{ `#${index + 1}` }}</span>
              <span
                style="margin-left: 4px; background-color: rgba(0, 180, 42, 0.1)"
                :style="{
                  color: `${item.taskStatus === '待处理' ? '#FF7D00' : '#00B42A'}`,
                  background: `${
                    item.taskStatus === '待处理'
                      ? 'rgba(255, 125, 0, 0.1)'
                      : 'rgba(0, 180, 42, 0.1)'
                  }`
                }"
              >
                {{ item.taskStatus }}
              </span>
            </div>
            <div
              class="flex items-center justify-between row"
              style="margin-left: 30px; cursor: pointer"
              @click="editOne(index)"
            >
              <ElIcon size="14" class="ml-1">
                <Edit />
              </ElIcon>
              <span>编辑</span>
            </div>
          </div>
          <div class="issue-item-desc">
            {{ item.detail }}
          </div>
        </div>
      </div>
      <div class="issue-item-bottom">
        <span>{{ item.modifyUser }}</span>
        <span>{{ `${getTimeDifference(item.deadLine)}` }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useInjectedViewer } from '~~/lib/viewer/composables/setup'
const { instance } = useInjectedViewer()
import { Document } from '@element-plus/icons-vue'
import { getIssueList } from '~/lib/auth/services/issue'
import { MathUtils } from 'three'
import { TreeNode } from '@speckle/viewer'
import { NodeRenderView } from '@speckle/viewer'
import { SpeckleType } from '@speckle/viewer'

const render = instance.getRenderer()

interface IssueItem {
  id: string
  title: string
  taskStatus: string
  modifyUser: string
  deadLine: string
  detail: string
  url: string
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

const materialData = {
  id: MathUtils.generateUUID(),
  color: 0x1f87e8,
  opacity: 1,
  roughness: 1,
  metalness: 0,
  vertexColors: false
}
const worldTree = instance.getWorldTree()
const renderTree = worldTree.getRenderTree()
const zoom = (data: any) => {
  render.resetMaterials()
  const meshNodes = worldTree.findAll((node: TreeNode) => {
    return node.model.renderView?.speckleType === SpeckleType.Mesh
  })
  for (const meshnode of meshNodes) {
    const rvs: NodeRenderView[] = renderTree.getRenderViewsForNode(meshnode)
    //   if (!meshnode.model.id.includes('~')) id_rvs_collidee.set(meshnode.model.id, rvs)
    materialData.color = 0xdedede
    materialData.opacity = 0.2
    render.setMaterial(rvs, materialData)
  }

  const targetRvs: NodeRenderView[] = renderTree.getRenderViewsForNodeId(data.targetId)
  const collisionIds = JSON.parse(data.collisionId)
  let collisionRvs: NodeRenderView[] = []
  collisionIds.forEach((id: string) => {
    const rvs = renderTree.getRenderViewsForNodeId(id)
    collisionRvs = [...collisionRvs, ...rvs]
  })

  materialData.color = 0xee0022
  materialData.opacity = 1
  render.setMaterial(targetRvs, materialData)
  materialData.color = 0x4cb050
  materialData.opacity = 1
  render.setMaterial(collisionRvs, materialData)
  instance.requestRender()
  instance.zoom([data.targetId])
}

const reFresh = async () => {
  const res = await getIssueList({ streamId: props.streamId, commitId: props.commitId })
  issueData.value = res.data
  console.log(issueData.value)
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
  if (days > 0) parts.push(`${days}天${hours > 0 ? '' : '前'}`)
  if (hours > 0) parts.push(`${hours}小时前`)
  // if (minutes > 0) parts.push(`${minutes}分钟`)
  // if (seconds > 0) parts.push(`${seconds}秒`)

  return parts.join(' ')
}

defineExpose({
  reFresh
})
</script>

<style scoped lang="scss">
.issue-list {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  font-size: 13px;
}

.issue-item {
  height: 120px;
  display: flex;
  padding: 10px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.issue-item-top {
  width: 100%;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-direction: row;

  img {
    width: 90px;
    height: 100%;
  }
}
.issue-item-info {
  font-size: 10px;
  margin-left: 8px;
  span {
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: bold;
  }
}

.issue-item-desc {
  margin-top: 4px;
  width: 100%;
  height: 36px;
  font-size: 12px;
  word-break: break-all;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.issue-item-bottom {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-direction: row;
  font-size: 12px;
  color: rgba(134, 144, 156, 1);
  margin-top: 12px;
}
</style>
