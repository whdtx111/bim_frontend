<template>
  <LayoutDialog v-model:open="isOpen" max-width="lg">
    <form class="flex flex-col text-foreground">
      <div class="h4 font-bold mb-4">重命名</div>
      <div class="flex flex-col space-y-3 mb-6">
        <FormTextInput
          v-model="fileName"
          name="name"
          label="图纸名称"
          placeholder="图纸名称"
          size="lg"
          show-required
          auto-focus
          :disabled="loading"
        />
      </div>
      <div class="flex justify-end">
        <FormButton :disabled="loading" @click="onSubmit">保存</FormButton>
      </div>
    </form>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast'
import { FetchService } from '~~/lib/server/fetch/service'
import { editDwg } from '~~/lib/auth/services/model'

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'updated', newModel: any): void
}>()

const props = defineProps<{
  open: boolean
  name: string
  suffix: string
  drawId: string
  mapId: string
}>()

console.log('rename props:', props)

const { $eventBus } = useNuxtApp()
const { triggerNotification } = useGlobalToast()
const { handleSubmit } = useForm<{ name: string }>()
const fetchService = new FetchService()

const loading = ref(false)

const fileName = ref('')
const route = useRoute()
const projectId = route.params.id
const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

const entityName = computed(() => fileName.value + props.suffix)
const id = computed(() => props.drawId)

const onSubmit = handleSubmit(async (vals) => {
  loading.value = true
  isOpen.value = false
  if (props.mapId) {
    const res = await editDwg({ mapId: props.mapId, name: entityName.value, projectId })
    loading.value = false
    if (res.code === 200) {
      triggerNotification({
        type: ToastNotificationType.Success,
        title: '文件名修改成功'
      })
      ;($eventBus as any).emit('dacp-update')
    } else {
      triggerNotification({
        type: ToastNotificationType.Danger,
        title: '文件名修改失败'
      })
    }
  } else {
    fetchService
      .urlPost('/sp/modelMain/rename.do', { id: id.value, name: entityName.value })
      .then((res: any) => {
        loading.value = false
        if (res.code === 200) {
          triggerNotification({
            type: ToastNotificationType.Success,
            title: '文件名修改成功'
          })
          ;($eventBus as any).emit('dacp-update')
        } else {
          triggerNotification({
            type: ToastNotificationType.Danger,
            title: '文件名修改失败'
          })
        }
      })
  }
})

watch(
  () => [props.open, props.name],
  (newVal) => {
    console.log('newVal:', newVal)
  }
)

onMounted(() => {
  fileName.value = props.name
})
</script>
