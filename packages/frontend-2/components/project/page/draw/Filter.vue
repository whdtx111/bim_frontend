<template>
  <ElCascader
    v-model="filter.search"
    :options="filter.options"
    :props="filter.props"
    filterable
    clearable
    size="default"
    @change="handleFilterChange"
  ></ElCascader>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'

interface SummaryData {
  fdKeys: string[]
  gaCount: number
  statistics: {
    fdGroupCount: number
    fdTotalCount: number
    othersCount: number
  }
}

const props = defineProps<{
  value?: string
}>()

const emit = defineEmits<{
  (e: 'change', value: string): void
  (e: 'update:value', value: string): void
}>()

const fetchService = new FetchService()

const route = useRoute()

const filter: any = ref({
  search: props.value || 'ALL',
  options: [] as any[],
  props: {
    showPrefix: true,
    checkStrictly: true,
    emitPath: false,
    checkOnClickNode: true
  }
})

const projectId = computed(() => route.params.id as string)

const handleGetDwgFilterList = async () => {
  const { success, data } = await fetchService.get<SummaryData>(
    `/bff/psql/drawings/summary/${projectId.value}`
  )
  if (success && data) {
    const options: any[] = [
      {
        value: 'ALL',
        label: '全部'
      }
    ]

    // 添加FD选项和子分类
    if (data.fdKeys && data.fdKeys.length > 0) {
      const fdChildren = data.fdKeys.sort().map((key: string) => ({
        label: key,
        value: key
      }))

      options.push({
        value: 'FD',
        label: 'FD图',
        children: fdChildren
      })
    }

    // 添加GA选项（如果有GA图纸）
    if (data.gaCount > 0) {
      options.push({
        value: 'GA',
        label: 'GA图'
      })
    }

    // 添加Others选项（如果有其他图纸）
    if (data.statistics.othersCount > 0) {
      options.push({
        value: 'OTHERS',
        label: 'Others'
      })
    }

    filter.value = {
      ...unref(filter),
      options
    }
  }
}

const handleFilterChange = (value: any) => {
  const keys = Array.isArray(value) ? value[value.length - 1] : value
  emit('change', keys)
  // 保存完整的选择路径用于状态恢复
  emit('update:value', value)
}

// 监听 props.value 的变化
watch(
  () => props.value,
  (newValue) => {
    if (newValue !== undefined) {
      filter.value.search = newValue
    }
  },
  { immediate: true }
)

onMounted(() => {
  handleGetDwgFilterList()
})
</script>

<style scoped lang="scss"></style>
