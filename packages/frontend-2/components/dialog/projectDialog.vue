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
            class="page-dialog-project"
        >
            <template #header>
                <div class="flex flex-row justify-between items-center">
                    <p class="h5 font-semibold">工程分解结构关联</p>
                    <el-icon class="float-right cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="page-dialog-project-body flex justify-between align-center">
                <div class="page-dialog-project-left p-3">
                    <div class="page-dialog-project-item flex flex-col">
                        <div class="flex justify-between items-center">
                            <h3 style="padding: 10px 0;color: #000;">模型结构</h3>
                            <span>已选{{ leftCheckedCount }}个构件</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <el-input
                                v-model="subitemName"
                                style="width: 100%;"
                                placeholder="搜索名称"
                                size="default"
                                >
                                <template #prefix>
                                    <el-icon class="el-input__icon"><search /></el-icon>
                                </template>
                            </el-input>
                            <!-- <span style="color: #000;" class="inline-block select-none cursor-pointer" @click="handleLeftRotate">
                                <div :class="{ 'page-dialog-project-rotate180': isLeftCollapse, 'page-dialog-project-rotate0': !isLeftCollapse, 'inline-block': true }">
                                    <i class="iconfont icon-zhedie" style="font-size: 16px;"></i>
                                </div>
                                <span class="align-text-bottom pl-1">{{ isLeftCollapse ? '全部折叠' : '全部展开' }}</span>
                            </span> -->
                        </div>
                        <el-scrollbar>
                            <el-tree
                                :data="leftTreeData"
                                node-key="id"
                                class="pl-3 py-3"
                                style="background-color: transparent;"
                                show-checkbox
                                ref="leftTree"
                                :filter-node-method="filterLeftNode"
                                :empty-text="'未搜索到匹配结果'"
                                @check-change="handleLeftCheck"
                                >
                                <template #default="scope">
                                    <div class="flex flex-row justify-between items-center">
                                        <div class="w-[140px] truncate" :title="scope.node.label">{{ scope.node.label }}</div>
                                        <span class="page-dialog-project-relation" v-if="scope.node.isRelation && scope.node.isLeaf">已关联</span>
                                    </div>
                                </template>
                            </el-tree>
                        </el-scrollbar>
                    </div>
                </div>
                <div class="page-dialog-project-center flex flex-col justify-center items-center px-8">
                    <div>
                        <el-button size="default" type="primary" @click="handleRelation">关联</el-button>                    
                    </div>
                    <div class="mt-5">
                        <el-button size="default" type="danger">解除</el-button>                        
                    </div>
                </div>
                <div class="page-dialog-project-right p-3">
                    <div class="page-dialog-project-item flex flex-col">
                        <h3 style="padding: 10px 0;color: #000;">工程实体分解结构</h3>
                        <div class="flex items-center justify-between">
                            <el-input
                                v-model="entityName"
                                style="width: 100%;"
                                placeholder="搜索名称"
                                size="default"
                                >
                                <template #prefix>
                                    <el-icon class="el-input__icon"><search /></el-icon>
                                </template>
                            </el-input>
                            <!-- <span style="color: #000;" class="inline-block select-none cursor-pointer" @click="handleRightRotate">
                                <div :class="{ 'page-dialog-project-rotate180': isRightCollapse, 'page-dialog-project-rotate0': !isRightCollapse, 'inline-block': true }">
                                    <i class="iconfont icon-zhedie" style="font-size: 16px;"></i>
                                </div>
                                <span class="align-text-bottom pl-1">{{ isRightCollapse ? '全部折叠' : '全部展开' }}</span>
                            </span> -->
                        </div>
                        <el-scrollbar>
                            <div class="page-dialog-project-tree py-3">
                                <el-tree
                                    :data="rightTreeData"
                                    ref="rightTree"
                                    node-key="id"
                                    show-checkbox
                                    style="background-color: transparent;"
                                    :filter-node-method="filterRightNode"
                                    :empty-text="'未搜索到匹配结果'"
                                >
                                    <template #default="scope">
                                        <div class="w-[140px] truncate">
                                            {{ scope.data.label }}
                                        </div>
                                    </template>
                                </el-tree>
                            </div>
                        </el-scrollbar>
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
    import {
        useInjectedViewerState,
        useInjectedViewer
    } from '~~/lib/viewer/composables/setup'
import { DragRotateHandler } from "vjmap";
  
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
    const isLeftCollapse = ref<boolean>(false);
    const isRightCollapse = ref<boolean>(false);
    const leftCheckedCount = ref<number>(0);

    const subItem = ref<SubItem[]>(subData);
    const leftTreeData = ref<Tree[]>();
    const rightTreeData = ref<Tree[]>();

    const tableCol = ref<any>([]);

    const leftTree = ref();
    const rightTree = ref();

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

    const parseTree = (arr: any) => {
        const res: any = []
        if(Array.isArray(arr)){
            for(const item of arr){
                const data = { ...item };
                data.isRelation = false;
                data.children = parseTree(data.chilren);
                res.push(data);
            }
        }
        return res;
    }


    const handleLeftCheck = (...data: any) => {
        console.log('checked data:', data);
        const node = data[0];
        const typeNode = leftTree.value.getCheckedNodes().filter((item: any) => item.level === 'elementId');
        leftCheckedCount.value = typeNode?.length || 0;
        const typeGroup: any = [];

        console.log('typeNode:', typeNode);
        // try{
        //     typeNode.map((item: any) => {
        //         const [ family = '', type = '' ] = item.id?.split('|').slice(1);
        //         typeGroup.push([ family, type ]);
        //     })
        // }catch(e){
        //     console.error('Error:', e);
        // }
        tableCol.value = typeGroup;
    }

    const handleRightCheck = (...data: any) => {
        const typeNode = rightTree.value.getCheckedNodes().filter((item: any) => !item.children || !item.children.length);
        console.log('right typeNode:', typeNode);
    }

    const handleLeftRotate = () => {
        isLeftCollapse.value = !isLeftCollapse.value;
    }
     
    const handleRightRotate = () => {
        isRightCollapse.value = !isRightCollapse.value;
    }

    // 将模型属性和实体关联
    const handleRelation = () => {
        const leftCheckedNode = leftTree.value.getCheckedNodes().filter((item: any) => item.level === 'elementId')
        const rightCheckedNode = rightTree.value.getCheckedNodes().filter((item: any) => !item.children || !item.children.length);

        if(!leftCheckedNode.length || !rightCheckedNode.length){
            return;
        }

        rightCheckedNode.map((item: any) => {
            item.relations = leftCheckedNode.map((item: any) => {
                const data = item.value;
                return data;
            })
        })

        leftCheckedNode.map((item: any) => {
            item.isRelation = true;
        })
        // console.log('leftTreeData:', leftTreeData.value, 'rightTreeData:', rightTreeData.value);
        // ($eventBus as any).emit('changeRow', data);
    }

    // 关闭回调
    const closeDialog = () => {
        emit('update:projectVisible', false);
        loading.value = false;
    }

    const filterLeftNode = (val: string, data: any) => {
        if(!val) return true;
        return data.label.includes(val);
    }

    const filterRightNode = (val: string, data: any) => {
        if(!val) return true;
        return data.label.includes(val);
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
        console.log('params:', params);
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
        leftTree.value.filter(newVal);
    })

    watch(entityName, (newVal) => {
        rightTree.value.filter(newVal);
    })

    watch(isLeftCollapse, (newVal) => {
        const nodes = leftTree.value.store._getAllNodes();
        nodes.map((item: any) => {
            item.expanded = newVal;
        })
    })

    watch(isRightCollapse, (newVal) => {
        const nodes = rightTree.value.store._getAllNodes();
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
            console.log('Tree parse:', parseTree(res));
            leftTreeData.value = res as any;
        })
        // setTimeout(() => {
        //     setSelectionFromObjectIds(ref<any>(['36b12a4c4e30d89bed1e3aa58fe44157', '55a02019a071b377844cf5ace77b4312', '201d42cd1a4723be580cb067cd1d7a32']))
        // }, 0)
    })

    defineExpose({
        closeDialog
    })
</script>