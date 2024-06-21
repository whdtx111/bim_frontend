<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      v-loading="dialog.loading"
      title = "关联图纸"
      append-to-body
      align-center
      class="page-dialog-menu"
    >
      <div class = "steps">
        <template v-for = "(item,index) in steps" :key = "index">
          <div class = "steps-item">
              <div class = "circle rounded-full">{{index + 1}}</div>
              <div class = "ml-3">
                <div>
                    <span>{{item.title}}</span>
                    <span><ElTag type = "success">完成</ElTag></span>
                </div>
                <div class = "text-xs text-gray-400 mt-2 mb-3">{{item.subTitle}}</div>
              </div>
          </div>
        </template>

      </div>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
const dialog = ref({
  visible : true,
  loading : true
})
const steps = ref([
  {
    title : '选择剖切面',
    subTitle : '请从六个面中选择一个需要剖切的面',
  },
  {
    title : '剖切工具完成面剖切',
    subTitle : '使用面剖切工具完成需要定位的剖切面',
  },
  {
    title : '选择模型基准点',
    subTitle : '请在模型上选择两个对其基准点',
  }
])
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

defineExpose({
  handleOpen
})
</script>
<style scoped lang="scss">
  .steps {
    &-item{
      display: flex;
      .circle{
        background: #d9ecff;
        width: 24px;
        height: 24px;
        text-align: center;
        line-height: 24px;
      }
    }
  }
</style>
