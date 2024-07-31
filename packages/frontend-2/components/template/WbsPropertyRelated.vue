<template>
  <div class="property-related">
    <ElRow :gutter="16">
      <ElCol :span="7">
        <div class="wbs-tree-container">
          <div class="card-title">WBS结构</div>
          <TemplateComponentWbsTree @current-change = "handleCurrentChange"/>
        </div>
      </ElCol>
      <ElCol :span="17">
        <div class="property-container">
          <ElRow class="h-full">
            <ElCol :span="12" class="h-full border-r">
              <TemplateComponentPropertySelect v-model:data="data" />
            </ElCol>
            <ElCol :span="12" class="property-related-container">
              <div class="card-title p-4">已关联属性</div>
              <TemplateComponentPropertyRelated v-model:data="data" />
            </ElCol>
          </ElRow>
        </div>
      </ElCol>
    </ElRow>
  </div>

</template>

<script setup lang="ts">
const data : any = ref({
  propertySelect: [
    { id: 1, propertyName: 'Category', unit: 'N/A', category: '基础结构' ,isRelated : true},
    { id: 2, propertyName: 'Type', unit: 'm', category: '基础结构' },
    { id: 3, propertyName: '桩长L', unit: 'N/A', category: '基础结构' },
    { id: 4, propertyName: '构建编码', unit: 'm', category: '基础结构' },
    { id: 5, propertyName: '构建编码', unit: 'm', category: '基础结构' },
    { id: 6, propertyName: '构建编码', unit: 'm', category: '基础结构' },
    { id: 7, propertyName: '构建编码', unit: 'm', category: '基础结构' },
    { id: 8, propertyName: '构建编码', unit: 'm', category: '基础结构' },
    { id: 9, propertyName: '构建编码', unit: 'm', category: '基础结构' }
  ],
  propertyRelated: []
})

const handlePropertyRelated = () => {
  const { propertySelect } = unref(data)
  /*// eslint-disable-next-line @typescript-eslint/no-unsafe-return
  toRaw(propertyRelated).map((item: any) => item.id).forEach((id: any) => {
    const findItem: any = propertySelect.find(item => item.id === id)
    findItem.isRelated = true
  })*/
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const propertyRelated = propertySelect.filter((item : any) => item.isRelated)
  data.value = {
    ...unref(data),
    propertyRelated
  }
}

const handleCurrentChange = ({wbsCode,templateId}) => {
  debugger;
}
onMounted(() => {
  handlePropertyRelated()
})
</script>

<style scoped lang="scss">
.property-related {
  width: 100%;

  .card-title {
    //styleName: regular/large;
    font-family: Inter;
    font-size: 18px;
    font-weight: 400;
    line-height: 26px;
    color: rgba(0, 0, 0, 1);
  }

  .wbs-tree-container {
    height: 480px;
    background: rgba(242, 244, 247, 1);
    padding: 16px;
    display: flex;
    flex-direction: column;
  }

  .property-container {
    height: 480px;
    border: 1px solid rgba(233, 233, 235, 1)
  }

  .property-related-container {

  }
}
</style>
