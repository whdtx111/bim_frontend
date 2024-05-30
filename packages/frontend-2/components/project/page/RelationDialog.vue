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
        v-model="value"
        filterable
      >
        <el-option 
            v-for="item in (getModels.items)"
            :key="item.id"
            :label="item.displayName"
            :value="item.id"
        />
      </el-select>
      <div class="flex justify-end mt-10">
        <el-button size="default" @click="isOpen = false;">取消</el-button>
        <el-button type="primary" size="default">确定</el-button>
      </div>
    </div>
  </LayoutDialog>
</template>
<script setup lang="ts">
const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'deleted'): void
}>()

const props = defineProps<{
  open: boolean
  id: string
  models: any
}>()

const loading = ref(false)
const value = ref('');

const id = computed(() => props.id);
const getModels = computed(() => props.models);

console.log('relation models:', getModels);

const isOpen = computed({
  get: () => props.open,
  set: (newVal) => emit('update:open', newVal)
})

</script>
