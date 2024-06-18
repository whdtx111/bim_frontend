<template>
    <el-scrollbar class="w-full h-full py-2">
        <el-tree
            :data="treeData"
            class="px-3 text-black tree-line"
        >
            <template #default="scope">
                <div
                    :class="['text-black']"
                >
                    <span>{{ scope.node.label }}</span>
                </div>
            </template>
        </el-tree>
    </el-scrollbar>
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';
    import { data } from './config.ts';
    import { list } from '~~/components/resolve/config.js';

    const fetchService = new FetchService();

    const treeData = ref()

    treeData.value = list;
    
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