<template>
    <ContextMenu v-model:show="rightMenushow" :options="optionsComponent" @close="menuClose">
        <ContextMenuItem v-for="(item, index) in data">
            <div :key="index" class="w-full flex items-center justify-between px-2 py-1">
                <span class="cursor-pointer text-sm text-black hover:text-primary" @click="leftClick(item.leftClick)">
                    {{ item.leftTitle }}
                </span>
                <span class="cursor-pointer text-blue-400 text-xs hover:text-primary" @click="rigClick(item.rigClick)">
                    {{ item.rigTitle }}
                </span>
            </div>
        </ContextMenuItem>
    </ContextMenu>
    <ElDialog v-model="dialogVisible" width="276px" style="--el-dialog-padding-primary: 0px">
        <ColorPicker v-model:pureColor="pureColor" v-bind="colorpickerArgs" />
        <template #footer>
            <span class="dialog-footer">
                <ElButton type="primary" style="margin-bottom: 5px; margin-top: -15px; margin-right: 20px"
                    @click="confirmColor">
                    关闭
                </ElButton>
            </span>
        </template>
    </ElDialog>
</template>
<script setup lang="ts">
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'

const leftKey = {
    HIDEOBJECT: 'HIDEOBJECT',
    ISOLATEFOBJECT: 'ISOLATEFOBJECT',
    RESETEVERYTHING: 'RESETEVERYTHING',
    FOCUSOBJECT: 'FOCUSOBJECT',
    RESETOBJECT: 'RESETOBJECT',
    SHOWCOLORPICKER: 'SHOWCOLORPICKER'
}

const rigKey = {
    HIDERESET: 'HIDERESET',
    ISOLATEFRESET: 'ISOLATEFRESET',
    COLORPICKERRESET: 'COLORPICKERRESET'
}

const data = [
    {
        leftTitle: '隐藏选中物体',
        leftClick: leftKey.HIDEOBJECT,
        rigTitle: '重置',
        rigClick: rigKey.HIDERESET
    },
    {
        leftTitle: '隔离选中物体',
        leftClick: leftKey.ISOLATEFOBJECT,
        rigTitle: '重置',
        rigClick: rigKey.ISOLATEFRESET
    },
    {
        leftTitle: '更改颜色',
        leftClick: leftKey.SHOWCOLORPICKER,
        rigTitle: '重置',
        rigClick: rigKey.COLORPICKERRESET
    },
    {
        leftTitle: '聚焦到选中物体',
        leftClick: leftKey.FOCUSOBJECT,
        rigTitle: '',
        rigClick: ''
    },
    {
        leftTitle: '位置重置',
        leftClick: leftKey.RESETOBJECT,
        rigTitle: '',
        rigClick: ''
    },
    {
        leftTitle: '全部重置',
        leftClick: leftKey.RESETEVERYTHING,
        rigTitle: '',
        rigClick: ''
    }
]

const {
    resetFilters,
    filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const {
    ui: { columnColor },
    viewer: { instance }
} = useInjectedViewerState()

const pureColor = ref('409EFF')
const rightMenushow = ref(false)
const dialogVisible = ref(false)
const optionsComponent = ref({
    iconFontClass: 'iconfont',
    customClass: 'class-a',
    zIndex: 13,
    minWidth: 230,
    x: 500,
    y: 200
})
const colorpickerArgs = ref({
    isWidget: true,
    format: 'hex',
    shape: 'circle',
    useType: 'pure',
    disableAlpha: true

})
// 被操作的id
const ids = ref()

watch(
    () => pureColor.value,
    (val) => {
        for (const id of ids.value) {
            columnColor.value[id] = pureColor.value
        }
        const groups = []
        for (const key in columnColor.value) {
            groups.push({ objectIds: [key], color: columnColor.value[key] })
        }
        instance.selection.setUserObjectColors(groups)
    }
)

const confirmColor = () => {
    dialogVisible.value = false
}

const hideObject = () => {
    hiddenObjectIds.value = [...hiddenObjectIds.value, ...ids.value]
}
const isolatedObject = () => {
    isolatedObjectIds.value = ids.value
}
const focusObject = () => {
    instance.zoom(ids.value)
}

const leftClick = (key: string) => {
    switch (key) {
        case leftKey.HIDEOBJECT:
            hideObject()
            break
        case leftKey.ISOLATEFOBJECT:
            isolatedObject()
            break
        case leftKey.SHOWCOLORPICKER:
            showColorpicker()
            break
        case leftKey.FOCUSOBJECT:
            focusObject()
            break
        case leftKey.RESETOBJECT:
            instance.selection.resetObject()
            break
        case leftKey.RESETEVERYTHING:
            resetEverything()
            break
        default:
            console.log('未匹配事件')
    }
}

const showColorpicker = () => {
    if (ids.value.length === 0) {
        return
    }
    if (columnColor.value) {
        const color = columnColor.value[ids.value[0]]
        if (color) {
            pureColor.value = color
        }
    }
    dialogVisible.value = true
}

const rigClick = (key: string) => {
    switch (key) {
        case rigKey.HIDERESET:
            hideReset()
            break
        case rigKey.ISOLATEFRESET:
            isolatedReset()
            break
        case rigKey.COLORPICKERRESET:
            colorPickerReset()
            break
        default:
            console.log('未匹配事件')
    }
}

// 重置颜色
const colorPickerReset = () => {
    instance.selection.resetColor(ids.value)
    instance.selection.clearChangedColorObj(ids.value)
}

// 隐藏重置
const hideReset = () => {
    hiddenObjectIds.value = []
}

// 隔离重置
const isolatedReset = () => {
    isolatedObjectIds.value = []
}

// 打开弹窗
const setState = (data: {
    optionsComponentX: number
    optionsComponentY: number
    rightMenushow: boolean
    ids: string[]
}) => {
    rightMenushow.value = data.rightMenushow
    optionsComponent.value.x = data.optionsComponentX
    optionsComponent.value.y = data.optionsComponentY
    ids.value = data.ids
    console.log(data.ids)
}

// 全部重置
const resetEverything = () => {
    resetFilters()
    instance.showObjects()
    //重置位置
    instance.selection.resetObject()

    instance.selection.resetColor()
    instance.selection.clearChangedColorObj()
    columnColor.value = []
}

// 对外变量
defineExpose({
    setState
})
</script>
