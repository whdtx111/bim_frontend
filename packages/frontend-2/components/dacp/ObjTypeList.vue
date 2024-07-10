<template>
  <div>
    <div class="w-full px-2">
      <ElSelect
        v-model="value"
        :popper-append-to-body="false"
        filterable
        placeholder="请选择"
        :fit-input-width="true"
        class="w-full"
        @change="changeList"
      >
        <ElOption
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          class="truncate"
        ></ElOption>
      </ElSelect>
    </div>
    <ul v-loading="loading" class="mt-2">
      <li
        v-for="i in objList"
        :class="`pl-4 py-0.5 hover:bg-primary-muted hover:shadow-md cursor-pointer flex space-x-2 items-center truncate ${
          isSelected === i.id ? 'border-primary bg-primary-muted' : 'border-transparent'
        }`"
        @click="setSelection(i)"
      >
        <span class="truncate">{{ i.parameterName }}</span>
        <span class="text-xs text-foreground-2">（{{ i.quantity }}）</span>
      </li>
    </ul>

    <ElDivider style="border-top-width: 5px"></ElDivider>
  </div>
</template>
<script setup lang="ts">
import {
  getObjectParametersName,
  selectObjectParametersAllByStr
} from '~~/lib/auth/services/model'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useSelectionUtilities } from '~~/lib/viewer/composables/ui'

const {
  resources: {
    response: { resourceItems }
  }
} = useInjectedViewerState()
const { setSelectionFromObjectIds, clearSelection } = useSelectionUtilities()

const options = ref()
const objList = ref()
const loading = ref(false)
const isSelected = ref()

watch(resourceItems, () => {
  // getList()
})

const setSelection = (item: any) => {
  if (isSelected.value === item.id) return clearSelection()
  isSelected.value = item.id
  const objectIds = item.id.split(',')
  setSelectionFromObjectIds(objectIds)
}
const getList = async () => {
  let arr = [] as any
  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const res = await getObjectParametersName({ resourceId: resouceID })
    arr = [...arr, ...res]
  }
  const list: any = []
  arr.forEach((item: any, index: number) => {
    list.push({
      value: item,
      label: item
    })
  })
  options.value = list
}

const changeList = async (val: any) => {
  loading.value = true
  let arr = [] as any
  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const res = await selectObjectParametersAllByStr({
      resourceId: resouceID,
      str: val
    })
    arr = [...arr, ...res]
  }
  loading.value = false

  objList.value = arr
}
</script>

<style scoped>
@import '~~/assets/css/public.css';
</style>
