<template>
    <div class="page-mine-tree">
        <slot name="header"></slot>
        <el-tree
            style="max-width: 600px"
            :data="treeData"
            ref="tree"
            v-bind="$attrs"
        >
            <template #default="scope">
                <span class="page-mine-tree-text">
                    <i :class="['iconfont', icons[0]]" v-if="scope.node.level === 1 && scope.node.expanded"></i>
                    <i :class="['iconfont', icons[1]]" v-if="scope.node.level === 1 && !scope.node.expanded"></i>
                    <i :class="['iconfont', icons[2]]" v-if="scope.node.level === 2 && scope.node.expanded"></i>
                    <i :class="['iconfont', icons[3]]" v-if="scope.node.level === 2 && !scope.node.expanded"></i>
                    {{ scope.node.label }}
                </span>
            </template>
        </el-tree>
    </div>    
</template>
<script setup lang='ts'>
    interface Tree {
        label: string
        children?: Tree[]
        id?: number
    }

    const props = defineProps<{ data: Tree[], icons: string[] }>();

    const treeData = ref<Tree[]>([]);

    let id = 0;

    const dfs = (tree: Tree[]) => {
        const res:Tree[] = [];
        if(Array.isArray(tree)){
            for(const item of tree){
                ++id;
                const data = { ...item };
                data.id = id;
                data.children = dfs(item.children || []);
                res.push(data);
            }
        }
        return res;
    }

    onMounted(() => {
        treeData.value = dfs(props.data);
    })
</script>
<style scoped>
    .page-mine{
        &-tree{
            /* height: 450px; */
            height: 100%;
            background-color: #fff;
            margin: 5px;
            padding: 10px 15px;
            overflow-y: scroll;
            &-text{
                color: #000;
                font-family: 'PingFang Regular';
            }
        }
    }
</style>