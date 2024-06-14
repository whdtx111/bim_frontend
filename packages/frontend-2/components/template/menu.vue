<template>
    <div class="w-full flex-1">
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
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';
    import { data } from './config.ts';

    const fetchService = new FetchService();

    const treeData = ref();
    treeData.value = data;
    
</script>