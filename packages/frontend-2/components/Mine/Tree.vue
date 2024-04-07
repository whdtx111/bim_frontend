<template>
  <div class="page-mine-tree select-none">
    <slot name="header"></slot>
    <ElTree ref="tree" style="max-width: 600px" :data="treeData" v-bind="$attrs">
      <template #default="scope">
        <span class="page-mine-tree-text">
          <i
            v-if="scope.node.level === 1 && scope.node.expanded"
            :class="['iconfont', icons[0]]"
          ></i>
          <i
            v-if="scope.node.level === 1 && !scope.node.expanded"
            :class="['iconfont', icons[1]]"
          ></i>
          <i
            v-if="scope.node.level === 2 && scope.node.expanded"
            :class="['iconfont', icons[2]]"
          ></i>
          <i
            v-if="scope.node.level === 2 && !scope.node.expanded"
            :class="['iconfont', icons[3]]"
          ></i>
          {{ scope.node.label }}
        </span>
      </template>
    </ElTree>
  </div>
</template>
<script setup lang="ts">
interface Tree {
  label: string
  children?: Tree[]
  id?: number
}

const props = defineProps<{ data: Tree[]; icons: string[] }>()

const treeData = ref<Tree[]>([])

let id = 0

const dfs = (tree: Tree[]) => {
  const res: Tree[] = []
  if (Array.isArray(tree)) {
    for (const item of tree) {
      ++id
      const data = { ...item }
      data.id = id
      data.children = dfs(item.children || [])
      res.push(data)
    }
  }
  return res
}

onMounted(() => {
  treeData.value = dfs(props.data)
})
</script>
<style scoped>
.page-mine {
  &-tree {
    /* height: 450px; */
    height: 100%;
    background-color: #fff;
    margin: 5px;
    padding: 10px 15px;
    overflow-y: scroll;
    &-text {
      color: #000;
      font-family: 'PingFang Regular';
    }
  }
}
</style>
