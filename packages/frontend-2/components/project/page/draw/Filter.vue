<template>
  <ElCascader
    ref="cascadeRef"
    v-model="filter.search"
    :options="filter.options"
    :props="filter.props"
    filterable
    clearable
    size="default"
    :class="{ 'no-border-cascade': noBorder }"
    v-bind="$attrs"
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

const props = withDefaults(
  defineProps<{
    value?: string
    adjustWidth: boolean
    noBorder: boolean
  }>(),
  { adjustWidth: false, noBorder: false }
)

const emit = defineEmits<{
  (e: 'change', value: string): void
  (e: 'update:value', value: string): void
}>()

const fetchService = new FetchService()

const route = useRoute()

const cascadeRef = ref()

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

  if (props.adjustWidth) {
    nextTick(() => adjustWidth())
  }
}

const adjustWidth = () => {
  if (!props.adjustWidth || !cascadeRef.value) return
  const inputEl = cascadeRef.value.$el.nextElementSibling.querySelector(
    '.el-input__inner'
  ) as HTMLInputElement
  if (!inputEl) return

  // 用 canvas 测量文字宽度，避免固定字体问题
  const ctx = document.createElement('canvas').getContext('2d')!
  const style = window.getComputedStyle(inputEl)
  ctx.font = `${style.fontSize} ${style.fontFamily}`
  const text = inputEl.value || inputEl.placeholder || ''
  const textWidth = ctx.measureText(text).width

  inputEl.style.width = Math.max(textWidth, 40) + 'px' // 40 为 padding + 清除按钮等空间
}

// 监听 props.value 的变化
watch(
  () => props.value,
  (newValue) => {
    if (newValue !== undefined) {
      filter.value.search = newValue
      if (props.isAdjustWidth) {
        nextTick(() => adjustWidth())
      }
    }
  },
  { immediate: true }
)

onBeforeMount(() => {
  if (props.adjustWidth) {
    nextTick(() => adjustWidth())
  }
})

onMounted(() => {
  handleGetDwgFilterList()
})
</script>

<style scoped lang="scss">
:deep .no-border-cascade {
  .el-input {
    .el-input__wrapper,
    .el-input__wrapper.is-hovering {
      box-shadow: none !important;
      /*padding: 0;*/
      background-color: transparent !important;
    }
    .el-input__inner {
      text-align: left;
      font-size: 14px;
    }
  }
}
</style>
