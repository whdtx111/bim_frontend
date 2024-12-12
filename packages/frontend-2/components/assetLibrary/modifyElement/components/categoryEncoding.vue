<template>
  <div class="category-encoding">
    <section ref="selectedCodeDivRef">
      <div class="tips">已添加编码</div>
      <div class="selected-code" v-if="props.codeNameParamsMapList.length > 0">
        <div
          v-for="(item, index) in props.codeNameParamsMapList"
          :key="item.name"
          class="selected-code-item"
        >
          <span class="label">{{ item.name }}</span>
          <ElTag type="primary" size="large" closable @close="handleCloseTag(index)">
            {{ item.param }}
          </ElTag>
        </div>
      </div>
      <div v-else class="text-center p-4">
        <span>暂无数据</span>
      </div>
    </section>
    <section :style="categoryParamWrapStyle">
      <div class="tips">编码系统查询</div>
      <ElRow class="category-container">
        <ElCol :span="8" class="h-full">
          <div class="category-name h-full">
            <ElTree
              ref="codeNamesRef"
              node-key="id"
              :current-node-key="category.codeNamesNodeKey"
              :data="category.codeNames"
              :props="category.codeNamesProps"
              highlight-current
              @current-change="handleCategoryNameChange"
            ></ElTree>
          </div>
        </ElCol>
        <ElCol :span="16" class="h-full">
          <div class="category-param h-full pl-4">
            <ElInput
              v-model="category.codeParamsSearch"
              placeholder="搜索名称"
              size="default"
              clearable
              @input="handleTreeSearch"
              class="pb-3"
            >
              <template #prefix>
                <ElIcon class="el-input__icon">
                  <Search />
                </ElIcon>
              </template>
            </ElInput>
            <ElScrollbar class="tree-scrollbar" v-loading="category.loading">
              <ElTree
                ref="codeParamsRef"
                node-key="id"
                :current-node-key="category.codeParamsNodeKey"
                :data="category.codeParams"
                :props="category.codeParamsProps"
                @current-change="handleCategoryParamsChange"
                :filter-node-method="filterNode"
              >
                <template #default="{ data, node }">
                  <span class="pr-1" v-show="data.code">{{ data.code }}</span>
                  <span>{{ data.name }}</span>
                </template>
              </ElTree>
            </ElScrollbar>
          </div>
        </ElCol>
      </ElRow>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { listToTree } from '~/lib/core/helpers/tree'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const props = defineProps({
  codeNameParamsMapList: {
    type: Array,
    default: () => []
  }
})
const selectedCodeDivRef = ref()
const codeNamesRef = ref()
const codeParamsRef = ref()

const { height } = useElementSize(selectedCodeDivRef)

const category: any = ref({
  codeNames: [],
  codeNamesNodeKey: '',
  codeNamesProps: {
    label: 'name'
  },
  codeParams: [],
  codeParamsNodeKey: '',
  codeParamsSearch: '',
  codeParamsProps: {
    label: 'name'
  },
  loading: false
})

const categoryParamWrapStyle = computed(() => {
  return {
    height: `calc(100% - ${height.value}px)`
  }
})

const handleCloseTag = (index: number) => {
  props.codeNameParamsMapList.splice(index, 1)
}
const handleCategoryNameChange = (data: any, node: any) => {
  handleGetCategoryParamsById(data.id)
}

const handleCategoryParamsChange = (data: any, node: any) => {
  const codeNamesCurrent = codeNamesRef.value.getCurrentNode()
  const codeParamsCurrent = codeParamsRef.value.getCurrentNode()
  if (node.isLeaf) {
    const findIndex = props.codeNameParamsMapList.findIndex(
      (item: any) => item.name === codeNamesCurrent.name
    )
    if (findIndex > -1) {
      props.codeNameParamsMapList[findIndex].param =
        codeParamsCurrent.code + ' ' + codeParamsCurrent.name
    } else {
      props.codeNameParamsMapList.push({
        name: codeNamesCurrent.name,
        param: codeParamsCurrent.code + ' ' + codeParamsCurrent.name
      })
    }
  }
}

const handleTreeSearch = () => {
  const { codeParamsSearch } = unref(category)
  codeParamsRef.value.filter(codeParamsSearch)
}

const filterNode = (query: string, node: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return query ? node.code.includes(query) || node.name.includes(query) : true
}

const handleGetCategoryParamsById = async (encodingId: string) => {
  try {
    category.value = {
      ...unref(category),
      loading: true
    }
    const params = {
      encodingId
    }
    const { success, data } = (await fetchService.get(
      '/sp/encoding/getAllEncodingParametersByEncodingId.do',
      params
    )) as any
    if (success) {
      const codeParams: any = listToTree(data)
      category.value = {
        ...unref(category),
        codeParams
      }
    }
  } finally {
    category.value = {
      ...unref(category),
      loading: false
    }
  }
}
const handleGetCategoryCoding = async () => {
  const { success, data } = (await fetchService.get(
    '/sp/encoding/getAllEncoding.do'
  )) as any
  if (success) {
    category.value = {
      ...unref(category),
      codeNames: data
    }
  }
}

onMounted(() => {
  handleGetCategoryCoding()
})
</script>

<style scoped lang="scss">
.category-encoding {
  height: calc(100% - 36px);
  .tips {
    height: 32px;
    line-height: 32px;
    background-color: #f2f4f7;
    padding-left: 16px;
  }
  .selected-code {
    padding: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    &-item {
      display: flex;
      align-items: center;
      gap: 8px;
      .label {
        font-size: 14px;
      }
    }
  }
  .category-container {
    height: calc(100% - 32px);
    .category-name {
      padding-top: 16px;
      border-right: 1px solid #eaecf0;
    }
    .category-param {
      padding-top: 16px;
      .tree-scrollbar {
        height: calc(100% - 44px - 16px);
      }
    }
  }
}
</style>
