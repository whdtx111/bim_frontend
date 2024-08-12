<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      destroy-on-close
      class="page-dialog-project dialog"
      @open="handleGetList"
      @close="closeDialog"
    >
      <template #header>
        <div class="flex flex-row justify-between items-center">
          <p class="el-dialog__title">工程分解结构关联</p>
          <ElIcon class="cursor-pointer" @click="closeDialog"><Close /></ElIcon>
        </div>
      </template>
      <TemplateModelEntityTree ref = "templateModelEntityTreeRef"/>
    </ElDialog>
  </ClientOnly>
</template>

<script setup lang="ts">
import '~/assets/css/dialog/project.scss'
const props = withDefaults(
  defineProps<{
    projectVisible: boolean
  }>(),
  { projectVisible: false }
)

const emit = defineEmits<{
  (e: 'update:projectVisible', val: boolean): void
}>()

const templateModelEntityTreeRef = ref()
const loading = ref<boolean>(false)

const getVisible = computed(() => props.projectVisible)

const handleGetList = () => {
  templateModelEntityTreeRef.value.getList()
}

// 关闭回调
const closeDialog = () => {
  emit('update:projectVisible', false)
  loading.value = false
}

defineExpose({
  closeDialog
})

</script>
