<template>
  <LayoutDialog v-model:open="isOpen" max-width="sm">
    <div class="flex flex-col text-foreground">
      <div class="h5 font-bold mb-6">关联模型文件</div>
      <p class="mb-3">选择模型进行关联挂接</p>
      <ElSelect v-model="modelId" size="default" placeholder="选择关联模型" filterable>
        <ElOption
          v-for="item in models.items"
          :key="item.id"
          :label="item.displayName"
          :value="item.id"
        />
      </ElSelect>
      <div class="flex justify-end mt-10">
        <ElButton size="default" @click="isOpen = false">取消</ElButton>
        <ElButton type="primary" size="default" @click="handleLink">确定</ElButton>
      </div>
    </div>
  </LayoutDialog>
</template>
<script setup lang="ts">
import { FetchService } from '~~/lib/server/fetch/service'
import { oneDwg } from '~~/lib/auth/services/model'

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'deleted'): void
}>()

const props = defineProps<{
  open: boolean
  id: string
  isDwg: boolean
}>()

const { $eventBus } = useNuxtApp()
const fetchService = new FetchService()

const models = inject('models')
console.log('relation models:', models)

const loading = ref(false)
const modelId = ref('')
const objectId = ref([])

const id = computed(() => props.id as string)
const url = computed(() =>
  props.isDwg ? '/sp/dwg/linkObjects.do' : '/sp/modelMain/linkObjects.do'
)

const handleLink = () => {
  if (modelId.value.trim() === '') {
    ElMessage({
      type: 'error',
      message: '请选择要关联的模型'
    })
    return
  }
  const params = [...new Set([modelId.value, ...objectId.value])]

  fetchService
    .bodyPost(url.value, { id: id.value, objectId: params })
    .then((res: any) => {
      if (res.code === 200) {
        ElMessage({
          type: 'success',
          message: '文件关联成功'
        })
        isOpen.value = false
        ;($eventBus as any).emit('dacp-update')
      } else {
        ElMessage({
          type: 'error',
          message: res.msg || '服务器异常，请联系网站管理员'
        })
      }
    })
}

const init = async () => {
  if (props.isDwg) {
    const res = await oneDwg({ id: id.value })
    if (res.code === 200) {
      objectId.value = res.data.objectId
    }
  } else {
    fetchService
      .get('/sp/modelMain/getFileById.do', { id: id.value })
      .then((res: any) => {
        if (res.code === 200) {
          objectId.value = res.data.objectId
        }
      })
  }
}

const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

onMounted(() => {
  init()
})
</script>
