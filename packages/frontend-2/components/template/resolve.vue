<template>
    <div class="w-full h-full overflow-hidden">
        <div v-if="!treeData.length" class="w-full h-full">
            <el-empty description="还没有关联WBS" class="mt-40">
                <template #image>
                    <img src="~~/assets/images/empty-box.png" alt="">
                </template>
            </el-empty>
        </div>
        <el-scrollbar class="w-full h-full py-2" v-else>
            <el-tree
                :data="treeData"
                class="px-3 text-black tree-line"
                node-key="id"
                @node-click="handleNodeClick"
                :default-expanded-keys="[0]"
                empty-text="暂无数据"
            >
                <template #default="scope">
                    <div
                        :class="['text-black', 'w-[160px]', 'truncate']"
                        :title="scope.node.label"
                    >
                        <span>{{ scope.node.label }}</span>
                    </div>
                </template>
            </el-tree>
        </el-scrollbar>
    </div>
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';

    const emit = defineEmits<{
        (e: 'part-collapse'): void
    }>();

    let isNodeClick = false;

    const fetchService = new FetchService();
    const { $eventBus } = useNuxtApp();

    const treeData = ref([])

    let allFamilyNodes: any = [];
    
    const getAllFamilyNodes = (arr: any = []) => {
        if(Array.isArray(arr)){
            for(const item of arr){
                if(item.classify === 'family'){
                    allFamilyNodes.push(item);
                }
                getAllFamilyNodes(item.children);
            }
        }
    }

    const handleNodeClick = (...data: any) => {
        if(!isNodeClick){
            isNodeClick = true;
            emit('part-collapse');
        }
        nextTick(() => {
            getAllFamilyNodes([toRaw(data[0])]);
            console.log('allFamilyNodes:', allFamilyNodes);
            ($eventBus as any).emit('partTree-change', allFamilyNodes)
            allFamilyNodes = [];
        })
    }

    onMounted(() => {
        ($eventBus as any).on('wbs-bind', (data: any) => {
            treeData.value = data;
        })
    });
    
</script>
<style lang="scss" scoped>
.tree-line{
    :deep(){
        .el-tree-node {
            position: relative;
            padding-left: 16px; // 缩进量
        }
        .el-tree-node__children {
            padding-left: 16px; // 缩进量
        }
        .el-tree-node__content{
            padding-left: 0!important;
        }
        .is-current > .el-tree-node__content{
            background-color: #ecf5ff;
            span{
                color: #157dec;
            }
        }
        // 竖线
        .el-tree-node::before {
            content: "";
            height: 100%;
            width: 1px;
            position: absolute;
            left: -3px;
            top: -26px;
            border-width: 1px;
            border-left: 1px dotted #eaecf0;
        }
        // 当前层最后一个节点的竖线高度固定
        .el-tree-node:last-child::before {
            height: 38px; // 可以自己调节到合适数值
        }
        
        // 横线
        .el-tree-node::after {
            content: "";
            width: 24px;
            position: absolute;
            left: -3px;
            top: 12px;
            border-width: 1px;
            border-top: 1px dotted #eaecf0;
        }
        
        // 去掉最顶层的虚线，放最下面样式才不会被上面的覆盖了
        & > .el-tree-node::after {
            border-top: none;
            border-bottom: none;
        }
        & > .el-tree-node::before {
            border-left: none;
            border-right: none;
        }

        i.is-leaf{
            padding: 6px 0;
        }
            
        // 展开关闭的icon
        .el-tree-node__expand-icon{
            font-size: 16px;
            // 叶子节点（无子节点）
            &.is-leaf{
                color: transparent;
            // display: none; // 也可以去掉
            }
        }
    }
}
</style>