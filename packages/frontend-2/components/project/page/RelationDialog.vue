<template>
  <LayoutDialog v-model:open="isOpen" max-width="sm">
    <div class="flex flex-col text-foreground">
      <div class="h5 font-bold mb-6">关联模型文件</div>
      <p class="mb-3">
        选择模型进行关联挂接
      </p>
      <el-select 
        size="default"
        placeholder="选择关联模型"
        v-model="modelId"
        filterable
      >
        <el-option 
            v-for="item in (models.items)"
            :key="item.id"
            :label="item.displayName"
            :value="item.id"
        />
      </el-select>
      <div class="flex justify-end mt-10">
        <el-button size="default" @click="isOpen = false;">取消</el-button>
        <el-button type="primary" size="default" @click="handleLink">确定</el-button>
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
}>()

const { $eventBus } = useNuxtApp();
const fetchService = new FetchService()

const models = inject('models');
console.log('relation models:', models);

const loading = ref(false)
const modelId = ref('');

const id = computed(() => props.id);

const handleLink = () => {
    if(modelId.value.trim() === ''){
        ElMessage({
            type: 'error',
            message: '请选择要关联的模型'
        });
        return;
    }
    fetchService
        .urlPost('/sp/modelMain/linkObjects.do', { id: id.value, objectId: modelId.value })
        .then((res: any) => {
            if(res.code === 200){
                ElMessage({
                    type: 'success',
                    message: '文件关联成功'
                });
                isOpen.value = false;
                ($eventBus as any).emit('dacp-update');
            }else{
                ElMessage({
                    type: 'error',
                    message: res.msg || '服务器异常，请联系网站管理员'
                })
            }
        })
}


const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

</script>
