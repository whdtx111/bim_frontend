<template>
    <el-scrollbar class="w-full h-full py-2">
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
</template>
<script setup lang="ts">
    import { FetchService } from '~~/lib/server/fetch/service';
    import { data } from './config.ts';

    const fetchService = new FetchService();

    const treeData = ref();

    const templateInfo = ref({
        position: '-',
        content: '',
        template: '',
        name: '-',
        editor: '-'
    })

    treeData.value = data;
    
</script>
<style scoped lang="scss">
    .page-template{
        :deep(){
            .el-tree{
                overflow: auto;
            }
            .el-divider--horizontal{
                margin: 0;
            }
            .el-scrollbar{
                // height: initial;
            }
        }
        &-attr{
            border-top: 1px solid #eaecf0;
        }
    }
</style>