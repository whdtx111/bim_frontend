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

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'deleted'): void
}>()

const props = defineProps<{
  open: boolean
  id: string
  isDwg: boolean
  objectId?: string[]
  models: any
}>()

const { $eventBus } = useNuxtApp()
const route = useRoute()
const fetchService = new FetchService()

const models = inject('models') || props.models
console.log('relation models:', models)

const loading = ref(false)
const modelId = ref('')
const objectId = ref<string[]>([])

const id = computed(() => props.id as string)
const url = computed(() =>
  props.isDwg ? '/sp/dwg/linkObjects.do' : '/sp/modelMain/linkObjects.do'
)

const handleLink = async () => {
  console.log('RelationDialog handleLink 开始执行', {
    isDwg: props.isDwg,
    url: url.value
  })

  if (modelId.value.trim() === '') {
    ElMessage({
      type: 'error',
      message: '请选择要关联的模型'
    })
    return
  }

  const params = [...new Set([modelId.value, ...objectId.value])]

  try {
    const res: any = await fetchService.bodyPost(url.value, {
      id: id.value,
      objectId: params
    })
    if (res.code === 200) {
      // 如果是 DWG 关联，清除 Redis 缓存并刷新列表
      if (props.isDwg) {
        const streamId = route.params.id
        if (streamId) {
          await fetchService.delete(`/bff/psql/drawings/cache/${streamId}`)
          // 触发图纸列表刷新，保持当前过滤器设置
          ;($eventBus as any).emit('dacp-drawing-refresh')
        }
      }
      ElMessage({
        type: 'success',
        message: '文件关联成功'
      })
      isOpen.value = false
    } else {
      ElMessage({
        type: 'error',
        message: res.msg || '服务器异常，请联系网站管理员'
      })
    }
  } catch (error) {
    ElMessage({
      type: 'error',
      message: '服务器异常，请联系网站管理员'
    })
  }
}

const init = () => {
  if (props.isDwg && props.objectId) {
    // 直接使用传入的 objectId，避免重复请求
    objectId.value = props.objectId
  } else if (props.isDwg) {
    // 如果没有传入 objectId，保留原有逻辑（但移除 oneDwg 调用）
    console.warn('DWG 文件缺少 objectId 参数')
    objectId.value = []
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
