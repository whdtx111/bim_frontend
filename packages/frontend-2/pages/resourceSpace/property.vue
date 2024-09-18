<template>
  <div class="property-content">
    <div class="header tab">
      <ElTabs v-model="activeTab" class="demo-tabs" @tab-click="handleClick">
        <ElTabPane label="用户字典" name="usr">
          <template #label>
            <span :class="['title', activeTab === 'usr' ? 'on' : '']">用户字典</span>
            <ElTag :type="activeTab === 'usr' ? 'primary' : 'info'">
              {{ usrCount }}
            </ElTag>
          </template>
        </ElTabPane>
        <!-- <ElTabPane label="revit" name="revit">
          <template #label>
            <span :class="['title', activeTab === 'revit' ? 'on' : '']">
              Revit预置属性
            </span>
            <ElTag :type="activeTab === 'revit' ? 'primary' : 'info'">
              {{ revitCount }}
            </ElTag>
          </template>
        </ElTabPane> -->
      </ElTabs>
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
