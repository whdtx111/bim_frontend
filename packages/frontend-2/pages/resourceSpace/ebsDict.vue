<template>
  <div class="ebs-dict-content">
    <div class="header tab">
      <ElTabs v-model="activeTab" class="demo-tabs" @tab-click="handleClick">
        <ElTabPane label="ebs" name="ebs">
          <template #label>
            <span :class="['title', activeTab === 'ebs' ? 'on' : '']">EBS字典</span>
            <ElTag
              :type="activeTab === 'ebs' ? 'primary' : 'info'"
              round
              effect="light"
            >
              {{ ebsCount }}
            </ElTag>
          </template>
        </ElTabPane>
        <ElTabPane label="wbs" name="wbs">
          <template #label>
            <span :class="['title', activeTab === 'wbs' ? 'on' : '']">WBS字典</span>
            <ElTag
              :type="activeTab === 'wbs' ? 'primary' : 'info'"
              round
              effect="light"
            >
              {{ wbsCount }}
            </ElTag>
          </template>
        </ElTabPane>
      </ElTabs>
    </div>
    <div class="content">
      <NuxtPage />
    </div>
  </div>
</template>
<script setup lang="ts">
import { Component as Comp, onMounted, Ref, ref } from 'vue'
import { ElTag, ElTabs, ElTabPane } from 'element-plus'
import { getAllEbsList, getAllWbsList } from '~~/lib/auth/services/ebs'

const route = useRoute()
const ebsCount = ref(0)
const wbsCount = ref(0)
const activeTab = ref('')
const router = useRouter()
onMounted(async () => {
  const pane = route.path.includes('ebsDict/wbs') ? 'wbs' : 'ebs'
  activeTab.value = pane
  const ebsData = await getAllEbsList()
  const wbsData = await getAllWbsList()
  ebsCount.value = ebsData.length
  wbsCount.value = wbsData.length
})

watch(
  () => activeTab.value,
  (newVal) => {
    console.warn(newVal)

    newVal && router.push(`/resourceSpace/ebsDict/${newVal}`)
  },
  { immediate: true }
)
const handleClick = () => {}
</script>
<style lang="scss" scoped>
.ebs-dict-content {
  width: 100%;
  height: 100%;
  // overflow-y: auto;
  padding: 8px 12px 12px 12px;

  .header {
    height: 40px;

    .title {
      font-size: 20px;
      margin-right: 8px;
      font-weight: 600;
    }

    :deep() {
      .el-tabs__nav-scroll {
        padding-left: 0 !important;
      }
    }
  }

  .content {
    height: calc(100% - 40px);
    // overflow-y: auto;
  }
}
</style>
