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
            class="page-dialog-param"
        >
            <template #header>
                <div class="flex flex-row justify-between items-center">
                    <p class="h5 font-semibold">参数属性</p>
                    <el-icon class="cursor-pointer" @click="closeDialog"><Close /></el-icon>
                </div>
            </template>
            <div class="flex flex-row justify-between px-5">
                <el-form :model="form" label-width="auto">
                    <el-form-item label="属性名称">
                        <el-input v-model="form.name" style="width: 240px;" size="default" placeholder="输入一个名称"/>
                    </el-form-item>
                    <el-form-item label="属性描述">
                        <el-input v-model="form.desc" style="width: 240px;" size="default" placeholder="添加一个描述"/>
                    </el-form-item>
                    <el-form-item label="专业分类">
                        <el-select v-model="form.category" placeholder="选择专业分类" size="default" style="width: 240px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select>                        
                    </el-form-item>
                    <el-form-item label="单位">
                            <el-select v-model="form.unit" placeholder="选择一个单位" size="default" style="width: 240px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select>  
                    </el-form-item>
                    <el-form-item label="数据类型">
                        <el-select v-model="form.category" placeholder="选择数据类型" size="default" style="width: 240px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select>                        
                    </el-form-item>
                    <el-form-item label="参数组">
                            <el-select v-model="form.unit" placeholder="选择参数组" size="default" style="width: 240px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select>  
                    </el-form-item>
                    <el-form-item label="参数类型">
                        <el-select v-model="form.category" placeholder="选择参数类型" size="default" style="width: 240px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select>                        
                    </el-form-item>
                    <el-form-item label="层级">
                        <el-radio-group v-model="form.level">
                            <el-radio value="Sponsor" label="类型参数" />
                            <el-radio value="Venue" label="实例" />
                        </el-radio-group>
                    </el-form-item>
                </el-form>
                <div class="w-[300px] h-[400px] p-3 border border-slate-200 rounded ml-5">
                    <div class="flex flex-row flex-nowrap justify-between">
                        <span>分类映射</span>
                        <el-select v-model="form.category" placeholder="Revit" style="width: 150px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select> 
                    </div>
                    <div class="flex flex-row flex-nowrap justify-between mt-3">
                        <span>筛选</span>
                        <el-select v-model="form.category" placeholder="显示所有类别" style="width: 150px;">
                            <el-option label="Zone one" value="shanghai" />
                            <el-option label="Zone two" value="beijing" />
                        </el-select> 
                    </div>
                    <el-scrollbar class="max-h-[85%]">
                        <el-tree
                            :data="treeData"
                            node-key="id"
                            class="pl-3 py-3"
                            style="background-color: transparent;"
                            ref="tree"
                            >
                            <template #default="scope">
                                <div class="flex flex-row justify-between items-center">
                                    <div class="w-[140px] truncate" :title="scope.node.label">{{ scope.node.label }}</div>
                                </div>
                            </template>
                        </el-tree>
                    </el-scrollbar>

                </div>
            </div>
            
            <div class="mt-3 text-right">
                <el-button style="width: 150px;height: 30px;">取消</el-button>
                <el-button type="primary" style="width: 150px;height: 30px;">确认</el-button>
            </div>
        </el-dialog>
    </client-only>
</template>
<script setup lang="ts">
    import "~/assets/css/dialog/param.scss";
    import { getCategoryTreeList } from '~~/lib/auth/services/model'
    import { TreeNode } from '~~/lib/common/helpers/sceneExplorer'


    const props = withDefaults(
        defineProps<{
            paramPutVisible: boolean
        }>(),
        { paramPutVisible: false }
    );

    const emit = defineEmits<{
        (e: 'update:paramPutVisible', val: boolean): void
    }>();

    interface Option{
        label: string;
        value: string;
    }

    const route = useRoute();

    const loading = ref<boolean>(false);
    const treeData = ref()

    const form = ref({
        name: '',
        major: '',
        params: '',
        group: ''
    })

    // 关闭回调
    const closeDialog = () => {
        emit('update:paramPutVisible', false);
        loading.value = false;
    }

    const getVisible = computed(() => props.paramPutVisible)
    const projectId = computed(() => route.params.id as string)

    const getList = async () => {

    }

    let elemntList: { [key: string]: TreeNode } = {}
    const elemntIdList: { [key: string]: string } = {}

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

    onMounted(() => {
        getTreeList('90050e472a').then(res => {
            treeData.value = res as any;
        })
    })

    defineExpose({
        closeDialog
    })
</script>