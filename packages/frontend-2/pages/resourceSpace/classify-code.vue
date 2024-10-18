<template>
  <div class="code-content">
    <div class="header tab">
      <!-- <ElTabs v-model="activeTab" class="demo-tabs" @tab-click="handleClick">
        <ElTabPane label="分类编码" name="classify">
          <template #label>
            <span :class="['title', activeTab === 'classify' ? 'on' : '']">
              分类编码
            </span>
            <ElTag :type="activeTab === 'classify' ? 'primary' : 'info'">
              {{ classifyCodeCount }}
            </ElTag>
          </template>
        </ElTabPane>
      </ElTabs> -->
      <h2>分类编码</h2>
    </div>
    <div class="content">
      <ClientOnly>
        <NuxtPage />
      </ClientOnly>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Component as Comp, onMounted, Ref, ref } from 'vue'
import { ElTag, ElTabs, ElTabPane } from 'element-plus'
import {
  getAllRevitPropertyList,
  getAllUsrPropertyList
} from '~~/lib/auth/services/property'
import '~/assets/css/common.scss'

const route = useRoute()
const classifyCodeCount = ref(0)
const activeTab = ref('')
const router = useRouter()
onMounted(async () => {
  const pane = route.path.includes('code') ? 'classify-code' : ''
  activeTab.value = pane
  const params = {
    name: '',
    parameters: '',
    tag: ''
  }
  // const usrData = await getAllUsrPropertyList(params)
  // classifyCodeCount.value = usrData.length
})

watch(
  () => activeTab.value,
  (newVal) => {
    newVal && router.push(`/resourceSpace/${newVal}/code`)
  },
  { immediate: true }
)
const handleClick = () => {}
</script>
<style lang="scss" scoped>
.code-content {
  width: 100%;
  height: 100%;
  // overflow-y: auto;
  padding: 12px;

  .header {
    h2 {
      font-size: 24px;
      font-weight: 700;
      line-height: 32px;
      text-align: left;
      color: var(--text-1, #1d2129);
    }
    height: 40px;

    .title {
      font-size: 20px;
      margin-right: 8px;
    }
  }

  .content {
    height: calc(100% - 40px);
    // overflow-y: auto;
  }
}
</style>
