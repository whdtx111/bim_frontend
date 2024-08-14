<template>
  <div class="ebs-dict-content">
    <div class="header">
      <ElTabs v-model="activeTab" class="demo-tabs" @tab-click="handleClick">
        <ElTabPane label="ebs" name="ebs">
          <template #label>
            <span :class="['title', activeTab === 'ebs' ? 'on' : '']">ebs字典</span>
            <ElTag :type="activeTab === 'ebs' ? 'primary' : 'info'">
              {{ ebsCount }}
            </ElTag>
          </template>
        </ElTabPane>
        <ElTabPane label="wbs" name="wbs">
          <template #label>
            <span :class="['title', activeTab === 'wbs' ? 'on' : '']">wbs字典</span>
            <ElTag :type="activeTab === 'wbs' ? 'primary' : 'info'">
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
const route = useRoute()
const ebsCount = ref(0)
const wbsCount = ref(0)
const activeTab = ref('')
const router = useRouter()
onMounted(() => {
  const pane = route.path.includes('ebsDict/wbs') ? 'wbs' : 'ebs'
  console.warn(pane)
  activeTab.value = pane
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
  padding: 12px;
  background: #fff;

  .header {
    height: 40px;

    .title {
      font-size: 20px;
      margin-right: 8px;
    }
  }
}
</style>
