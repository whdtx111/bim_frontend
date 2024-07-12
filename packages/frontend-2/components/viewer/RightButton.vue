<template>
    <ContextMenu v-model:show="rightMenushow" :options="optionsComponent">
        <ContextMenuItem v-for="(item, index) in filteredData" class="hover:opacity-90">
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
import { hexToAlpha } from '~~/lib/viewer/helpers/comments'
import { flashPos } from '~~/lib/vjmap/utils/map'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const tourStage = useTourStageState()

// 左边对象key
const leftKey = {
    HIDEOBJECT: 'HIDEOBJECT',
    ISOLATEFOBJECT: 'ISOLATEFOBJECT',
    RESETEVERYTHING: 'RESETEVERYTHING',
    FOCUSOBJECT: 'FOCUSOBJECT',
    RESETOBJECT: 'RESETOBJECT',
    SHOWCOLORPICKER: 'SHOWCOLORPICKER',
    FOCUSINDWG: 'FOCUSINDWG'
}

// 右边对象key
const rigKey = {
    HIDERESET: 'HIDERESET',
    ISOLATEFRESET: 'ISOLATEFRESET',
    COLORPICKERRESET: 'COLORPICKERRESET'
}

// 右键按钮组对象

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
        leftTitle: '聚焦到选中物体图纸',
        leftClick: leftKey.FOCUSINDWG,
        rigTitle: '',
        rigClick: ''
    },
    {
        leftTitle: '位置重置',
        leftClick: leftKey.RESETOBJECT,
        rigTitle: '',
        rigClick: ''
    }
    // {
    //   leftTitle: '全部重置',
    //   leftClick: leftKey.RESETEVERYTHING,
    //   rigTitle: '',
    //   rigClick: ''
    // }
]

const filteredData = computed(() => {
    if (tourStage.value.isShowDWG) {
        return data // 显示所有数据
    } else {
        return data.filter((item) => item.leftClick !== 'FOCUSINDWG') // 过滤掉不需要显示的数据项
    }
})

const {
    resetFilters,
    filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const {
    ui: { columnColor, vjData, revitData },
    viewer: { instance }
} = useInjectedViewerState()

const pureColor = ref('409EFF')
const rightMenushow = ref(false)
const dialogVisible = ref(false)
const optionsComponent = ref({
    iconFontClass: 'iconfont',
    customClass: 'mx-context-menu-opacity',
    zIndex: 13,
    minWidth: 230,
    x: 500,
    y: 200
})
const colorpickerArgs = ref({
    isWidget: true,
    format: 'hex8',
    shape: 'circle',
    useType: 'pure',
    disableAlpha: false
})
// 被操作的id
const ids = ref()

watch(
    () => pureColor.value,
    (val, oldVal) => {


        //TODO: 这里要修改为, 只给选定的颜色着色
        for (const id of ids.value) {
            columnColor.value[id] = pureColor.value
        }
        const groups = []
        for (const key in columnColor.value) {
            groups.push({ objectIds: [key], color: columnColor.value[key] })
        }
        const result = hexToAlpha(val)
        const oldResult = hexToAlpha(oldVal)
        console.log(result);
        console.log(oldResult);

        if (result.color.toLowerCase().replace('#', '') === oldResult.color.toLowerCase().replace('#', '')) {
            instance.selection.changeOpacity(ids.value, result.opacity)

        } else {
            instance.selection.setUserObjectColors([
                { objectIds: ids.value, color: result.color, alpha: result.opacity }
            ])
        }
    }
)

// 关闭着色弹窗
const confirmColor = () => {
    dialogVisible.value = false
}
// 隐藏构件
const hideObject = () => {
    hiddenObjectIds.value = [...hiddenObjectIds.value, ...ids.value]
}
// 隔离构件
const isolatedObject = () => {
    isolatedObjectIds.value = ids.value
}
// 聚焦到选中物体
const focusObject = () => {
    instance.zoom(ids.value)
}

// 左边按钮公共事件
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
        case leftKey.FOCUSINDWG:
            focusInDwg()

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
// 聚焦到结构树
const focusTree = () => {
    emit.emit(MessageType.FOCUS_TREE)
}

// 显示构件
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
// 右边按钮事件集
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

// 聚焦到dwg
const focusInDwg = () => {
    if (ids.value.length > 0) {
        const id = ids.value[0]
        const elementId = revitData.value.id2RevitId[id]
        if (elementId) {
            const envelop = vjData.value.revitId2VjId[elementId].envelop
            if (envelop) {
                const map = vjData.value.map
                const bounds = map.getEnvelopBounds(envelop)
                // const center = bounds.center()
                // map.flyTo({
                //   center: map.toLngLat(center),
                //   zoom: 4
                // })
                const lnglatBouds = map.toLngLat(bounds)
                map.fitBounds(lnglatBouds, {
                    padding: { top: 150, bottom: 150, left: 150, right: 150 }
                })
                flashPos(map, bounds)
            }
        }
    }
}

// 重置颜色
const colorPickerReset = () => {
    instance.selection.resetColor(ids.value)
    instance.selection.clearChangedColorObj(ids.value)
    columnColor.value = {}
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
    //张洋逻辑: 继续楼下当前的所有隐藏构建id 在resetFIlter()后 调用showObjects()显示
    const nowHidden = hiddenObjectIds.value
    resetFilters()
    instance.showObjects(nowHidden)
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
