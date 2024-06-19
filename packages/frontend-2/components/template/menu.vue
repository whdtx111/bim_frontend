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
                @selectNode="handleNodeSelect"
                class="px-3"
            />
        </el-scrollbar>
        <TemplatePropNew />
    </div>

</template>
<script setup lang="ts">
    // import { FetchService } from '~~/lib/server/fetch/service'
    import { data } from './config.ts';

    // const fetchService = new FetchService();

    const treeData = ref()

    treeData.value = data;
    
</script>