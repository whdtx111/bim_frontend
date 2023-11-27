<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <FormButton
        size="xs"
        text
        :icon-left="PlusIcon"
        :disabled="!currentRow"
        @click="setObjectColors"
      >
        应用
      </FormButton>
      <FormButton
        size="xs"
        text
        :color="'secondary'"
        :icon-left="MinusIcon"
        :disabled="!currentRow"
        @click="removeObjectColors"
      >
        删除
      </FormButton>
    </template>
    <div class="flex flex-col px-1">
      <el-table
        :data="colorTableData"
        style="width: 100%"
        empty-text="暂无数据"
        size="small"
        :show-overflow-tooltip="true"
        highlight-current-row
        @row-contextmenu="rowContextmenu"
        @current-change="handleCurrentChange"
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
import { MinusIcon, PlusIcon } from '@heroicons/vue/24/outline'

const { instance } = useInjectedViewer()
const {
  ui: { colorTableData },
  resources: {
    response: { resourceItems }
  }
} = useInjectedViewerState()
const currentRow = ref()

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

const handleCurrentChange = (val: any) => {
  currentRow.value = val
}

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
          removeObjectColors()
        }
      },
      {
        label: '应用配置',
        onClick: () => {
          setObjectColors()
        }
      }
    ]
  })
}
const setObjectColors = () => {
  const { snapshotList } = currentRow.value
  const groups = snapshotList.map((item: any) => {
    return {
      objectIds: [item.objId],
      color: item.colorValue
    }
  })
  instance.setUserObjectColors(groups)
}

const removeObjectColors = async () => {
  const { snapshotUid } = currentRow.value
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
