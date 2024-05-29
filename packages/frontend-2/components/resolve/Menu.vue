<template>
    <div class="page-resolve">
        <div class="page-resolve-tree">
            <div class="page-resolve-header flex flex-row flex-nowrap justify-between">
                <h3>工程分解结构</h3>
                <el-input
                    v-model="resolveName"
                    style="width: 160px"
                    size="small"
                    placeholder="按分项名称搜索"
                    suffix-icon="Search"
                />
                <span class="cursor-pointer page-resolve-search" @click="handleMenuDialog">
                    <i class="iconfont icon-tianjia"></i>
                    新建
                </span>
            </div>
            <!-- <h3 class="page-resolve-header">ZK60+568.92-ZK61+017.08</h3> -->
            <!-- <MineTree
             :data="treeData"
             node-key="id"
             :default-expanded-keys="[2, 3]"
             :icons="['icon-24gl-folderOpen', 'icon-24gl-folder', 'icon-24gl-folderOpen', 'icon-24gl-folder']"
             style="padding: 0 10px;max-height: calc(100% - 80px);margin-top: 5px;"
             empty-text="暂无数据，请点击上方新建按钮"
             >
            </MineTree> -->
            <el-scrollbar style="max-height: calc(100% - 50px);">
                <el-tree
                    :data="treeData"
                    ref="tree"
                    node-key="id"
                    empty-text="暂无数据，请点击上方新建按钮"
                    style="padding: 0 10px;margin-top: 5px;"
                    @node-click="handleNodeClick"
                    >
                    <template #default="scope">
                        <div
                            :class="['page-mine-tree-text', 'text-black', scope.node.isLeaf ? 'pl-4' : '']"
                        >
                            <i class="iconfont icon-24gl-folderOpen" v-if="scope.node.level === 1 && scope.node.expanded"></i>
                            <i class="iconfont icon-24gl-folder" v-if="scope.node.level === 1 && !scope.node.expanded"></i>
                            <i class="iconfont icon-24gl-folderOpen" v-if="scope.node.level === 2 && scope.node.expanded"></i>
                            <i class="iconfont icon-24gl-folder" v-if="scope.node.level === 2 && !scope.node.expanded"></i>
                            {{ scope.node.label }}
                        </div>
                    </template>
                </el-tree>
            </el-scrollbar>
        </div>
    </div>
    <DialogMenuDialog
      v-if="showMenuDialog"
      ref="menuDialog"
      v-model:menuVisible="showMenuDialog"
      @tree-change="treeChange"
    />
</template>
<script setup lang="ts">
    import { data } from './config';

    const { $eventBus } = useNuxtApp();
    const wbsContext = useWbsContext().value;

    const resolveName = ref<string>('');

    const treeData = ref();

    const menuDialog = ref();

    const showMenuDialog = ref<boolean>(false);

    const handleMenuDialog = () => {
        showMenuDialog.value = true;
    }

    const handleNodeClick = (...scope: any) => {
        const node = scope[1];
        if(!node.isLeaf || !node.data.name){
            return;
        }
        const name = node.data.name;
        wbsContext.menu_id = node.parent.data.id;
        wbsContext.list_id = node.data.name;
        wbsContext.list_name = node.data.label;
        console.log('node:', node, 'parent:', node.data.label);
        ($eventBus as any).emit('getList', [name, node.data.label]);
    }
    
    const treeChange = (menu = [], menuName = '') => {
        treeData.value = [
            {
                label: menuName,
                children: [...menu, ...menu]
            }
        ];
    }

    onMounted(() => {
        // treeData.value = data;
    })
</script>
<style>
    .page-resolve{
        width: 385px;
        flex-shrink: 0;
        /* height: 910px; */
        background-color: #eaeef3;
        &-header{
            padding: 10px 15px 0;
            .page-resolve-search{
                font-family: 'PingFang Semibold';
                font-weight: 600;
                font-size: 16px;
                color: #000;
            }
        }
        &-tree{
            height: 100%;
            background-color: #fff;
            h3{
                font-family: 'PingFang Semibold';
                font-weight: 600;
                font-size: 16px;
                color: #000;
            }
        }
    }
</style>