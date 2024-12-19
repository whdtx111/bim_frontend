<template>
  <div
    :class="`${
      isModifiedQuery.modified && root
        ? 'outline outline-2 rounded py-1 px-1 outline-amber-500'
        : ''
    }`"
  >
    <div
      class="mb-1 flex items-center justify-between bg-slate-100 p-1 cursor-pointer hover:bg-primary-muted"
      @click="unfold = !unfold"
    >
      <div class="truncate text-xs flex items-center">
        <img
          src="~/assets/images/statsImgs.svg"
          alt="属性"
          class="w-6 dark:invert ml-1 mr-2"
        />
        <span
          v-if="(props.root || props.modifiedSibling) && isModifiedQuery.modified"
          :class="headerClasses"
        >
          {{ isModifiedQuery.isNew ? '(新)' : '(旧)' }}
        </span>
        <div class="text-slate-400 truncate">
          <div
            v-if="getObj.family"
            :title="(getObj.family as string)"
            :class="`${headerClasses} truncate w-100px`"
          >
            名称：{{ getObj.family }}
          </div>
          <div
            v-if="getObj.type"
            :title="(getObj.type as string)"
            :class="`${headerClasses} truncate w-100px`"
          >
            类型：{{ getObj.type }}
          </div>
        </div>
      </div>
      <ChevronDownIcon
        :class="`h-3 w-3 transition ${!unfold ? '-rotate-90' : 'rotate-0'}`"
      />
    </div>
    <!-- <div v-else class="mb-1 flex items-center bg-slate-100 p-1">
      <button
        class="hover:bg-primary-muted hover:text-primary flex h-full min-w-0 items-center space-x-1 rounded"
        @click="unfold = !unfold"
      >
        <ChevronDownIcon
          :class="`h-3 w-3 transition cursor-pointer ${headerClasses} ${
            !unfold ? '-rotate-90' : 'rotate-0'
          }`"
        />
        <div :class="`truncate text-xs font-bold ${headerClasses}`">
          {{ title || headerAndSubheader.header }}
          <span
            v-if="(props.root || props.modifiedSibling) && isModifiedQuery.modified"
          >
            {{ isModifiedQuery.isNew ? '(新)' : '(旧)' }}
          </span>
        </div>
      </button>
    </div> -->
    <div v-if="unfold" class="ml-1 space-y-1 divide-y divide-solid">
      <table class="border-collapse border border-slate-400 w-full">
        <tr
          v-for="(kvp, index) in [
            ...categorisedValuePairs.primitives,
            ...categorisedValuePairs.nulls
          ]"
          :key="index"
          class="grid grid-cols-3"
          style="margin-top: 0; margin-bottom: 0"
        >
          <td
            class="col-span-1 truncate text-xs font-bold border border-slate-300 p-1"
            :title="(kvp.key as string)"
          >
            {{ kvp.key }}
          </td>
          <td
            class="col-span-2 truncate text-xs border border-slate-300 p-1"
            :title="(kvp.value as string)"
          >
            {{ kvp.value === null ? 'null' : kvp.value }}
          </td>
        </tr>
      </table>
      <div v-for="(kvp, index) in categorisedValuePairs.objects" :key="index">
        <ViewerSelectionObject
          :object="(kvp.value as Record<string,unknown>) || {}"
          :title="(kvp.key as string)"
          :unfold="true"
        />
      </div>
      <div
        v-for="(kvp, index) in categorisedValuePairs.nonPrimitiveArrays"
        :key="index"
        class="text-xs"
      >
        <div class="text-foreground-2 grid grid-cols-3">
          <div
            class="col-span-1 truncate text-xs font-bold"
            :title="(kvp.key as string)"
          >
            {{ kvp.key }}
          </div>
          <div class="col-span-2 flex w-full min-w-0 truncate text-xs">
            <div class="flex-grow truncate">{{ kvp.innerType }} array</div>
            <div class="text-foreground-2">({{ kvp.arrayLength }})</div>
          </div>
        </div>
      </div>
      <div v-for="(kvp, index) in categorisedValuePairs.primitiveArrays" :key="index">
        <div class="grid grid-cols-3">
          <div
            class="col-span-1 truncate text-xs font-bold"
            :title="(kvp.key as string)"
          >
            {{ kvp.key }}
          </div>
          <div
            class="col-span-2 flex w-full min-w-0 truncate text-xs"
            :title="(kvp.value as string)"
          >
            <div class="flex-grow truncate">{{ kvp.arrayPreview }}</div>
            <div class="text-foreground-2">({{ kvp.arrayLength }})</div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="isModifiedQuery.modified && isModifiedQuery.pair && root" class="mt-2">
      <ViewerSelectionObjectNew
        :object="isModifiedQuery.pair"
        :modified-sibling="true"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { ChevronDownIcon } from '@heroicons/vue/24/solid'
import { SpeckleObject } from '~~/lib/common/helpers/sceneExplorer'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { getHeaderAndSubheaderForSpeckleObject } from '~~/lib/object-sidebar/helpers'
import { parameterById } from '~~/lib/auth/services/template'
const route = useRoute()
const {
  ui: {
    diff: { result, enabled: diffEnabled }
  }
} = useInjectedViewerState()

const props = withDefaults(
  defineProps<{
    object: SpeckleObject
    root?: boolean
    title?: string
    unfold?: boolean
    debug?: boolean
    modifiedSibling?: boolean
  }>(),
  { debug: false, unfold: false, root: false, modifiedSibling: false }
)
const parameters = ref()

onMounted(async () => {
  //这里手动给objects 请求 parameters属性
  //老子就是手动改props了怎么了 艹
  const parametersRes = await parameterById({
    id: props.object.id,
    streamId: route.params.id,
    branchId: route.params.modelId
  })
  if (parametersRes.code === 200) {
    parameters.value = parametersRes.data
  }
})

const headerAndSubheader = computed(() => {
  return getHeaderAndSubheaderForSpeckleObject(props.object)
})

const unfold = ref(props.unfold)

const isAdded = computed(() => {
  if (!diffEnabled.value) return false
  return (
    result.value?.added.findIndex(
      (o) => (o.model.raw as SpeckleObject).applicationId === props.object.applicationId
    ) !== -1
  )
})

const isRemoved = computed(() => {
  if (!diffEnabled.value) return false
  return (
    result.value?.removed.findIndex(
      (o) => (o.model.raw as SpeckleObject).applicationId === props.object.applicationId
    ) !== -1
  )
})

const isUnchanged = computed(() => {
  if (!diffEnabled.value) return false
  return (
    result.value?.unchanged.findIndex(
      (o) => (o.model.raw as SpeckleObject).applicationId === props.object.applicationId
    ) !== -1
  )
})

const headerClasses = computed(() => {
  if (props.modifiedSibling) return 'text-amber-500'
  if (!props.root) return ''
  if (!diffEnabled.value) return ''
  if (!Object.keys(props.object).includes('applicationId')) return ''

  if (isAdded.value) return 'text-green-500'

  if (isRemoved.value) return 'text-red-500'

  if (isUnchanged.value) return 'text-foreground'

  return 'text-amber-500'
})

const isModifiedQuery = computed(() => {
  // if (props.modifiedSibling) return { modified: false } // prevent recursion?
  if (!diffEnabled.value) return { modified: false }
  const modifiedObjectPairs = result.value?.modified.map((pair) => {
    return [pair[0].model.raw as SpeckleObject, pair[1].model.raw as SpeckleObject]
  })
  if (!modifiedObjectPairs) return { modified: false }
  const obj = props.object
  const pairedItems = modifiedObjectPairs.find(
    (item) => item[0].id === obj.id || item[1].id === obj.id
  )
  if (!pairedItems) return { modified: false }
  const pair = pairedItems[0].id === obj.id ? pairedItems[1] : pairedItems[0]
  if (!pair) return { modified: false }
  return {
    modified: true,
    pair,
    isNew: pairedItems[0].id !== obj.id
  }
})

const getObj = computed(() => {
  const { family, type, definition } = props.object
  return {
    family: definition ? definition.family || family : family,
    type: definition ? definition.type || type : type
  }
})

const ignoredProps = [
  '__closure',
  'displayMesh',
  'displayValue',
  'totalChildrenCount',
  '__importedUrl',
  '__parents',
  'bbox'
]

const keyValuePairs = computed(() => {
  const kvps = [] as Record<string, unknown>[]

  // handle revit paramters
  if (props.title === 'parameters') {
    const paramKeys = Object.keys(props.object)
    for (const prop of paramKeys) {
      const param = props.object[prop] as Record<string, unknown>
      if (!param) continue
      kvps.push({
        key: param.name as string,
        type: typeof param.value,
        innerType: null,
        arrayLength: null,
        arrayPreview: null,
        value: param.value
      })
    }
    return kvps
  } else {
    // insertKvp(kvps, props.object)
    if (parameters.value) {
      insertKvp(kvps, parameters.value)
    }
    return kvps
  }
})

const insertKvp = (kvps, object) => {
  const objectKeys = Object.keys(object)
  for (const key of objectKeys) {
    if (ignoredProps.includes(key)) continue
    const type = Array.isArray(object[key]) ? 'array' : typeof object[key]
    let innerType = null
    let arrayLength = null
    let arrayPreview = null
    if (type === 'array') {
      const arr = object[key] as unknown[]
      arrayLength = arr.length
      if (arr.length > 0) {
        innerType = Array.isArray(arr[0]) ? 'array' : typeof arr[0]
        arrayPreview = arr.slice(0, 3).join(', ')
        if (arr.length > 10) arrayPreview += ' ...' // in case truncate doesn't hit
      }
    }
    const keyValue = object[key] && object[key].name ? object[key].name : key
    kvps.push({
      key: keyValue,
      type,
      innerType,
      arrayLength,
      arrayPreview,
      value: object[key]
    })
  }
}

const categorisedValuePairs = computed(() => {
  return {
    primitives: keyValuePairs.value.filter(
      (item) =>
        item.type !== 'object' &&
        item.type !== 'array' &&
        item.value !== null &&
        !['speckleType', 'speckle_type'].includes(item.key as string)
    ),
    objects: keyValuePairs.value.filter(
      (item) => item.type === 'object' && item.value !== null
    ),
    nonPrimitiveArrays: keyValuePairs.value.filter(
      (item) =>
        item.type === 'array' &&
        item.value !== null &&
        (item.innerType === 'object' || item.innerType === 'array')
    ),
    primitiveArrays: keyValuePairs.value.filter(
      (item) =>
        item.type === 'array' &&
        item.value !== null &&
        !(item.innerType === 'object' || item.innerType === 'array')
    ),
    nulls: keyValuePairs.value.filter((item) => item.value === null)
  }
})
</script>
