<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="clearfix">
        <span>过滤器</span>
      </div>
    </template>

    <ViewerFiltersModelFilterMain ref="modelFilterMainRef" />
    <div class="collbutton">
      <ElButton @click="resetAll" type="primary" link>重置</ElButton>
      <ElButton type="primary" @click="saveCollection" plain>存为选择集</ElButton>
      <ElButton @click="getObjectIds" type="primary">选中构件</ElButton>
    </div>
  </ViewerLayoutPanel>
</template>

<script setup lang="ts">
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { FetchService } from '~~/lib/server/fetch/service'
import { debounce } from 'lodash-es'

const fetchService = new FetchService()
const {
  viewer: { instance },
  ui: {
    filters: { selectedObjects },
    treeData,
    treeNodeDict,
    revitData
  },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()
const route = useRoute()
import { useAppStore } from '~~/lib/core/helpers/pinia'
const appStore = useAppStore()

const modelFilterMainRef = ref()

const streamId = computed(() => route.params.id as string)
const commitId = resourceItems.value.map((item: any, index: number) => {
  return resourceItems.value[index].versionId as string
})

//筛选过后的objectids
const filteredObjectIds = ref([])
//根据所选的category family type的范围和筛选条件 请求后端拿到elementIds
const getObjectIds = () => {
  const elementIdList = modelFilterMainRef.value.elementIdList
  const conditionList = modelFilterMainRef.value.conditionList
  const param = {
    commitId,
    streamId: streamId.value,
    elementIds: elementIdList,
    conditions: conditionList
  }
  if (!elementIdList || elementIdList.length < 1)
    return ElMessage({
      type: 'warning',
      message: '请选择分类'
    })
  //   if (!conditionList || conditionList.length < 1)
  //     return ElMessage({
  //       type: 'warning',
  //       message: '请选择筛选条件'
  //     })
  const _res = conditionList.find((item: any) => {
    if (!item.param || item.param === '') {
      ElMessage({
        type: 'warning',
        message: '请选择属性'
      })
      return true
    }
    if (!item.type || item.type === '') {
      ElMessage({
        type: 'warning',
        message: '请选择关系'
      })
      return true
    }
    if (!item.value || item.value === '') {
      ElMessage({
        type: 'warning',
        message: '请输入属性值'
      })
      return true
    }
  })
  if (_res) return
  return new Promise((resolve, reject) => {
    fetchService.post('/bff/psql/filterFromParam', param).then((res: any) => {
      // resolve(res);
      if (res.code === 200) {
        filteredObjectIds.value = res.data.map((item: any) => item.elementId)
        setFilterObjectColor(res.data)
        console.log(res.data)
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}

//把elementIds转换成objectIds 再着色
const setFilterObjectColor = (res: any[]) => {
  const objectIds = res.map((item: any) => {
    return revitData.value.revitId2Id[item.elementId]
  })
  //   console.log(objectId)
  //   const groups = [{ objectIds: objectId, color: '#0000ff', alpha: 1 }]
  //   instance.selection.setUserObjectColors(groups)

  instance.selection.removeSelection()
  instance.selection.selectObjects(objectIds)
}

const resetAll = () => {
  modelFilterMainRef.value.resetAll()
}

//存为选择集
const saveCollection = () => {
  const elementIdList = filteredObjectIds.value
  const conditionList = modelFilterMainRef.value.conditionList
  const selectIds = modelFilterMainRef.value.checkedNodes.map((item: any) => {
    return item.id as string
  })

  const param = {
    commitIds: commitId,
    streamId: streamId.value,
    elementIds: elementIdList,
    conditions: conditionList,
    modifyUser: 'admin',
    name: '',
    color: '',
    selectIds
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/sp/objects/addSelector.do', param).then((res: any) => {
      if (res.code === 200) {
        ElMessage.success('保存成功')
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}
</script>

<style scoped lang="scss">
@import '~~/assets/css/public.css';

:deep() {
  .cell {
    font-size: 10px;
  }

  .el-checkbox__label {
    width: 215px;
    overflow: hidden;
    -o-text-overflow: ellipsis;
    text-overflow: ellipsis;
    white-space: nowrap;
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
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: flex-end;
  padding: 15px 20px 15px 15px;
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
