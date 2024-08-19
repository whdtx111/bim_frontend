<template>
    <div v-show="hasAnyFiltersApplied"
        :class="`absolute left-0 w-screen p-2 bg-pink-300/0 flex justify-center pointer-events-none`" :style="{
            bottom: tourStage.isShowTable ? tableHeight + 60 + 'px' : '110px',
            left: tourStage.isShowDWG ? '-' + String(vjWidth / 2) + 'vw' : '0%'
        }">
        <Transition enter-active-class="transform ease-out duration-300 transition"
            enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
            enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
            leave-active-class="transition ease-in duration-100" leave-from-class="opacity-100"
            leave-to-class="opacity-0">
            <FormButton size="sm" class="pointer-events-auto" @click="trackAndResetFilters">
                全部重置
            </FormButton>
        </Transition>
    </div>
</template>

<script setup lang="ts">
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'
import {
    useInjectedViewerState,
    useInjectedViewer
} from '~~/lib/viewer/composables/setup'

const {
    resetFilters,
    filters: { hasAnyFiltersApplied, hiddenObjectIds }
} = useFilterUtilities()
const {
    ui: { tableHeight, columnColor, isMeasure, isMoveEnabled, isPackEnabled, vjWidth }
} = useInjectedViewerState()
const { instance } = useInjectedViewer()
const tourStage = useTourStageState()

const mp = useMixpanel()
const trackAndResetFilters = () => {
    resetFilters()
    //显示所有构建
    hiddenObjectIds.value = []
    //重置所有构建位移
    instance.selection.resetAllObject()
    instance.disassembleExplode.resetAllObject()
    // 重置颜色
    instance.selection.resetColor()
    columnColor.value = {}
    instance.selection.clearChangedColorObj()
    //这一行报错 先注释了
    instance.getRenderer().resetMaterials()
    instance.requestRender()
    //关闭单独构建移动
    instance.selection.toggleGizmo(false)
    instance.disassembleExplode.toggleGizmo(false)
    //重置推箱子
    instance.categorize.compose()
    isMeasure.value = false
    isMoveEnabled.value = false
    isPackEnabled.value = false
    mp.track('Viewer Action', { type: 'action', name: 'filters', action: 'reset' })
}
</script>
