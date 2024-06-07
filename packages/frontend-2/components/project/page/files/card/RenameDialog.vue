<template>
  <LayoutDialog v-model:open="isOpen" max-width="lg">
    <form class="flex flex-col text-foreground" @submit="onSubmit">
      <div class="h4 font-bold mb-4">重命名</div>
      <div class="flex flex-col space-y-3 mb-6">
        <FormTextInput
          v-model="fileName"
          name="name"
          label="文档名称"
          placeholder="文档名称"
          size="lg"
          show-required
          auto-focus
          :disabled="loading"
        />
      </div>
      <div class="flex justify-end">
        <FormButton submit :disabled="loading">保存</FormButton>
      </div>
    </form>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { CommonModelSelect } from '~~/.nuxt/components'
import { FetchService } from '~~/lib/server/fetch/service'
import { ToastNotificationType, useGlobalToast } from '~~/lib/common/composables/toast';

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'updated', newModel: any): void
}>()

const props = defineProps<{
  open: boolean
  name: string
  suffix: string
  fileId: string
}>()

const { $eventBus } = useNuxtApp();
const { handleSubmit } = useForm<{ name: string }>()
const { triggerNotification } = useGlobalToast()

const fetchService = new FetchService()

const loading = ref(false)

const fileName = ref('');

const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

const entityName = computed(() => fileName.value + props.suffix);
const id = computed(() => props.fileId);

const onSubmit = handleSubmit(async (vals) => {
  loading.value = true
  fetchService.urlPost('/sp/modelMain/rename.do', { id: id.value, name: entityName.value }).then((res: any) => {
    if(res.code === 200){
        isOpen.value = false;
        triggerNotification({
          type: ToastNotificationType.Success,
          title: '文件名修改成功'
        });
        ($eventBus as any).emit('dacp-update');
    }else{
        triggerNotification({
          type: ToastNotificationType.Danger,
          title: '文件名修改失败'
        });
    }
  })
})

watch(
  () => [props.open, props.name],
  (newVal) => {
    console.log('newVal:', newVal);
  }
)

onMounted(() => {
    fileName.value = props.name;
})
</script>
