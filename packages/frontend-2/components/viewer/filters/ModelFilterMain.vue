<template>
  <div class="seg-filter">
    <ElSegmented v-model="segmentedValue" :options="segOptions" block size="large" />
  </div>
  <div class="flex flex-col px-1">
    <ElScrollbar height="250px">
      <ElCheckboxGroup v-model="checkedNodes" class="model-checkbox-group">
        <ElCheckbox
          v-for="item in siteNodes"
          :key="item"
          :label="item"
          :value="item"
          class="truncate"
        >
          {{ item.label }}
        </ElCheckbox>
      </ElCheckboxGroup>
    </ElScrollbar>
  </div>
  <div
    class="w-auto"
    style="background-color: #eaecf0; height: 1px; margin-bottom: 9px"
  ></div>
  <div class="flex flex-col px-1">
    <div class="flex flex-row justify-between items-center">
      <div class="" style="font-size: 10px; color: #475467">自定义筛选条件</div>
      <div class="flex flex-row justify-center items-center">
        <ElButton
          icon="CirclePlus"
          type="primary"
          link
          size="default"
          @click="addFilterCriteria"
        >
          <div style="font-size: 12px; color: #475467">添加条件</div>
        </ElButton>
      </div>
    </div>
    <ElScrollbar height="150px">
      <div
        v-for="(item, index) in conditionList"
        :key="index"
        class="flex flex-row"
        style="margin-top: 9px"
      >
        <ElSelect
          v-model="item.param"
          class="mr-2"
          placeholder="属性"
          :teleported="true"
          :disabled="attributeList.length < 1"
        >
          <ElOption
            v-for="(attribute, attributeListIndex) in attributeList"
            :key="attributeListIndex"
            :label="attribute.name"
            :value="attribute.value"
          />
        </ElSelect>
        <ElSelect
          v-model="item.type"
          class="mr-2"
          placeholder="关系"
          :teleported="true"
        >
          <ElOption label="包含" value="包含" />
          <ElOption label="不包含" value="不包含" />
          <ElOption label="等于" value="等于" />
          <ElOption label="不等于" value="不等于" />
        </ElSelect>
        <ElInput
          v-model="item.value"
          class="mr-2"
          style="width: 100%"
          placeholder="属性值"
        />
        <ElButton
          icon="Remove"
          type="primary"
          link
          size="default"
          @click="removeFilterCriteria(index)"
        ></ElButton>
      </div>
    </ElScrollbar>
  </div>
</template>
<script setup lang="ts">
import { ElSegmented } from 'element-plus'
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { FetchService } from '~~/lib/server/fetch/service'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { debounce } from 'lodash-es'

const appStore = useAppStore()
const fetchService = new FetchService()
const route = useRoute()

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

const categoryList = ref<any>([])
const familyList = ref<any>([])
const typeList = ref<any>([])
categoryList.value = treeData.value[0].children
const segOptions = [
  {
    label: '1级',
    value: '1',
    disabled: false
  },
  {
    label: '2级',
    value: '2',
    disabled: false
  },
  {
    label: '3级',
    value: '3',
    disabled: false
  }
]
const checkedNodes = ref<any>([])
const siteNodes = ref<any>([])
const segmentedValue = ref('1')

//table栏切换逻辑
watch(segmentedValue, (val) => {
  switch (val) {
    case '1':
      //category
      siteNodes.value = categoryList.value
      break
    case '2':
      //family
      familyList.value = []
      categoryList.value?.forEach((categoryItem: any) => {
        if (checkedNodes.value.includes(categoryItem)) {
          familyList.value = [...familyList.value, ...categoryItem.children]
        }
      })
      siteNodes.value = familyList.value
      break
    case '3':
      //type
      typeList.value = []
      familyList.value?.forEach((familyItem: any) => {
        if (checkedNodes.value.includes(familyItem)) {
          typeList.value = [...typeList.value, ...familyItem.children]
        }
      })
      siteNodes.value = typeList.value
      break
  }
})
siteNodes.value = categoryList.value

const attributeList = ref<any>([])
const elementIdList = ref<string[]>([])

//筛选条件
const conditionList = ref<any>([])
const addFilterCriteria = () => {
  conditionList.value.push({
    param: '',
    type: '',
    value: ''
  })
}
addFilterCriteria()

const removeFilterCriteria = (index: number) => {
  conditionList.value.splice(index, 1)
}

const resetAll = () => {
  segmentedValue.value = '1'
  checkedNodes.value = []
  conditionList.value = []
  attributeList.value = []
  addFilterCriteria()
}
const setData = (data: any) => {
  if (!data) return
  const categoryNodeList = categoryList.value.filter(
    (item: any) => data.selectIds.includes(item.id) as boolean
  )

  let categoryChild: any[] = []
  categoryNodeList.forEach((item: any) => {
    categoryChild = [...categoryChild, ...item.children]
  })
  const familyNodeList = categoryChild.filter(
    (item: any) => data.selectIds.includes(item.id) as boolean
  )

  let familyChild: any[] = []
  familyNodeList.forEach((item: any) => {
    familyChild = [...familyChild, ...item.children]
  })
  const typeNodeList = familyChild.filter(
    (item: any) => data.selectIds.includes(item.id) as boolean
  )

  const selectNodes = [...categoryNodeList, ...familyNodeList, ...typeNodeList]
  checkedNodes.value = selectNodes

  console.log(typeNodeList)

  typeNodeList.forEach((item: any) => {
    item.children.forEach((obj: any) => {
      if (obj.label) elementIdList.value.push(obj.label)
    })
  })
  elementIdList.value = Array.from(new Set(elementIdList.value))

  data.conditions.forEach((item: any, index: number) => {
    if (index === 0) {
      conditionList.value[0] = item
    } else {
      conditionList.value.push(item)
    }
  })
}

defineExpose({
  elementIdList,
  conditionList,
  resetAll,
  setData,
  checkedNodes
})

const streamId = computed(() => route.params.id as string)
const commitId = resourceItems.value.map((item: any, index: number) => {
  return resourceItems.value[index].versionId as string
})
//请求属性列表
const getAttributeList = debounce((data: any) => {
  return new Promise((resolve, reject) => {
    fetchService.post('/bff/psql/paramFromElement', data).then((res: any) => {
      // resolve(res);
      if (res.code === 200) {
        attributeList.value = res.data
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
}, 500)
//处理checkbox选择逻辑
watch(
  checkedNodes,
  debounce(async (val) => {
    //catetory层级的选择被取消后  需要取消这个category下的family和type的选中
    const categoryList = val.filter((item: any) => item.level === 'category')
    let categoryChild: any[] = []
    categoryList.forEach((item: any) => {
      categoryChild = [...categoryChild, ...item.children]
    })
    const familyList = val.filter(
      (item: any) => item.level === 'family' && categoryChild.includes(item)
    )

    let familyChild: any[] = []
    familyList.forEach((item: any) => {
      familyChild = [...familyChild, ...item.children]
    })

    const typeList = val.filter(
      (item: any) => item.level === 'type' && familyChild.includes(item)
    )

    checkedNodes.value = [...categoryList, ...familyList, ...typeList]

    typeList.forEach((item: any) => {
      item.children.forEach((obj: any) => {
        if (obj.label) elementIdList.value.push(obj.label)
      })
    })
    elementIdList.value = Array.from(new Set(elementIdList.value))
    const data = {
      commitId,
      streamId: streamId.value,
      elementIds: elementIdList.value
    }

    if (getAttributeList && elementIdList.value.length > 0) {
      await getAttributeList(data)
    }
  }, 500),
  {
    immediate: false,
    deep: true
  }
)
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
