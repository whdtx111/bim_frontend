<template>
  <ElCascader
    v-model="filter.search"
    :options="filter.options"
    :props="filter.props"
    filterable
    clearable
    size="default"
  ></ElCascader>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const route = useRoute()

const filter = ref({
  search: 'ALL',
  options: [],
  props: {
    multiple: false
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

    debugger
    filter.value = {
      ...unref(filter),
      options: [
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
          params: data.GA
        },
        {
          value: 'OTHERS',
          label: 'Others',
          children: data.others
        }
      ]
    }
  }
}

onMounted(() => {
  handleGetDwgFilterList()
})
</script>

<style scoped lang="scss"></style>
