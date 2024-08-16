<template>
    <Popover as="div" class="relative z-30">
        <PopoverButton v-slot="{ open }" as="template">
            <ViewerControlsButtonToggle flat secondary :active="open" @click="isOpen = !open">
                <img v-show="!open" src="~~/assets/images/model/measure1.svg" class="h-4" alt="Projection" />
                <img v-show="open" src="~~/assets/images/model/measure2.svg" class="h-4" alt="Projection" />
            </ViewerControlsButtonToggle>
        </PopoverButton>
        <Transition enter-active-class="transform ease-out duration-300 transition"
            enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
            enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
            leave-active-class="transition ease-in duration-100" leave-from-class="opacity-100"
            leave-to-class="opacity-0">
            <PopoverPanel style="transform: translate(-50%, 10%)"
                class="w-80 bg-white absolute translate-x-0 bottom-20 max-h-64 simple-scrollbar overflow-y-auto outline outline-2 outline-primary-muted rounded-lg shadow-lg overflow-hidden flex flex-col divide-y divide-slate-200">
                <div style="margin-top: 20px; margin-right: 30px">
                    <ElForm label-width="80px" class="pt-2">
                        <ElFormItem label="选项">
                            <ElRadioGroup v-model="opt">
                                <ElRadio value="x">x</ElRadio>
                                <ElRadio value="y">y</ElRadio>
                                <ElRadio value="z">z</ElRadio>
                            </ElRadioGroup>
                        </ElFormItem>

                        <ElFormItem label="拖动">
                            <div class="flex items-center">
                                <label>
                                    <input id="intensity" v-model="precision" class="h-2 mr-2 w-44" type="range" min="0"
                                        max="1" step="0.01" />
                                </label>
                                <div class="ml-2 mt-1">{{ precision }}</div>
                            </div>
                        </ElFormItem>
                    </ElForm>
                </div>
            </PopoverPanel>
        </Transition>
    </Popover>
</template>

<script setup lang="ts">
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'

const {
    ui: { isMeasure, isMoveEnabled }
} = useInjectedViewerState()

const {
    viewer: { instance }
} = useInjectedViewerState()

const opt = ref('x')
const precision = ref(0)
const isOpen = ref(false)

watch(isOpen, (val) => {
    instance.disassembleExplode.toggleGizmo(val)
})

watch(precision, (val) => {
    instance.disassembleExplode.setExplode(val)
})
watch(opt, (val) => {
    console.log('选项:', val)
    instance.disassembleExplode.setExplodeDiretion(val)
})
</script>

<style scoped>
@import '~~/assets/css/public.css';

:deep() {
    .el-form-item__label {
        color: #94a3b8;
        font-size: 0.875rem;
        line-height: 1.25rem;
        margin-right: 8px;
    }

    .el-form-item {
        margin-bottom: 10px;
    }
}
</style>
