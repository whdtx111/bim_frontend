<template>
  <ElRow :gutter="0">
    <ElCol :span="6">
      <ElRadioGroup v-model="mapType">
        <ElRadioButton label="全部图形">全部图形{{ countMap.all }}</ElRadioButton>
        <ElRadioButton label="系统图形">系统图形{{ countMap.sys }}</ElRadioButton>
        <ElRadioButton label="我的图形">我的图形{{ countMap.self }}</ElRadioButton>
      </ElRadioGroup>
    </ElCol>
    <ElCol :span="3">
      <ElInput
        v-model="searchKey"
        class="w-50 m-2"
        placeholder="请输入图形名称"
        :suffix-icon="Search"
        clearable
      ></ElInput>
    </ElCol>
    <ElCol :span="4">
      <ElRadioGroup v-model="sortType">
        <ElRadioButton label="更新时间"></ElRadioButton>
        <ElRadioButton label="文件名称"></ElRadioButton>
      </ElRadioGroup>
    </ElCol>
    <ElCol :span="4">
      <ElRadioGroup v-model="sortOrder">
        <ElRadioButton label="正序"></ElRadioButton>
        <ElRadioButton label="倒序"></ElRadioButton>
      </ElRadioGroup>
    </ElCol>
    <ElCol :span="3">
      <ElButton type="success" round size="large" @click="router.push('/upload')">
        上传新图形
      </ElButton>
    </ElCol>
    <ElCol :span="3">
      <ElButton
        color="#009DC4"
        round
        size="large"
        style="color: white"
        @click="router.push('/cooperative')"
      >
        创建协同图形
      </ElButton>
    </ElCol>
    <ElCol :span="1">
      <ElTooltip content="刷新图形列表" placement="bottom">
        <ElButton :icon="Refresh" circle @click="app.getMapInfos"></ElButton>
      </ElTooltip>
    </ElCol>
  </ElRow>
  <div class="mainWarpper">
    <MapCard :options="mapCardOpts" @map-count-change="mapCountChange"></MapCard>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'
import { useAppStore } from '#vjmap/store/app'
import { Search, Refresh } from '@element-plus/icons-vue'
import MapCard from '#vjmap/views/MapCardGroup/MapCard.vue'
const searchKey = ref('')
const mapType = ref('全部图形')
const sortType = ref('更新时间')
const sortOrder = ref('正序')
const app = useAppStore()
const router = useRouter()
const mapCardOpts = reactive({
  mapType,
  sortType,
  sortOrder,
  searchKey
})
const countMap = reactive({
  all: '全部图形',
  sys: '系统图形',
  self: '我的图形'
})
onMounted(async () => {
  app.setCurMapIdVer('')
  await app.getMapInfos()
})

const mapCountChange = (prop: string, value: number) => {
  countMap.all = ''
  countMap.sys = ''
  countMap.self = ''
  if (prop == '全部图形') {
    countMap.all = `(${value})`
  } else if (prop == '系统图形') {
    countMap.sys = `(${value})`
  } else if (prop == '我的图形') {
    countMap.self = `(${value})`
  }
}
</script>

<style scoped>
.mainWarpper {
  display: flex;
}

.el-col {
  display: flex;
  justify-content: start;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid var(--el-border-color-base);
}
</style>
