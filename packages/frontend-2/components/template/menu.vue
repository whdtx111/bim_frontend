<template>
    <div class="h-full">
        <el-scrollbar class="w-full py-2" style="height: calc(100% - 420px);">
            <MineTree 
                :data="treeData"
                node-key="id"
                :default-expanded-keys="[2, 3]"
                :icons="['#icon-a-wenjianjia1', '#icon-folder-open-color', '#icon-biaoqian101', '#icon-biaoqian101']"
                @node-contextmenu="handleContextMenu"
                ref="tree"
                @node-click="handleNodeSelect"
                class="px-3"
                empty-text="暂无数据"
            />
        </el-scrollbar>
        <TemplatePropNew />
    </div>

</template>
<script setup lang="ts">
    // import { FetchService } from '~~/lib/server/fetch/service'
    import { data } from './config.ts';

    // const fetchService = new FetchService();
    const { $eventBus } = useNuxtApp();

    const treeData = ref();

    treeData.value = data;

    const tree = ref();

    const handleContextMenu = (...args: any) => {
        console.log('args:', args);
        const [ev, object, node] = args;

        tree.value && tree.value.showContextMenu({
            showMenu: true,
            ev,
            object
        });
    }

    const handleNodeSelect = (node: any) => {
        const label = node.label || '';
        ($eventBus as any).emit('template-change', { label })
    }
</script>