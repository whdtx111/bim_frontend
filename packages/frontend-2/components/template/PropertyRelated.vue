<template>
  <div class = "property-related">
    <ElRow :gutter = "16">
      <ElCol :span="7">
        <div class = "wbs-tree-container">
          <div class = "card-title">WBS结构</div>
          <TemplateComponentWbsTree />
        </div>
      </ElCol>
      <ElCol :span = "17">
        <div class = "property-container">
            <ElRow class = "h-full">
                <ElCol :span = "12" class = "h-full border-r">
                    <TemplateComponentPropertySelect />
                </ElCol>
                <ElCol :span = "12" class = "h-full"></ElCol>
            </ElRow>
        </div>
      </ElCol>
    </ElRow>
  </div>

</template>

<script setup lang="ts">

</script>

<style scoped lang = "scss">
  .property-related{
    width: 100%;
    .card-title{
      //styleName: regular/large;
      font-family: Inter;
      font-size: 18px;
      font-weight: 400;
      line-height: 26px;
      color: rgba(0, 0, 0, 1);
    }
    .wbs-tree-container {
      height : 480px;
      background: rgba(242, 244, 247, 1);
      padding: 16px;
      display: flex;
      flex-direction: column;
    }
    .property-container{
      height : 480px;
      border: 1px solid rgba(233, 233, 235, 1)
    }
  }
</style>
