<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="clearfix">
        <span>过滤器</span>
      </div>
    </template>
    <div class="seg-filter">
      <ElSegmented v-model="segmentedValue" :options="segOptions" block size="large" />
    </div>
    <div class="flex flex-col px-1">
      <ElScrollbar height="250px">
        <ElCheckboxGroup v-model="checkedNodes" class="model-checkbox-group">
          <ElCheckbox
            v-for="cname in siteNodes"
            :key="cname"
            :label="cname"
            :value="cname"
          >
            {{ cname }}
          </ElCheckbox>
        </ElCheckboxGroup>
      </ElScrollbar>
    </div>
    <div class="collbutton">
      <ElButton type="primary">开始检测</ElButton>
    </div>
  </ViewerLayoutPanel>
</template>
<script setup lang="ts">
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
import { ProjectLatestModelsQuery } from '~~/lib/common/generated/gql/graphql'
import { useQuery } from '@vue/apollo-composable'
import { latestModelsQuery } from '~~/lib/projects/graphql/queries'
import { TreeNode } from '@speckle/viewer'
import { NodeRenderView } from '@speckle/viewer'
import { SpeckleType } from '@speckle/viewer'
import { MathUtils } from 'three'
import { ElSegmented } from 'element-plus'

const segOptions = [
  {
    label: '1',
    value: '1',
    disabled: false
  },
  {
    label: '2',
    value: '2',
    disabled: false
  },
  {
    label: '3',
    value: '3',
    disabled: false
  }
]
const segmentedValue = ref('1')
const checkedNodes = ref([])
const siteNodes = ref<string[]>([])

const { instance } = useInjectedViewer()
const worldTree = instance.getWorldTree()
const renderTree = worldTree.getRenderTree()
const render = instance.getRenderer()
const meshNodes = worldTree.findAll((node: TreeNode) => {
  return node.model.renderView?.speckleType === SpeckleType.Mesh
})
const name_objid = new Map()
worldTree.walk((node: TreeNode) => {
  if (
    node.model.renderView?.speckleType === SpeckleType.Mesh &&
    node.model.raw?.renderMaterial?.name
  ) {
    const typeName = node.model.raw?.renderMaterial?.name
    if (name_objid.has(typeName)) {
      name_objid.get(typeName).push(node.model.id)
    } else {
      name_objid.set(typeName, [node.model.id])
    }
  }
  return node.model.raw?.renderMaterial?.name
})
siteNodes.value = [...name_objid.keys()]

watch([segmentedValue, checkedNodes], ([segv, cdn], [prevsegv, prevcdn]) => {
  console.log(checkedNodes.value)
  console.log(cdn)
  //   if (checkedNodes.value.length === 0) {
  //     segOptions[1].disabled = true
  //     segOptions[2].disabled = true
  //   } else {
  //     segOptions[1].disabled = false
  //     segOptions[2].disabled = false
  //   }
  switch (segv) {
    case '1':
      siteNodes.value = [...name_objid.keys()]
      break
    case '2':
      siteNodes.value = ['1', '1', '1', '1', '1', '1']
      break
    case '3':
      siteNodes.value = [...name_objid.keys()]
      break

    default:
      break
  }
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
  padding: 15px 20px 0px;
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
.px-1 {
  padding-left: 15px;
  padding-right: 15px;
}
.collbutton {
  padding: 7px 16px 7px 197px;
}
.seg-filter {
  padding: 5px 0px 0px;
}
.seg-filter .el-segmented {
  --el-segmented-item-selected-color: var(--el-text-color-primary);
  --el-segmented-item-selected-bg-color: #ffffff;
  --el-border-radius-base: 10px;
}

.model-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  max-width: 100%;
  //   max-height: 250px;
  //   overflow: overlay;
}

.model-checkbox-group .el-checkbox {
  width: 100%;
  margin-top: 5px;
}
</style>
