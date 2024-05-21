<template>
    <div class="page-resolve">
        <div class="page-resolve-list flex flex-col flex-nowrap mx-2">
            <div class="flex flex-row flex-nowrap justify-between py-2">
                <h3>部位列表</h3>
                <el-input
                    v-model="listName"
                    style="width: 160px"
                    size="small"
                    placeholder="搜索"
                    suffix-icon="Search"
                />
                <span class="cursor-pointer hover:text-primary" @click="handlePartShow">
                    <i class="iconfont icon-tianjia align-middle"></i>
                    <span style="font-size: 12px;"> 新增</span>
                </span>
                <span class="cursor-pointer hover:text-primary">
                    <i class="iconfont icon-piliangbianji align-middle"></i>
                    <span style="font-size: 12px;"> 批量编辑</span>
                </span>
            </div>
            <p class="px-2 cursor-pointer hover:text-primary bg-white">
                <i class="iconfont icon-chakan" style="font-size: 20px;"></i>
                <span style="font-size: 12px;" class="align-text-top"> 查看明细部位</span>
            </p>
            <el-tree
                :data="treeData"
                ref="tree"
                node-key="id"
                empty-text="请选择部位"
                style="padding: 0 10px;border-top: 1px solid #d4d4d4;font-family: 'PingFang Regular';"
                class="overflow-y-scroll px-2 flex-1"
                :default-expand-all="true"
            >
                <template #default="scope">
                    <div
                        :class="['page-mine-tree-text', 'text-black', scope.node.isLeaf ? 'pl-4' : '']"
                        @click="handleNodeClick(scope)"
                    >
                        <i class="iconfont icon-biaoqian101" v-if="scope.node.level === 1 && scope.node.expanded"></i>
                        <i class="iconfont icon-biaoqian101" v-if="scope.node.level === 1 && !scope.node.expanded"></i>
                        <i class="iconfont icon-jia" v-if="scope.node.level === 2 && scope.node.expanded"></i>
                        <i class="iconfont icon-jian" v-if="scope.node.level === 2 && !scope.node.expanded"></i>
                        {{ scope.node.label }}
                    </div>
                </template>
            </el-tree>
            <!-- <MineTree
             :data="treeData"
             node-key="id"
             :default-expanded-keys="[1]"
             :icons="['icon-biaoqian101', 'icon-biaoqian101', 'icon-jian', 'icon-jia']"
             class="page-resolve-tree px-2"
             empty-text="请选择部位"
             >
                <template #header>
                    <p class="px-2 cursor-pointer hover:text-primary">
                        <i class="iconfont icon-chakan" style="font-size: 20px;vertical-align: middle;"></i>
                        <span style="font-size: 12px;"> 查看明细部位</span>
                    </p>
                </template>
            </MineTree> -->
            <div class="page-resolve-edit">
                <div class="page-resolve-edit-header flex flex-row flex-nowrap justify-between items-center p-2">
                    <h3>分部分项属性编辑器</h3>
                    <p>
                        <span class="cursor-pointer hover:text-primary" @click="handleDictShow">
                            <i class="iconfont icon-tianjia align-middle"></i>
                            <span> 新增属性</span>
                        </span>
                        <span class="pl-2 cursor-pointer hover:text-primary">
                            <i class="iconfont icon-shanchu align-middle"></i>
                            <span> 删除属性</span>
                        </span>
                    </p>
                </div>
                <div class="page-resolve-edit-input p-1">
                    <span>选择算量模型</span>
                    <el-input v-model="model" style="width: 240px;margin-left: 10px;" placeholder="" />
                </div>
                <el-table
                 :data="tableData" 
                 class="page-resolve-table" 
                 style="max-height: 220px;overflow-y:scroll;width: 100%;"
                 empty-text="请选择部位并新增属性"
                 >
                    <el-table-column label="序" prop="id" width="60">
                        <template #header>
                            <span class="page-resolve-table-header">序</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.id }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="属性名称" prop="name" width="80">
                        <template #header>
                            <span class="page-resolve-table-header">属性名称</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.name }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="属性编辑" prop="edit" width="80">
                        <template #header>
                            <span class="page-resolve-table-header">属性编辑</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column" @click="handleEdit(scope)">
                                <i class="iconfont icon-bianji1 cursor-pointer"></i>
                            </span>
                        </template>
                    </el-table-column>
                    <el-table-column label="单位" prop="unit" width="60">
                        <template #header>
                            <span class="page-resolve-table-header">单位</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.unit }}</span>
                        </template>                        
                    </el-table-column>
                    <el-table-column label="附" prop="desc" width="60">
                        <template #header>
                            <span class="page-resolve-table-header">附</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.desc }}</span>
                        </template>                        
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>
    <DialogPropdictDialog
      v-if="showPropdictDialog"
      ref="propDictDialog"
      v-model:propdictVisible="showPropdictDialog"
      @add-item="handleTableAdd"
    />
    <DialogPartDialog
      v-if="showPartDialog"
      ref="partDialog"
      v-model:partVisible="showPartDialog"
      @add-item="handleNodeAdd"
    />
</template>
<script setup lang="ts">
    import { list } from './config';

    const { $eventBus } = useNuxtApp();

    const menuWbs = useWbsContext().value;

    const listName = ref<string>('');
    const model = ref<string>('');
    const activeRow = ref<number>(-1);
    const isEdit = ref<boolean>(false);
    const showPropdictDialog = ref<boolean>(false);
    const showPartDialog = ref<boolean>(false);
    const dialogVisible = ref<boolean>(false);
    const treeData = ref();
    const propDictDialog = ref();
    const partDialog = ref();

    const tableData: any = ref([]);

    const handleEdit = (scope: any) => {
        console.log('scope:', scope);
    }

    const handleNodeClick = (scope: any) => {
        const node = scope.node;
        if(!node.isLeaf){
            return;
        }
        console.log('scope:', scope);
        menuWbs.child_id = scope.node.data.id;
        const { list_id, child_id } = menuWbs;
        tableData.value = menuWbs.list[list_id][child_id].props;
    }

    const handleDictShow = () => {
        showPropdictDialog.value = true;
        console.log('menu_id:', menuWbs.menu_id, 'list_id:', menuWbs.list_id);
    }

    const handlePartShow = () => {
        showPartDialog.value = true;
    }

    const handleTableAdd = (item = {}) => {
        console.log('item:', item);
        const { list_id = '', child_id = 0 } = menuWbs;
        menuWbs.list[list_id][child_id].props.push({ ...item, list_id, child_id });
        tableData.value = menuWbs.list[list_id][child_id].props;
    }

    // 属性新增
    const handleNodeAdd = (item = {}) => {
        console.log('node:', item, 'menuWbs:', menuWbs);
        const { list_id = '', child_id = 0, menu_id = 0 } = menuWbs;
        const props = menuWbs.list[list_id];
        let len = props.length - 1 >= 0 ? props.length - 1 : 0;
        const last = props[len] || { label: item.name, props: [], id: 0 };
        console.log('last:', last, 'props:', props, 'child:', menuWbs.list[list_id]);
        menuWbs.list[list_id].push({ label: item.name, props: [], id: (last.id || 0) + 1 })
        treeData.value = [
            {   
                label: menuWbs.list_name,
                children: menuWbs.list[list_id]
            }
        ];
    }

    onMounted(() => {
        // treeData.value = list;
        ($eventBus as any).on('getList', (arr: string[] = []) => {
            treeData.value = [
                {
                    label: arr[1],
                    children: (menuWbs.list[arr[0]] as any)
                }
            ]
        })
    })

</script>
<style scoped>
    .page-resolve{
        &-list{
            height: 100%;
        }
        &-edit{
            height: 300px;
            background-color: #fff;
            margin: 5px 0;
            color: #000;
            font-family: 'PingFang Regular';
            h3{
                font-family: 'PingFang Semibold';
            }
            p{
                font-size: 12px;
            }
            &-input{
                border: 1px solid #d4d4d4;
                border-left: none;
                border-right: none;
                span{
                    font-size: 14px;
                }
            }
        }
        &-table{
            :deep(.el-table__header){
                .cell{
                    font-family: 'PingFang Light';
                    color: #000;
                    text-align: center;
                }
            }
            :deep(.el-table__body){
                .cell{
                    font-family: 'PingFang Light';
                    color: #000;
                    text-align: center;
                }
            }
        }
        &-tree{
            :deep(.el-tree-node__content){
                .el-tree-node__expand-icon{
                    display: none;
                }
            }
        }
    }
</style>