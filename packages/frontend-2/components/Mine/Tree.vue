<template>
    <div
     class="select-none page-mine-tree"
     >
        <slot name="header"></slot>
        <el-tree
            :data="treeData"
            ref="tree"
            v-bind="$attrs"
        >
            <template #default="scope">
                <div
                    :class="['text-black', scope.node.isLeaf ? 'pl-4' : '']"
                    @click="handleNodeClick(scope)"
                >
                    <!-- <i :class="['iconfont', icons[0]]" v-if="scope.node.level === 1 && scope.node.expanded"></i>
                    <i :class="['iconfont', icons[1]]" v-if="scope.node.level === 1 && !scope.node.expanded"></i>
                    <i :class="['iconfont', icons[2]]" v-if="scope.node.level === 2 && scope.node.expanded"></i>
                    <i :class="['iconfont', icons[3]]" v-if="scope.node.level === 2 && !scope.node.expanded"></i> -->
                    <svg
                        class="icon inline-block"
                        aria-hidden="true"
                        style="font-size: 18px;"
                        v-if="scope.node.level === 1 && !scope.node.expanded"
                        >
                        <use :xlink:href="icons[0]"></use>
                    </svg>
                    <svg
                        class="icon inline-block"
                        aria-hidden="true"
                        style="font-size: 18px;"
                        v-if="scope.node.level === 1 && scope.node.expanded"
                        >
                        <use :xlink:href="icons[1]"></use>
                    </svg>
                    <svg
                        class="icon inline-block"
                        aria-hidden="true"
                        style="font-size: 18px;"
                        v-if="scope.node.level === 2 && scope.node.expanded"
                        >
                        <use :xlink:href="icons[2]"></use>
                    </svg>
                    <svg
                        class="icon inline-block"
                        aria-hidden="true"
                        style="font-size: 18px;"
                        v-if="scope.node.level === 2 && !scope.node.expanded"
                        >
                        <use :xlink:href="icons[3]"></use>
                    </svg>
                    <span class="pl-1">{{ scope.node.label }}</span>
                </div>
            </template>
        </el-tree>
        <client-only>
            <ContextMenu
                v-model:show="settingShow"
                :options="optionsComponent"
            >
                <ContextMenuItem v-for="(item, index) in treeList" class="hover:opacity-90"  @click="item.cb">
                    <div :key="index" class="text-center">
                        {{ item.title }}
                    </div>
                </ContextMenuItem>
            </ContextMenu>
            <el-dialog
                v-model="visible"
                :title="actionTitle[action]"
                @close="handleDialogClose"
            >
                <div v-if="action === 'rename'">
                    <el-form
                     :model="ruleForm"
                     label-width="auto"
                     style="max-width: 600px"
                     ref="form"
                     :rules="rules"
                     >
                         <el-form-item label="节点名称" prop="name">
                            <el-input
                                v-model="ruleForm.name"
                                style="width: 240px"
                                placeholder="请输入新的名称"
                            />
                         </el-form-item>
                    </el-form>
                </div>
                <div v-if="action === 'move'">
                    <div class="m-4">
                        <p>请选择要移动的位置</p>
                        <el-select
                            v-model="parentNode"
                            placeholder=""
                            style="width: 240px"
                        >
                            <el-option
                                v-for="item in parentNodes"
                                :key="item.key"
                                :label="item.label"
                                :value="item.label"
                            />
                        </el-select>
                    </div>
                </div>
                <div v-if="action === 'delete'">
                    是否删除节点【{{ checkedNode?.label }}】
                </div>
                <template #footer>
                    <div class="dialog-footer">
                        <el-button @click="visible = false">取消</el-button>
                        <el-button type="primary" @click="handleConfirm[action]">
                            确定
                        </el-button>
                    </div>
                </template>
            </el-dialog>
        </client-only>
    </div>    
</template>
<script setup lang='ts'>
    import type { FormInstance, FormRules, valueEquals } from 'element-plus'


    const props = defineProps<{ data: Tree[], icons: string[] }>();
    const emits = defineEmits<{
        (e: 'selectNode', val: any): void
    }>()
    const { $eventBus } = useNuxtApp();

    interface Tree {
        label: string
        children?: Tree[]
        id?: number
    }

    type Action = "add" | "rename" | "move" | "delete";

    const treeData = ref<Tree[]>([]);
    const form = ref<FormInstance>();
    const tree = ref();

    const actionTitle = {
        add: '新增',
        rename: '重命名',
        move: '移动到',
        delete: '删除'
    }

    const action = ref<Action>("rename");
    const settingShow = ref<boolean>(false);
    const visible = ref<boolean>(false);
    const optionsComponent = ref({
        iconFontClass: 'iconfont',
        customClass: 'mx-context-menu-opacity',
        zIndex: 13,
        minWidth: 230,
        x: 500,
        y: 200
    })

    const ruleForm = ref({
        name: ''
    });

    const parentNode = ref<string>('');

    // 树形节点的id
    let node_id = 0;
    // 鼠标右键单击某个树节点时，需要将树节点保存
    let checkedNode:any = null;
    // 存放所有非叶子节点
    const parentNodes = ref<any>([]);
    // 存放初始化数据
    let originData: Tree[] = [];

    // 初始化树组件的数据
    const initTree = (tree: Tree[]) => {
        const res:Tree[] = [];
        if(Array.isArray(tree)){
            for(const node of tree){
                ++node_id;
                const data = { ...node };
                data.id = node_id;
                data.children = initTree(node.children || [] as Tree[]);
                res.push(data);
            }
        }
        return res;
    }

    // 获取所有非叶子节点的数据
    const getAllParentNodes = () => {
        const nodes = tree.value.store.nodesMap;
        console.log('treeData:', treeData.value);
        const res = [];
        for(const key of Object.keys(nodes)){
            if(!nodes[key].isLeaf){
                res.push(nodes[key]);
            }
        }
        return res;
    }

    // 将某一个节点移动到某个父节点中
    const moveTreeNode = (tree: Tree[] = [], child: Tree, parent = '') => {
        const res:Tree[] = [];
        if(Array.isArray(tree)){
            for(const node of tree){
                 if(node.label === child.label){
                    continue;
                 }
                 ++node_id;
                 let data: Tree = { label: '' };
                 data = { ...node };
                 data.id = node_id;
                //  如果找到父节点直接把需要移动的节点放到父节点的children中，并跳过本次遍历
                 if(node.label === parent){
                    const children = [ ...toRaw(node.children || []), toRaw(child) ];
                    child.id = ++node_id;
                    data.children = children;
                    res.push(data);
                    continue;
                 }
                 data.children = moveTreeNode(node.children || [], child, parent);
                 res.push(data);
            }
        }
        return res;
    }

    // 将节点从父元素中删除
    const deleteTreeNode = (tree: Tree[] = [], child: Tree) => {
        const res: Tree[] = [];
        if(Array.isArray(tree)){
            for(const node of tree){
                if(node.label === child.label){
                    continue;
                }
                ++node_id;
                const data = { ...node };
                data.id = node_id;
                data.children = deleteTreeNode(node.children || [] as Tree[], child);
                res.push(data);
            }
        }
        return res;
    }

    const checkNewName = (rule: any, value: any, callback: any) => {
        if(value.replace(/\s/g, '').length === 0){
            callback(new Error('新名称不能为空'));
        }else{
            callback();
        }
    }

    const rules = reactive<FormRules<typeof ruleForm>>({
        name: [{ validator: checkNewName, trigger: 'blur' }]
    })

    const submitForm = (formEl: FormInstance | any) => {
        if (!formEl) return
        formEl.validate((valid: boolean) => {
            if (valid) {
                checkedNode.label = ruleForm.value.name;
                formEl.resetFields();
                visible.value = false;
            } else {
                console.log('error submit!')
                return false
            }
        })
    }

    const handleNodeClick = (scope: any) => {
        emits('selectNode', scope);
    }

    // 显示右键菜单
    const showContextMenu = (obj: any) => {
        const { showMenu, ev, object } = obj;
        settingShow.value = showMenu;
        optionsComponent.value.x = ev.x;
        optionsComponent.value.y = ev.y;
        checkedNode = object;
    }

    // 搜索节点名称
    const treeSearch = () => {

    }

    const handleAction = {
        // 添加树节点
        add(){
            
        },
        // 重命名树节点
        rename(){
            action.value = 'rename';
            visible.value = true;
        },
        // 移动树节点
        move(){
            action.value = 'move';
            visible.value = true;
            parentNodes.value = getAllParentNodes();
        },
        // 删除树节点
        delete(){
            action.value = 'delete';
            visible.value = true;
        }
    }

    const handleConfirm = {
        add(){

        },
        rename(){
            node_id = 0;
            submitForm(form.value);
        },
        move(){
            node_id = 0;
            const newTree = moveTreeNode(originData, checkedNode, parentNode.value);
            originData = newTree;
            console.log('newTree:', newTree);
            treeData.value = originData;
            visible.value = false;
        },
        delete(){
            node_id = 0;
            const newTree = deleteTreeNode(originData, checkedNode);
            originData = newTree;
            treeData.value = originData;
            visible.value = false;
        }
    }

    const handleDialogClose = () => {
        parentNode.value = '';
    }

    const treeList = [
        { title: '新增', cb: handleAction.add },
        { title: '重命名', cb: handleAction.rename },
        { title: '移动', cb: handleAction.move },
        { title: '删除', cb: handleAction.delete }
    ]

    watch(() => props.data, (newVal) => {
        // treeData.value = initTree(newVal);
        treeData.value = newVal;
        originData = newVal;
    })

    onMounted(() => {
        treeData.value = initTree(props.data);
        originData = props.data;
    })
    
    defineExpose({
        showContextMenu,
        getAllParentNodes
    })
</script>
<style scoped>

</style>