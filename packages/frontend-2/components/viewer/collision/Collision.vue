<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="clearfix">
        <span>碰撞检测</span>
      </div>
    </template>
    <div class="form-con">
      <div class="title">
        <el-icon :size="20" class="left">
          <Filter />
        </el-icon>
        <div>筛选</div>
      </div>
      <el-form
        style="max-width: 600px"
        :model="ruleForm"
        label-width="auto"
        class="demo-ruleForm"
      >
        <el-form-item label="模型选择" prop="model">
          <el-select multiple v-model="ruleForm.modle" placeholder="模型">
            <el-option label="one" value="shanghai" />
            <el-option label="two" value="beijing" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型筛选" prop="type">
          <el-select multiple v-model="ruleForm.modle" placeholder="Category">
            <el-option label="one" value="shanghai" />
            <el-option label="two" value="beijing" />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="title">
        <el-icon :size="20" class="left">
          <List />
        </el-icon>
        <div>筛选</div>
      </div>
    </div>
    <div class="flex flex-col px-1">
      <el-table
        :data="colorTableData"
        style="width: 100%"
        empty-text="暂无数据"
        size="small"
        :show-overflow-tooltip="true"
        highlight-current-row
        @current-change="handleCurrentChange"
      ></el-table>
    </div>
  </ViewerLayoutPanel>
</template>
<script setup lang="ts">
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { getSnapshot, removeSnapshot } from '~~/lib/auth/services/model'
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
import { useInjectedViewerRequestedResources } from '~~/lib/viewer/composables/setup'

const { items } = useInjectedViewerRequestedResources()
console.log(items)
const { instance } = useInjectedViewer()
const worldTree = instance.getWorldTree()
console.log(worldTree)
const {
  ui: { colorTableData, columnColor }
  // resources: {
  //   response: { resourceItems }
  // }
} = useInjectedViewerState()

const { project, resourceItems } = useInjectedViewerLoadedResources()

console.log(resourceItems)
console.log(project.value?.id)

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

const setObjectColors = () => {
  const { colorData, modelData } = currentRow.value
  const snapshotList = JSON.parse(colorData)
  const modelDataList = JSON.parse(modelData)
  // 设置位置快照
  instance.selection.setObjectPosition(modelDataList)
  // 设置颜色快照
  instance.selection.setUserObjectColors(snapshotList)
}

const removeObjectColors = async () => {
  const { id } = currentRow.value
  const res = await removeSnapshot({ ids: id })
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

// 重置
const resetObjectColors = () => {
  instance.selection.resetColor()
  instance.selection.clearChangedColorObj()
  columnColor.value = []
}

onMounted(async () => {
  getList()
})
//
interface RuleForm {
  modle: any[]
  type: any[]
  modelName: string | undefined
}
const ruleForm = reactive<RuleForm>({
  modle: [],
  type: [],
  modelName: project.value?.name
})
</script>

<style scoped lang="scss">
@import '~~/assets/css/public.css';

:deep() {
  .cell {
    font-size: 10px;
  }
}
.form-con {
  padding: 15px 20px;
}
.title {
  display: flex;
  align-items: center;
  font-size: 13px;
  .left {
    margin-right: 6px;
  }
  padding-bottom: 10px;
  margin-bottom: 15px;
  border-bottom: 1px solid var(--el-border-color);
}
</style>
