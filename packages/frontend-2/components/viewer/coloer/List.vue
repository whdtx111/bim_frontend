<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <FormButton text size="xs">着色配置列表</FormButton>
    </template>
    <div class="flex flex-col px-1">
      <el-table
        :data="colorTableData"
        style="width: 100%"
        empty-text="暂无数据"
        size="small"
        :show-overflow-tooltip="true"
        @row-contextmenu="rowContextmenu"
      >
        <el-table-column
          v-for="(item, index) in columns"
          :prop="item.key"
          :width="item.width"
          :label="item.title"
          :key="index"
        />
      </el-table>
    </div>
  </ViewerLayoutPanel>
</template>
<script setup lang="ts">
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { getSnapshot, removeSnapshot } from '~~/lib/auth/services/model'
import ContextMenu from '@imengyu/vue3-context-menu'

const { instance } = useInjectedViewer()
const {
  ui: { colorTableData },
  resources: {
    response: { resourceItems }
  }
} = useInjectedViewerState()
const columns = [
  {
    title: '配置名称',
    key: 'snapshotName',
    dataKey: 'snapshotName',
    width: 80
  },
  {
    title: '上传人',
    key: 'userName',
    dataKey: 'userName',
    width: 70
  },
  {
    title: '上传时间',
    key: 'createTime',
    dataKey: 'createTime',
    width: 120
  }
  // {
  //   title: '节点ID',
  //   key: 'commitId',
  //   dataKey: 'commitId',
  //   width: 90
  // }
]

const getList = async () => {
  let list = [] as any
  for (let index = 0; index < resourceItems.value.length; index++) {
    const resouceID = resourceItems.value[index].versionId as string
    const res = await getSnapshot({ commitId: resouceID })
    list = [...list, ...res]
  }
  colorTableData.value = list
}

// 右键事件
const rowContextmenu = (row: any, column: any, e: any) => {
  const { snapshotUid, snapshotList } = row
  e.preventDefault()
  ContextMenu.showContextMenu({
    closeWhenScroll: false,
    x: e.x,
    y: e.y,
    items: [
      {
        label: '删除',
        onClick: async () => {
          const res = await removeSnapshot({ snapshotUid })
          if (res.code === 200) {
            ElMessage({
              message: '删除成功',
              type: 'success'
            })
            getList()
          } else {
            ElMessage({
              message: res.msg || '删除失败',
              type: 'warning'
            })
          }
        }
      },
      {
        label: '应用配置',
        onClick: () => {
          const groups = snapshotList.map((item: any) => {
            return {
              objectIds: [item.objId],
              color: item.colorValue
            }
          })
          instance.setUserObjectColors(groups)
        }
      }
    ]
  })
}
onMounted(async () => {
  getList()
})
</script>

<style scoped>
@import '~~/assets/css/public.css';

:deep() {
  .cell {
    font-size: 10px;
  }
}
</style>
