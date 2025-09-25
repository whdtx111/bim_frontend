<template>
  <ElCascader
    v-model="filter.search"
    :options="filter.options"
    :props="filter.props"
    filterable
    clearable
    size="default"
    @change="handleChange"
  ></ElCascader>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const route = useRoute()

const emits = defineEmits(['reload-file-list'])

const filter: any = ref({
  search: 'ALL',
  options: [],
  props: {
    showPrefix: true,
    checkStrictly: true,
    emitPath: false,
    checkOnClickNode: true
  }
})

const projectId = computed(() => route.params.id as string)

const handleGetDwgFilterList = async () => {
  const { success, data } = await fetchService.get(
    `/bff/psql/drawings/classified/${projectId.value}`
  )
  if (success) {
    const fdChildren = Object.keys(data.FD).map((key: string) => {
      return {
        label: key,
        value: key,
        params: data.FD[key]
      }
    })

    const options = [
      {
        value: 'ALL',
        label: '全部'
      },
      {
        value: 'FD',
        label: 'FD图',
        children: fdChildren
      },
      {
        value: 'GA',
        label: 'GA图',
        params: data?.GA ?? []
      },
      {
        value: 'OTHERS',
        label: 'Others',
        params: data?.others ?? []
      }
    ]

    filter.value = {
      ...unref(filter),
      options
    }
  }
}

const handleChange = (keys: string) => {
  emits('reload-file-list', keys)
}

onMounted(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  handleChange(filter.value.search)
  handleGetDwgFilterList()
})
</script>

<style scoped lang="scss"></style>
