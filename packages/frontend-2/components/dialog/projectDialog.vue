<template>
    <client-only>
        <el-dialog
            v-model="getVisible"
            append-to-body
            align-center
            @open="getList"
            @close="closeDialog"
            v-loading="loading"
            :show-close="false"
            custom-class="page-dialog-project"
        >
            <template #header>
                <div class="page-dialog-project-title">
                    工程分解结构关联
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="page-dialog-project-body flex justify-center align-center">
                <div class="page-dialog-project-left flex-1">
                    <div class="page-dialog-project-item flex flex-col">
                        <h3 style="padding: 10px 0;color: #000;font-family: 'PingFang Semibold';">模块所在的分部分项</h3>
                        <div class="flex items-center justify-between">
                            <el-input
                                v-model="subitemName"
                                style="width: 300px;"
                                placeholder="搜索名称"
                                >
                                <template #prefix>
                                    <el-icon class="el-input__icon"><search /></el-icon>
                                </template>
                            </el-input>
                            <span style="color: #000;" class="inline-block select-none cursor-pointer" @click="handleItemRelation">
                                <i class="iconfont icon-jiechubangding" style="font-size: 18px;vertical-align: text-bottom;"></i>&nbsp;
                                <span style="vertical-align: super;">解除已关联项</span>
                            </span>
                        </div>
                        <div class="flex-1 overflow-y-scroll" style="border-top: 1px solid rgb(217,217,217);margin-top: 10px;">
                            <div class="page-dialog-project-header flex justify-between mt-1 px-10">
                                <p>分部分项名称</p>
                                <p>已关联内容</p>
                            </div>
                            <div class="page-dialog-project-left-content">
                                <div 
                                   :class="['page-dialog-project-left-item', 'flex', 'justify-between', 'px-10', 'py-1', activeNumber === index ? 'page-dialog-project-active': '']"
                                   v-for="(item, index) in subItem"
                                   :key="index"
                                   @click="chooseItem(index)">
                                    <div>{{ item.value }}</div>
                                    <div :class="{'page-dialog-project-relation': true, 'page-dialog-project-unlocked': !item.isRelated}">{{ item.isRelated ? item.relation : "未关联" }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="page-dialog-project-right flex-1">
                    <div class="page-dialog-project-item flex flex-col">
                        <h3 style="padding: 10px 0;color: #000;font-family: 'PingFang Semibold';">系统工程实体分解</h3>
                        <div class="flex items-center justify-between">
                            <el-input
                                v-model="entityName"
                                style="width: 300px;"
                                placeholder="搜索名称" 
                                >
                                <template #prefix>
                                    <el-icon class="el-input__icon"><search /></el-icon>
                                </template>
                            </el-input>
                            <span style="color: #000;" class="inline-block select-none cursor-pointer" @click="handleRotate">
                                <div :class="{ 'page-dialog-project-rotate180': isCollapse, 'page-dialog-project-rotate0': !isCollapse, 'inline-block': true }">
                                    <i class="iconfont icon-zhedie" style="font-size: 16px;"></i>
                                </div>
                                <span class="align-text-bottom pl-1">{{ isCollapse ? '全部折叠' : '全部展开' }}</span>
                            </span>
                        </div>
                        <div class="flex-1 overflow-y-scroll">
                            <div class="page-dialog-project-header flex justify-between mt-2 px-8">
                                <p>名称</p>
                                <p>操作</p>
                            </div>
                            <div class="page-dialog-project-tree">
                                <el-tree
                                    :data="treeData"
                                    ref="tree"
                                    node-key="id"
                                >
                                    <template #default="scope">
                                        <div class="page-dialog-project-tree-item w-full flex justify-between items-center pr-8 my-1">
                                            {{ scope.data.label }}
                                            <div
                                             class="page-dialog-project-radio mr-1 flex justify-center items-center"
                                             @click.stop="handleRadioClick(scope)"
                                            >
                                                <div 
                                                    :class="{ 'page-dialog-project-radio-checked': scope.data.checked, 'hover:cursor-pointer': true }"
                                                ></div>
                                            </div>
                                        </div>
                                    </template>
                                </el-tree>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </el-dialog>
    </client-only>
</template>

<script setup lang="ts">
    import "~/assets/css/dialog/project.scss";
    import { subData, treeBasicData } from './project';
    import { getAllIds } from '~~/lib/viewer/helpers/comments'

    const props = withDefaults(
        defineProps<{
            projectVisible: boolean
        }>(),
        { projectVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:projectVisible', val: boolean): void
    }>();

    interface SubItem{
        value: string;
        isRelated: boolean;
        relation: string;
    }

    interface Tree{
        label: string;
        checked: boolean;
        children?: Tree[];
    }

    let allIds: string[] = [];

    const loading = ref<boolean>(false);
    const subitemName = ref<string>("");
    const entityName = ref<string>("");
    const activeNumber = ref<number>(-1);
    const activeTxt = ref<string>("");
    const isCollapse = ref<boolean>(false);

    const subItem = ref<SubItem[]>(subData);
    const treeData = ref<Tree[]>();

    const tree = ref();

    const chooseItem = (index: number) => {
        activeNumber.value = index;
    }

    const handleItemRelation = () => {
        if(activeNumber.value < 0){
            return;
        }
        const index = activeNumber.value;
        subItem.value[index].isRelated = false;
        activeNumber.value = -1;
    }

    // 实现单选功能
    const treeWalk = ( arr: Tree[] | any, id: string = '') => {
        if(Array.isArray(arr)){
            for(const item of arr){
                if(item.$treeNodeId !== id){
                    item.checked = false;
                }
                treeWalk(item.children, id);
            }
        }
    }

    const handleRadioClick = (scope: any) => {
        console.log('scope:', scope);
        const treeId = scope.data.$treeNodeId;
        treeWalk(treeData.value, treeId);
        scope.data.checked = !scope.data.checked;

        const index = activeNumber.value;
        const label = scope.data.label;

        if(scope.data.checked === true){
            subItem.value[index].isRelated = true;
            subItem.value[index].relation = label;
            activeTxt.value = label;
        }
    }

    const handleRotate = () => {
        isCollapse.value = !isCollapse.value;
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:projectVisible', false);
        loading.value = false;
    }

    watch(subitemName, (newVal) => {
        if(!newVal.length || newVal.replace(/\s/g, '').length === 0){
            subItem.value = subData;
            return;
        }
        subItem.value = subData.filter(item => item.value.includes(newVal));
    })

    watch(isCollapse, (newVal) => {
        const nodes = tree.value.store._getAllNodes();
        nodes.map((item: any) => {
            item.expanded = newVal;
        })
    })

    const getVisible = computed(() => props.projectVisible)

    const getList = async () => {

    }

    onMounted(() => {
        treeData.value = treeBasicData;
    })

    defineExpose({
        closeDialog
    })
</script>