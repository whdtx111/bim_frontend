<template>
  <Popover as="div" class="relative z-30">
    <PopoverButton v-slot="{ open }" as="template">
      <ViewerControlsButtonToggle flat secondary :active="open">
        <CogIcon class="w-5 h-5" />
      </ViewerControlsButtonToggle>
    </PopoverButton>
    <Transition
      enter-active-class="transform ease-out duration-300 transition"
      enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <PopoverPanel
        class="absolute translate-x-0 right-0 bottom-20 p-2 bg-foundation max-h-64 simple-scrollbar overflow-y-auto outline outline-2 outline-primary-muted rounded-lg shadow-lg overflow-hidden flex flex-col space-y-2"
      >
        <div class="text-sm text-foreground-2 text-left">本地设置</div>
        <div class="flex items-center space-x-2 w-44">
          <span class="text-xs text-left">防止相机进入模型下方</span>
          <FormButton
            size="xs"
            :outlined="!localViewerSettings.turntableMode"
            @click="toggleTurntableMode()"
          >
            {{ localViewerSettings.turntableMode ? 'ON' : 'OFF' }}
          </FormButton>
        </div>
        <div class="text-sm text-foreground-2 text-left">调试用</div>
        <div class="flex items-center space-x-2 w-44">
          <FormButton size="xs" @click="decomposeAll()">录入全objid</FormButton>
        </div>
        <div class="flex items-center space-x-2 w-44">
          <FormButton size="xs" @click="decomposeFamily()">
            录入[faimly]objid
          </FormButton>
        </div>
        <div class="flex items-center space-x-2 w-44">
          <FormButton size="xs" @click="hiddenInversion()">测试隐藏反选</FormButton>
        </div>
        <div class="flex items-center space-x-2 w-44">
          <FormButton size="xs" @click="father()">当前父亲</FormButton>
        </div>
      </PopoverPanel>
    </Transition>
  </Popover>
</template>
<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { CogIcon } from '@heroicons/vue/24/outline'
import { useSynchronizedCookie } from '~~/lib/common/composables/reactiveCookie'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { CameraController } from '@speckle/viewer'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'

const {
  filters: { hiddenObjectIds, selectedObjects }
} = useFilterUtilities()

const {
  ui: { decomposeObjectIds, treeData, treeNodeDict }
} = useInjectedViewerState()
type ViewerUserSettings = {
  turntableMode: boolean
}

const localViewerSettings = useSynchronizedCookie<ViewerUserSettings>(
  `localViewerSettings`,
  {
    default: () => {
      return { turntableMode: false }
    }
  }
)

const {
  instance,
  metadata: { worldTree }
} = useInjectedViewer()

const setViewerCameraHandlerControlsMaxPolarAngle = (angle: number) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  instance.getExtension(CameraController).controls.maxPolarAngle = angle
}

const toggleTurntableMode = () => {
  localViewerSettings.value = {
    ...localViewerSettings.value,
    turntableMode: !localViewerSettings.value.turntableMode
  }
  if (localViewerSettings.value.turntableMode) {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI / 2)
  } else {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI)
  }
}

const decomposeAll = () => {
  //从worldtree中提取
  const nodes = getRoot(worldTree.value.root)
  const ids = []

  for (const nodeId of nodes) {
    const node = treeNodeDict.value[nodeId]
    if (node) {
      ids.push({
        id: nodeId,
        category: node.category
      })
    } else {
      ids.push({
        id: nodeId,
        category: 'unknown'
      })
    }
  }

  // const nodes = getDebugData(worldTree.value.root)
  // const ids = []
  // debugger
  // for (const one of nodes) {
  //   const nodeId = one.model.id
  //   const node = treeNodeDict.value[nodeId]
  //   if (node) {
  //     ids.push({
  //       id: nodeId,
  //       category: node.category
  //     })
  //   }
  // }

  instance.categorize.decompose(ids)
}
const decomposeFamily = () => {
  instance.categorize.decompose(decomposeObjectIds.value['family'])
}

const father = () => {
  const node = selectedObjects.value[0]
  const nodeArray = getDebugData(worldTree.value.root)
  const fatherList = findAllParent(nodeArray, node.id)
  const treeNode = nodeArray.find((x) => x.model.id === node.id)
  console.log('爹: ', fatherList)
}
let currentHidden = []
const hiddenInversion = () => {
  if (currentHidden.length === 0) {
    currentHidden = [...hiddenObjectIds.value]
  }
  const data = getRoot(worldTree.value.root)
  const nodeArray = getDebugData(worldTree.value.root)
  const uniqueArray = [...new Set(data)]
  let shouldShow = [...currentHidden]
  for (const hiddenObjId of currentHidden) {
    shouldShow.push(...findAllParent(nodeArray, hiddenObjId))
  }
  shouldShow = [...new Set(shouldShow)]
  const shouldHide = uniqueArray.filter((id) => !shouldShow.includes(id))
  console.log(shouldShow)
  console.log(shouldHide)
  instance.hideObjects(shouldHide)
  instance.showObjects(shouldShow)
  currentHidden = [...shouldHide]
  //反向记录隐藏
  // hiddenObjectIds.value = [...shouldHide]
}

//
const findAllParent = (nodeArray, nodeID) => {
  const result = []
  let node = nodeArray.find((x) => x.model.id === nodeID)
  while (node && node.parent) {
    result.push(node.parent.model.id)
    node = nodeArray.find((x) => x.model.id === node.parent.model.id)
  }
  return result
}

const getDebugData = (node) => {
  const result = []
  result.push(node)
  if (node.children.length > 0) {
    for (const childNode of node.children) {
      result.push(...getDebugData(childNode))
    }
  }
  return result
}

const getRoot = (node) => {
  if (hiddenObjectIds.value.includes(node.model.id)) {
    // debugger
  }
  const result = []
  if (
    node.model.atomic &&
    !worldTree.value?.isRoot(node) &&
    !worldTree.value?.isSubtreeRoot(node)
  ) {
    result.push(node.model.id)
  }
  if (node.children.length > 0) {
    for (const childNode of node.children) {
      result.push(...getRoot(childNode))
    }
  }
  return result
}

onMounted(() => {
  if (localViewerSettings.value.turntableMode) {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI / 2)
  } else {
    setViewerCameraHandlerControlsMaxPolarAngle(Math.PI)
  }
})
</script>
