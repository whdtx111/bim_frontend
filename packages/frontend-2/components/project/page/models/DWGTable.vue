<template>
  <div class="page-tabpane">
    <ElTable :data="tableData" style="width: 100%; max-height: 360px">
      <ElTableColumn prop="name" label="名称" />
      <ElTableColumn prop="mapId" label="id" width="150" />
      <ElTableColumn prop="updatedAt" label="更新时间" width="150" />
      <ElTableColumn label="操作">
        <template #default="scope">
          <span class="text-primary cursor-pointer" @click="handleNew()">新建</span>
          <span class="cursor-pointer pl-2" @click="handleDownload(scope)">删除</span>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>
<script setup lang="ts">
const props = defineProps<{
  model: any
  project: any
}>()

const templateRoute = (projectId: string, resourceIdString: string) =>
  `/dataTemplate/${projectId}/models/${encodeURIComponent(resourceIdString)}`

interface DWGFile {
  mapId: string
  name: string
  detail: string
  updatedAt: string
}

const router = useRouter()

const tableData: DWGFile[] = [
  {
    id: 1,
    name: '324432',
    mapId: '432423',
    updatedAt: '2024/02/23 15:25'
  },
  {
    id: 1,
    name: '5455555',
    mapId: '43242fdsa3',
    updatedAt: '2024/02/23 15:25'
  }
]

const handleNew = () => {}

const handleDownload = (url: string) => {
  console.log('url:', url)
}
</script>
<style scoped>
.page-tabpane {
  width: calc(100%);
  padding: 10px 0;
  margin: 0px auto;
  &-title {
    div {
      display: inline-block;
    }
  }
  &-list {
    height: 310px;
    overflow-y: scroll;
  }
  &-item {
    background-color: #fff;
    font-size: 12px;
    div {
      display: inline-block;
    }
    .-algin-2 {
      vertical-align: -2px;
    }
  }
}
</style>
