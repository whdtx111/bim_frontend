<template>
    <div class="template px-4">
        <section class="template-select py-3">
            <span class="text">数据模板</span>
            <ElSelect v-model="tree.templateId" @change="handleTemplateChange">
                <ElOption v-for="({ id, name }) in select.templateList" :key="id" :value="id" :label="name"></ElOption>
            </ElSelect>
        </section>
        <section>
            <ElScrollbar>
                <ElTree ref="treeRef" :data="tree.data" :props="tree.props" highlight-current expand-on-click-node
                    show-checkbox node-key="wbsCode" :filter-node-method="filterNode"
                    :default-expanded-keys="[appStore.wbsGroupCode]" :default-checked-keys="tree.defaultCheckedKeys"
                    @current-change="handleCurrentChange" @check="handleGetCheckedKeys">
                    <template #default="{ node }">
                        <span class="custom-tree-node">
                            <span v-if="node.data.color" class="color-container">
                                <ElColorPicker v-model="node.data.color"></ElColorPicker>
                            </span>
                            <span class="label-container">
                                <span @dblclick="zoomElement(node)">{{ node.data.wbsName }}</span>
                            </span>
                            <span class="button-container">
                                <button @click.stop="setTreeVisible(node)" class="flex">
                                    <img src="~~/assets/images/filter.svg" class="h-3 w-3 mr-2 cursor-pointer"
                                        alt="unfold" />
                                </button>
                                <template v-if="node.data.level !== 'model'">
                                    <button @click.stop="setIsolate()" class="flex">
                                        <ElIcon>
                                            <img v-if="!tree.isIsolate" src="~~/assets/images/unisolated.png"
                                                class="h-3 w-3 mr-2 cursor-pointer" alt="unisolated" />
                                            <img v-if="tree.isIsolate" src="~~/assets/images/isolated.png"
                                                class="h-3 w-3 mr-2 cursor-pointer" alt="isolated" />
                                        </ElIcon>
                                    </button>
                                </template>
                            </span>
                        </span>
                    </template>
                </ElTree>
            </ElScrollbar>
        </section>
        <DialogTreeIDialog v-model:visible="dialog.visible" :resource-i-d="dialog.resourceID"
            :category="dialog.category" :tree-item="dialog.treeItem" type="wbs" />
    </div>
</template>

<script lang="ts" setup>
import { listToTree } from "~/lib/core/helpers/tree";
import { useAppStore } from "~/lib/core/helpers/pinia";
import type Node from "element-plus/es/components/tree/src/model/node";
import { TreeNode } from "~/lib/common/helpers/sceneExplorer";
import { useFilterUtilities, useSelectionUtilities } from "~/lib/viewer/composables/ui";
import { useInjectedViewerState } from "~/lib/viewer/composables/setup";
import { getTemplateList } from "~/lib/auth/services/template";
import { cloneDeep, sample } from 'lodash-es'
import { getAllIds } from "~/lib/viewer/helpers/comments";

const props: any = defineProps({
    data: {
        type: Object
    }
})

const appStore = useAppStore()
const route = useRoute()

const {
    viewer: { instance },
    ui: {
        treeData,
        treeNodeDict,
        revitData
    },
} = useInjectedViewerState()
// debugger;
const { setSelectionFromObjectIds } = useSelectionUtilities()

const {
    filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const randomColorList = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#303133', '#CDD0D6']

const treeRef = ref()

const tree = ref({
    data: [],
    props: {
        label: 'wbsName'
    },
    defaultCheckedKeys: [],
    templateId: '',
    selectedIds: [],
    currentNode: {},
    isIsolate: false,
})

const dialog: any = ref({
    visible: false,
    resourceID: '',
    category: '',
    treeItem: {}
})

const select: any = ref({
    templateList: []
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => props?.data.wbsName, (val) => {
    treeRef.value?.filter(val)
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(() => props?.data.isAddColor, (val: boolean) => {
    handleIsAddColor(val)
})

const zoomElement = (node: Node) => {
    if (node.childNodes && node.childNodes.length > 0) {
        return
    }
    const objId = (node.data as TreeNode).objId
    if (objId) {
        setSelectionFromObjectIds([objId])
        instance.zoom([objId])
        /*else {
         ElMessage({
           message: '改元素三维模型中无对应=> objId: ' + objId,
           type: 'warning'
         })
       }*/
    }
}

const setTreeVisible = (node: Node) => {
    dialog.value = {
        ...unref(dialog),
        category: node.label,
        resourceID: node.data.resourceId,
        treeItem: node,
        visible: true
    }
}

const setIsolate = () => {
    // eslint-disable-next-line prefer-const
    let { selectedIds, isIsolate } = unref(tree)
    if (selectedIds.length) {
        if (isIsolate) {
            isolatedObjectIds.value = []
        } else {
            isolatedObjectIds.value = selectedIds
        }
    }
    tree.value = {
        ...unref(tree),
        isIsolate: !isIsolate
    }
}

const filterNode = (value: string, data: any) => {
    if (!value) return true
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data.wbsName.includes(value)
}

const getProjectIdByElementId = (elementIds: any) => {

}

const handleCurrentChange = (data, node) => {
    tree.value = {
        ...unref(tree),
        currentNode: data
    }
    getProjectIdByElementId(data.elementId ?? [])
}

const handleGetCheckedKeys = (_, checked: any) => {
    //   debugger;
    const { checkedKeys } = checked
    const { defaultCheckedKeys } = unref(tree)
    const hiddenWbsCode = cloneDeep((defaultCheckedKeys).filter((key: any) => !checkedKeys.includes(key)))
    hiddenObjectIds.value = getBothArrays(
        setAllobjId.value,
        getAllIds(checkedKeys.checkedNodes, 'objId')
    )
}

const handleIsAddColor = (isAdd: boolean) => {
    if (isAdd) {
        handleAddRandomColor(unref(tree).data)
    } else {
        handleDeleteRandomColor(unref(tree).data)
    }
}

const handleDeleteRandomColor = (data: any) => {
    data.forEach((treeItem: any) => {
        if (treeItem.children) {
            delete treeItem.color
            handleAddRandomColor(treeItem.children)
        }
        delete treeItem.color
    })
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    tree.value = {
        ...unref(tree),
        data
    }
}

const handleAddRandomColor = (data: any) => {
    data.forEach((treeItem: any) => {
        if (treeItem.children) {
            treeItem.color = sample(randomColorList)
            handleAddRandomColor(treeItem.children)
        }
        treeItem.color = sample(randomColorList)
    })
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data
}

const handleGetWbsTree = async () => {
    const wbsTree = await appStore.getWbsTree()
    tree.value = {
        ...unref(tree),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        data: listToTree(wbsTree),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        defaultCheckedKeys: wbsTree.map((item: any) => item.wbsCode)
    }
}

const handleTemplateChange = () => {
    const { templateId } = unref(tree)
    appStore.templateId = templateId;
    handleGetWbsTree()
}

const handleGetTemplate = async () => {
    const { params: { modelId: branchId } } = route
    const { success, data } = await getTemplateList({ branchId })
    if (success) {
        const templateList = data.filter((item: any) => item.type === 'template')
        const [{ id: templateId, wbsGroup }] = templateList
        if (!templateId) {
            ElMessage.error('请先创建模板')
            return false
        }
        select.value = {
            ...unref(select),
            templateList
        }
        tree.value = {
            ...unref(tree),
            templateId
        }
        appStore.templateId = templateId;
        appStore.wbsGroup = wbsGroup
        await appStore.getElementTree()
        await appStore.getWbsById(wbsGroup)
        await handleGetWbsTree()
    }
}

onMounted(() => {
    handleGetTemplate()
})

</script>

<style scoped lang="scss">
.template {
    &-select {
        display: flex;

        .text {
            font-size: 14px;
            font-weight: 600;
            line-height: 22px;
            text-align: left;
            color: #606266;
            flex: none;
            display: flex;
            align-items: center;
            padding-right: 16px;
        }
    }

    .custom-tree-node {
        width: 100%;
        display: flex;
        align-items: center;
        position: relative;
        /* 添加相对定位 */

        :deep .color-container {
            .el-color-picker {
                &__trigger {
                    border: none;

                    .el-color-picker__icon {
                        display: none;
                    }
                }
            }
        }

        .label-container {
            flex: 1;
            overflow: hidden;
            /* 超出部分隐藏 */
            white-space: nowrap;
            /* 防止文字换行 */
            text-overflow: ellipsis;
            /* 超出显示省略号 */
            position: relative;
            /* 添加相对定位 */
            z-index: 1;
            /* 提高层级，确保文字在上方 */
            padding-right: 4px;
            width: 100px;
        }

        .button-container {
            margin-top: 4px;
            margin-left: auto;
            /* 靠右对齐 */
            position: relative;
            /* 添加相对定位 */
            z-index: 2;
            /* 提高层级，确保按钮在上方 */
            display: flex;
        }
    }
}
</style>
