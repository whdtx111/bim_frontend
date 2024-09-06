<template>
  <div class="h-full">
    <ElScrollbar
      class="w-full py-2"
      style="height: calc(100% - 380px)"
      @contextmenu="onContextMenu($event)"
    >
      <MineTree
        ref="tree"
        node-key="id"
        :default-expanded-keys="[2, 3]"
        :icons="[
          '#icon-wenjianjia-moren',
          '#icon-wenjianjia-moren',
          '#icon-biaoqian101',
          '#icon-biaoqian101'
        ]"
        class="px-3"
        empty-text="暂无数据"
        @node-contextmenu="handleContextMenu"
      />
    </ElScrollbar>
    <TemplatePropNew />
  </div>
</template>
<script setup lang="ts">
// import { FetchService } from '~~/lib/server/fetch/service'
import { data } from './config.ts'

// const fetchService = new FetchService();
const { $eventBus } = useNuxtApp()

const tree = ref()

const onContextMenu = (e: MouseEvent) => {
  //prevent the browser's default menu
  e.preventDefault()
  tree.value &&
    tree.value.showContextMenu({
      showMenu: true,
      ev: e
    })
}

const handleContextMenu = (...args: any) => {
  const [ev, object, node] = args

  tree.value &&
    tree.value.showContextMenu({
      showMenu: true,
      ev,
      object
    })
}
</script>
