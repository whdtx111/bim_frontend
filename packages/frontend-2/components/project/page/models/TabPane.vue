<template>
  <div class="page-tabpane">
    <div class="page-tabpane-title pl-4">
      <div style="width: 150px">文件名</div>
      <div>类型</div>
    </div>
    <div class="page-tabpane-list mt-2 select-none">
      <div class="page-tabpane-item py-4 px-4 mb-2">
        <div style="width: 150px">钢筋水泥表</div>
        <div style="width: 100px">Excel</div>
        <div
          class="text-primary cursor-pointer"
          style="width: 150px"
          @click="handleRoute"
        >
          <i class="iconfont icon-chakan -algin-2 pr-1"></i>
          <span>数据模板编辑器</span>
        </div>
        <ElButton type="primary">
          <i class="iconfont icon-xiazai"></i>
        </ElButton>
      </div>
      <div class="page-tabpane-item py-4 px-4 mb-2">
        <div style="width: 150px">混凝土表</div>
        <div style="width: 100px">Excel</div>
        <div class="text-primary cursor-pointer" style="width: 150px">
          <i class="iconfont icon-chakan -algin-2 pr-1"></i>
          <span>数据模板编辑器</span>
        </div>
        <ElButton type="primary">
          <i class="iconfont icon-xiazai"></i>
        </ElButton>
      </div>
      <div class="page-tabpane-item py-4 px-4 mb-2">
        <div style="width: 150px">桩基表</div>
        <div style="width: 100px">Excel</div>
        <div class="text-primary cursor-pointer" style="width: 150px">
          <i class="iconfont icon-chakan -algin-2 pr-1"></i>
          <span>数据模板编辑器</span>
        </div>
        <ElButton type="primary">
          <i class="iconfont icon-xiazai"></i>
        </ElButton>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const props = defineProps<{
  model: any
  project: any
}>()

const templateRoute = (projectId: string, resourceIdString: string) =>
  `/dataTemplate/${projectId}/models/${encodeURIComponent(resourceIdString)}`

const router = useRouter()

const project = computed(() => props.project)
const model = computed(() => props.model)

const handleRoute = () => {
  const path = templateRoute(project.value.id, model.value.id)
  console.log('path:', path)
  router.push(path)
}
</script>
<style scoped>
.page-tabpane {
  width: calc(100% - 20px);
  padding: 10px 10px 0px;
  margin: 0px auto;
  background-color: #eaeef3;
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
