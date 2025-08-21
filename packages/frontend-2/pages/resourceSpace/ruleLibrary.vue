<template>
  <div class="rule">
    <div class="header tab">
      <ElTabs v-model="activeTab" class="demo-tabs">
        <ElTabPane label="rule" name="rule">
          <template #label>
            <span :class="['title', activeTab === 'rule' ? 'on' : '']">规则库</span>
          </template>
        </ElTabPane>
        <ElTabPane label="detection" name="detection">
          <template #label>
            <span :class="['title', activeTab === 'detection' ? 'on' : '']">
              检测指标
            </span>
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

const route = useRoute()
const activeTab = ref('')
const router = useRouter()

onMounted(() => {
  const pane = route.path.includes('ruleLibrary/detection') ? 'detection' : 'rule'
  activeTab.value = pane
})

watch(
  () => activeTab.value,
  (newVal) => {
    const cacheStreamId = localStorage.getItem('detectionActiveProject')
    if (newVal) {
      if (cacheStreamId) {
        router.push(
          `/resourceSpace/ruleLibrary/${newVal}?cacheStreamId=${cacheStreamId}`
        )
      } else {
        router.push(`/resourceSpace/ruleLibrary/${newVal}`)
      }
    }
  },
  { immediate: true }
)
</script>
<style lang="scss" scoped>
.rule {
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
