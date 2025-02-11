<template>
  <div class="h-full">
    <section class="px-4">
      <ElRow class="pt-4">
        <ElInput
          v-model="form.wbsName"
          placeholder="请输入搜索内容"
          size="default"
          clearable
        ></ElInput>
      </ElRow>
      <ElRow class="flex items-center gap-2 py-2">
        <span class="flex">
          <ElImage :src="addColor" class="w-[18px] flex"></ElImage>
        </span>
        <span class="text-sm leading-tight">着色模式</span>
        <span class="px-2">
          <ElSwitch
            v-model="form.isAddColor"
            size="default"
            :loading="form.loading"
          ></ElSwitch>
        </span>
      </ElRow>
    </section>
    <section>
      <ElRow>
        <ElDivider class="!my-0" />
      </ElRow>
    </section>
    <section class="py-3 px-4">
      <ElSegmented v-model="segment.active" :options="segment.options" size="default" />
    </section>
    <template v-if="segment.active === '1'">
      <ViewerExplorerComponentsWbsTree
        ref="wbsTreeRef"
        v-model:data="form"
        @switch-loading="handleSwitchLoading"
      />
    </template>
    <template v-else>
      <div class="flex justify-end mb-1">
        <img
          src="~~/assets/images/unfold.png"
          class="h-3 w-3 mr-2 cursor-pointer"
          alt="unfold"
          @click="expandLevel++"
        />
        <img
          src="~~/assets/images/shrink.png"
          class="h-3 w-3 mr-2 cursor-pointer"
          alt="shrink"
          disabled="expandLevel <= -1 && manualExpandLevel <= -1"
          @click="collapse()"
        />
      </div>
      <div>
        <div v-if="rootNodes.length !== 0" class="relative flex flex-col space-y-2">
          <div
            v-for="(rootNode, idx) in rootNodes"
            :key="idx"
            class="bg-foundation rounded-lg"
          >
            <ViewerExplorerTreeItem
              :item-id="(rootNode.data?.id as string)"
              :tree-item="markRaw(rootNode)"
              :sub-header="'模型版本'"
              :debug="false"
              :expand-level="expandLevel"
              :manual-expand-level="manualExpandLevel"
              @expanded="(e: number) => (manualExpandLevel < e ? (manualExpandLevel = e) : '')"
            />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
<script setup lang="ts">
import { ViewerEvent } from '@speckle/viewer'
import { ExplorerNode } from '~~/lib/common/helpers/sceneExplorer'
import {
  useInjectedViewer,
  useInjectedViewerLoadedResources,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { markRaw } from 'vue'
import { useViewerEventListener } from '~~/lib/viewer/composables/viewer'
import addColor from '~~/assets/images/add-color.png'

defineEmits(['close'])

const { modelsAndVersionIds } = useInjectedViewerLoadedResources()
const {
  resources: {
    response: { resourceItems }
  }
} = useInjectedViewerState()
const {
  metadata: { worldTree }
} = useInjectedViewer()

const wbsTreeRef = ref()
const form = ref({
  isAddColor: false,
  wbsName: '',
  templateId: '',
  loading: false
})

const segment = ref({
  active: '1',
  options: [
    { label: 'WBS结构', value: '1' },
    { label: '分类成组', value: '2' }
  ]
})

const expandLevel = ref(-1)
const manualExpandLevel = ref(-1)

const collapse = () => {
  if (expandLevel.value > -1) expandLevel.value--
  if (manualExpandLevel.value > -1) manualExpandLevel.value--
}

// TODO: worldTree being set in postSetup.ts (viewer) does not seem to create a reactive effect
// in here (as i was expecting it to?). Therefore, refHack++ to trigger the computed prop rootNodes.
// Possibly Fabs will know more :)
const refhack = ref(1)
useViewerEventListener(ViewerEvent.Busy, (isBusy: boolean) => {
  if (isBusy) return
  refhack.value++
})

const rootNodes = computed(() => {
  refhack.value

  if (!worldTree.value) return []
  expandLevel.value = -1
  const nodes = []
  const rootNodes = worldTree.value._root.children as ExplorerNode[]
  for (const node of rootNodes) {
    const objectId = ((node.model as Record<string, unknown>).id as string)
      .split('/')
      .reverse()[0] as string
    const resourceItem = resourceItems.value.find((res) => res.objectId === objectId)
    const raw = node.model?.raw as Record<string, unknown>
    if (resourceItem?.modelId) {
      // Model resource
      const model = modelsAndVersionIds.value.find(
        (item) => item.model.id === resourceItem.modelId
      )?.model
      raw.name = model?.name
      raw.type = model?.id
    } else {
      raw.name = 'Object'
      raw.type = 'Single Object'
    }
    nodes.push(node.model as ExplorerNode)
  }
  return nodes
})

const handleSwitchLoading = (loading: boolean) => {
  form.value = {
    ...unref(form),
    loading
  }
}
</script>
