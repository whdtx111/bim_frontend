<template>
  <div class="property-content">
    <div class="header tab">
      <span class="title">用户字典</span>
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

const route = useRoute()
const usrCount = ref(0)
const revitCount = ref(0)
const activeTab = ref('')
const router = useRouter()
onMounted(async () => {
  const pane = route.path.includes('revit') ? 'revit' : 'usr'
  activeTab.value = pane
  const params = {
    name: '',
    parameters: '',
    tag: ''
  }
  const usrData = await getAllUsrPropertyList(params)
  // const revitData = await getAllRevitPropertyList()
  usrCount.value = usrData.length
  // revitCount.value = revitData.length
})

watch(
  () => activeTab.value,
  (newVal) => {
    newVal && router.push(`/resourceSpace/property/${newVal}`)
  },
  { immediate: true }
)
const handleClick = () => {}
</script>
<style lang="scss" scoped>
.property-content {
  width: 100%;
  height: 100%;
  // overflow-y: auto;
  padding: 12px;

  .header {
    .title {
      font-size: 24px;
      font-weight: 700;
      line-height: 32px;
      text-align: left;
      color: var(--text-1, #1d2129);
    }
  }

  .content {
    height: calc(100% - 40px);
    // overflow-y: auto;
  }
}
</style>
