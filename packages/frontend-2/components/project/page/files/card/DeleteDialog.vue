<template>
  <LayoutDialog v-model:open="isOpen" max-width="md">
    <div class="flex flex-col text-foreground">
      <div class="h4 font-bold mb-4">删除文档</div>
      <p class="mb-6">
        您确定要删除文档
        <span class="inline font-bold">{{ name }}</span>
        吗? 这个操作无法撤销，且这个文档中所有版本将被全部删除!
      </p>
      <div class="flex justify-end">
        <FormButton submit :disabled="loading" color="danger" @click="onDelete">
          删除
        </FormButton>
      </div>
    </div>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { FetchService } from '~~/lib/server/fetch/service'
const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'deleted'): void
}>()

const props = defineProps<{
  open: boolean
  name: string
  fileId: string
}>()
const route = useRoute()

const projectId = route.params.id

const fetchService = new FetchService()
const { triggerNotification } = useGlobalToast()
const { $eventBus } = useNuxtApp()

const loading = ref(false)
const id = computed(() => props.fileId)

const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

const onDelete = async () => {
  loading.value = true
  fetchService
    .urlPost('/sp/modelMain/deleteStreamFiles.do', { id: id.value })
    .then((res: any) => {
      console.log('res:', res)
      isOpen.value = false
      if (res.code === 200) {
        triggerNotification({
          type: ToastNotificationType.Success,
          title: '文件删除成功'
        })
        ;($eventBus as any).emit('dacp-update')
        ;($eventBus as any).emit('dacp-delete', {
          doc_name: props.name,
          project_name: projectId
        })
      } else {
        triggerNotification({
          type: ToastNotificationType.Danger,
          title: '文件删除失败'
        })
      }
    })
}
</script>
