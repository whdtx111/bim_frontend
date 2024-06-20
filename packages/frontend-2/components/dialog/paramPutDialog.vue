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
                        <el-select v-model="form.classify" placeholder="选择专业分类" size="default" style="width: 240px;">
                            <el-option v-for="item in classify" :label="item.label" :value="item.value" :key="item.value"/>
                        </el-select>                        
                    </el-form-item>
                    <el-form-item label="单位">
                        <el-select v-model="form.unit" placeholder="选择一个单位" size="default" style="width: 240px;">
                            <el-option v-for="item in unit" :label="item.label" :value="item.value" :key="item.value"/>
                        </el-select>  
                    </el-form-item>
                    <el-form-item label="数据类型">
                        <el-select v-model="form.type" placeholder="选择数据类型" size="default" style="width: 240px;">
                            <el-option v-for="item in type" :label="item.label" :value="item.value" :key="item.value"/>
                        </el-select>                        
                    </el-form-item>
                    <el-form-item label="参数组">
                        <el-select v-model="form.group" placeholder="选择参数组" size="default" style="width: 240px;">
                            <el-option v-for="item in paramsGroup" :label="item.label" :value="item.value" :key="item.value"/>
                        </el-select>  
                    </el-form-item>
                    <el-form-item label="参数类型">
                        <el-select v-model="form.params" placeholder="选择参数类型" size="default" style="width: 240px;">
                            <el-option v-for="item in params" :label="item.label" :value="item.value" :key="item.value"/>
                        </el-select>                        
                    </el-form-item>
                    <el-form-item label="层级">
                        <el-radio-group v-model="form.level">
                            <el-radio value="类型参数" label="类型参数" />
                            <el-radio value="实例" label="实例" />
                        </el-radio-group>
                    </el-form-item>
                </el-form>
                <div class="w-[300px] h-[400px] p-3 border border-slate-200 rounded ml-5">
                    <div class="flex flex-row flex-nowrap justify-between">
                        <span>分类映射</span>
                        <el-select v-model="form.reflect" placeholder="Revit" style="width: 150px;">
                            <el-option v-for="item in reflect" :label="item.label" :value="item.value" :key="item.value"/>
                        </el-select> 
                    </div>
                    <div class="flex flex-row flex-nowrap justify-between mt-3">
                        <span>筛选</span>
                        <el-select v-model="categoryFilter" placeholder="显示所有类别" style="width: 150px;">
                            <el-option v-for="item in category" :label="item.label" :value="item.value" :key="item.id" />
                        </el-select>  
                    </div>
                    <el-scrollbar class="max-h-[85%]">
                        <template v-if="loading">
                            <el-tree
                                :data="treeData"
                                node-key="id"
                                class="pl-3 py-3"
                                style="background-color: transparent;"
                                ref="tree"
                                :filter-node-method="filterNode"
                                >
                                <template #default="scope">
                                    <div class="flex flex-row justify-between items-center">
                                        <div class="w-[140px] truncate" :title="scope.node.label">{{ scope.node.label }}</div>
                                    </div>
                                </template>
                            </el-tree>
                        </template>
                        <template v-else>
                            <div class="py-3">
                                <el-skeleton class="pl-3"/>
                                <el-skeleton class="pl-3"/>
                                <el-skeleton class="pl-3"/>
                            </div>
                        </template>
                    </el-scrollbar>
                </div>
            </div>
            
            <div class="mt-3 text-right">
                <el-button style="width: 150px;height: 30px;" @click="closeDialog">取消</el-button>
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
    const treeData = ref();
    const categoryFilter = ref<string>('');
    const category = ref<any>([]);

    const tree = ref();

    const classify = [
        { label: '配件', value: '配件' },
        { label: '声音的', value: '声音的' },
        { label: '空气流通', value: '空气流通' },
        { label: '认证', value: '认证' },
        { label: '分类', value: '分类' },
        { label: '沟通', value: '沟通' },
        { label: '概念建造', value: '概念建造' },
        { label: '数据测试', value: '数据测试' },
        { label: '尺寸', value: '尺寸' },
        { label: '电气', value: '电气' },
        { label: '环境', value: '环境' },
        { label: '消防', value: '消防' },
        { label: '绿色建筑', value: '绿色建筑' },
        { label: '液压', value: '液压' },
        { label: '身份数据', value: '身份数据' },
        { label: 'IFC', value: 'IFC' },
        { label: '安装', value: '安装' },
        { label: '灯光', value: '灯光' },
        { label: '维护', value: '维护' },
        { label: '材料', value: '材料' },
        { label: '操作', value: '操作' },
        { label: '其他', value: '其他' },
        { label: '规划', value: '规划' },
        { label: '水暖', value: '水暖' },
        { label: '法规', value: '法规' },
        { label: '需求', value: '需求' },
        { label: '结构', value: '结构' },
        { label: '热气流', value: '热气流' },
    ]

    const unit = [
        { label: '无', value: '无' },
        { label: '/', value: '/' },
        { label: 'mm', value: 'mm' },
        { label: '%', value: '%' },
        { label: 'C', value: 'C' },
        { label: 'MPa', value: 'MPa' },
        { label: 'cm', value: 'cm' },
        { label: 'm', value: 'm' },
        { label: 'm2', value: 'm2' },
        { label: 'kN/m3', value: 'kN/m3' },
        { label: 'kg', value: 'kg' },
        { label: '1/[c]', value: '1/[c]' }
    ]

    const type = [
        { label: '数字', value: '数字' },
        { label: '文本', value: '文本' },
        { label: '布尔值', value: '布尔值' },
        { label: '日期和时间', value: '日期和时间' },
        { label: '字符串', value: '字符串' },
        { label: 'URL', value: 'URL' },
        { label: '整数', value: '整数' },
        { label: '表格', value: '表格' }
    ]

    const params = [
        { label: '全局项目参数', value: '全局项目参数' },
        { label: '专业（系统）', value: '专业（系统）' },
        { label: '对象', value: '对象' }
    ]

    const paramsGroup = [
        { label: '项目信息', value: '项目信息' },
        { label: '标识信息-分类编码', value: '标识信息-分类编码' },
        { label: '时间属性', value: '时间属性' },
        { label: '施工信息', value: '施工信息' },
        { label: '功能系统属性', value: '功能系统属性' },
        { label: '资产属性-竣工验收', value: '资产属性-竣工验收' },
        { label: '资产属性-资产运维', value: '资产属性-资产运维' },
        { label: '产品属性-技术规格', value: '产品属性-技术规格' },
        { label: '费用属性', value: '费用属性' },
        { label: '产品属性-物理特征', value: '产品属性-物理特征' },
        { label: '标识属性-元数据', value: '标识属性-元数据' }
    ]

    const reflect = [
        { label: 'Revit', value: 'Revit' },
        { label: 'Rhino', value: 'Rhino' },
        { label: 'CAD', value: 'CAD' }
    ]

    const form = ref({
        name: '',
        desc: '',
        unit: '',
        type: '',
        classify: '',
        params: '',
        group: '',
        level: '',
        reflect: 'Revit'
    })


    // 关闭回调
    const closeDialog = () => {
        emit('update:paramPutVisible', false);
        loading.value = false;
    }

    const filterNode = (val: string, data: any) => {
        if(!val) return true;
        return data.label.includes(val);
    }

    watch(categoryFilter, (newVal) => {
        tree.value.filter(newVal);
    })

    const getVisible = computed(() => props.paramPutVisible)
    const projectId = computed(() => route.params.id as string)

    const getList = async () => {
        getTreeList('90050e472a').then(res => {
            console.log('res:', res);
            treeData.value = res as any;
            category.value = [ 
                { label: '空', value: '', id: null },
                ...res.map((item: any) => {
                const data: { [prop:string]: string } = {};
                data.label = item.label;
                data.value = item.label;
                data.id = item.id;
                return data;
            })]
            loading.value = true;
        })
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

    })

    defineExpose({
        closeDialog
    })
</script>