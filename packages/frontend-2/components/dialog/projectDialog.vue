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
                        <h3 style="padding: 10px 0;color: #000;">模型结构名称</h3>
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
                            <span style="color: #000;" class="inline-block select-none cursor-pointer">
                                <div>
                                    <i class="iconfont icon-zhedie" style="font-size: 16px;"></i>
                                    <span class="align-text-bottom pl-1">全部折叠</span>
                                </div>
                            </span>
                        </div>
                        <div class="flex-1 overflow-y-scroll" style="margin-top: 10px;">
                            <h3 class="text-black">模型结构名称</h3>
                            <div class="page-dialog-project-left-content">
                                <el-tree
                                    :data="leftTreeData"
                                    node-key="id"
                                    class="pl-3 mt-3 text-black"
                                    show-checkbox
                                    @check-change="handleCheckChange"
                                    >
                                </el-tree>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="page-dialog-project-center flex flex-col justify-center items-center px-1">
                    <div>
                        <el-button size="default" type="primary" @click="handleRelation">关联</el-button>                    
                    </div>
                    <div class="mt-5">
                        <el-button size="default" type="danger">解除</el-button>                        
                    </div>
                </div>
                <div class="page-dialog-project-right flex-1">
                    <div class="page-dialog-project-item flex flex-col">
                        <h3 style="padding: 10px 0;color: #000;">工程实体分解</h3>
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
                                    :data="rightTreeData"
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
    import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'
    import { getCategoryTreeList } from '~~/lib/auth/services/model'
    import { isEqual } from 'lodash-es'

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

    const wbsContext = useWbsContext().value;
    const { $eventBus } = useNuxtApp();

    let allIds: string[] = [];

    const loading = ref<boolean>(false);
    const subitemName = ref<string>("");
    const entityName = ref<string>("");
    const activeNumber = ref<number>(-1);
    const activeTxt = ref<string>("");
    const isCollapse = ref<boolean>(false);

    const subItem = ref<SubItem[]>(subData);
    const leftTreeData = ref<Tree[]>();
    const rightTreeData = ref<Tree[]>();

    const tableCol = ref<string[]>([]);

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
        treeWalk(rightTreeData.value, treeId);
        scope.data.checked = !scope.data.checked;

        const index = activeNumber.value;
        const label = scope.data.label;

        if(scope.data.checked === true){
            subItem.value[index].isRelated = true;
            subItem.value[index].relation = label;
            activeTxt.value = label;
        }
    }

    const handleCheckChange = (...data: any) => {
        const node = data[0];
        const level = node.parentId.split('|');
        if(level.length !== 3){
            return;
        }
        const [ category, family = '', type = '' ] = level;
        tableCol.value = [ family, type];
    }

    const handleRotate = () => {
        isCollapse.value = !isCollapse.value;
    }

    // 将模型属性和实体关联
    const handleRelation = () => {
        console.log('changeRow...');
        const [ family = '', type = '' ] = tableCol.value;
        const data = [];
        for(const item of toRaw(wbsContext.data)){
            data.push({ '名称': family, '类别': type, ...item });
        }
        ($eventBus as any).emit('changeRow', data);
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:projectVisible', false);
        loading.value = false;
    }

    let elemntList: { [key: string]: TreeNode } = {}
    const elemntIdList: { [key: string]: string } = {}
    const route = useRoute()
    const projectId = computed(() => route.params.id as string)

    async function getTreeList(resourceId: string) {
        //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
        const params = {
            resourceId,
            streamId: projectId.value
        }
        elemntList = {}
        const body = await getCategoryTreeList(params)
        const data: TreeNode[] = body.data

        const items: TreeNode[] = []
        const nodeList: { [key: string]: TreeNode } = {}

        for (const one of data) {
            nodeList[one.id] = one
            one.resourceId = resourceId
            const parent = data.find((x) => x.id === one.parentId)
            if (parent) {
                if (!parent.children) {
                    parent.children = []
                }
                one.name = one.label
                parent.children.push(one)
            }
            if (one.objId) {
                elemntList[one.objId] = one
                elemntIdList[one.id] = one.objId
            }
        }

        const rootList = data.filter((x) => x.parentId === '0')
        for (const root of rootList) {
            root.name = root.label
            items.push(root)
        }
        return items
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
        // rightTreeData.value = treeBasicData;
        rightTreeData.value = [
            {
                label: '长沙涌水闸项目',
                children: wbsContext.menu
            }
        ] as any;
        getTreeList('90050e472a').then(res => {
            leftTreeData.value = res as any;
        })
    })

    defineExpose({
        closeDialog
    })
</script>