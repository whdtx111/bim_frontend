<template>
  <div class="steps">
    <section class="steps-item">
      <div class="title">
        <span class="num">1</span>
        <span>通过构件几何对比分析</span>
      </div>
      <div class="content">
        <div class="card" @click="handleCardClick">
          <div class="card-left">
            <template v-if="isEmpty(item.elementItem)">
              <div class="logo">
                <i class="icon iconfont icon-goujianku"></i>
              </div>
              <div class="desc">
                <span class="intro">从构件库中选择标准构件</span>
                <span class="explain">
                  将以选择的标准构件与指定类型构件进行几何对比分析
                </span>
              </div>
            </template>
            <template v-else>
              <div class="flex items-center gap-4 element-container">
                <div class="image-container">
                  <PreviewImage :preview-url="item.elementItem.previewImage" />
                </div>
                <span class="title">{{ item.elementItem.name }}</span>
              </div>
            </template>
          </div>
          <div class="card-right">
            <ElIcon><ArrowRightBold /></ElIcon>
          </div>
        </div>
      </div>
    </section>
    <section class="steps-item mt-6">
      <div class="title">
        <span class="num">2</span>
        <span>通过构件关键特征校验</span>
      </div>
      <div class="content"></div>
    </section>
    <RuleLibraryPropertyTable :parameters="item.parametersLod" />
    <RuleLibraryElementImport
      ref="elementImportRef"
      @success="handleSuccess"
    ></RuleLibraryElementImport>
  </div>
</template>

<script lang="ts" setup>
import { isEmpty } from 'lodash-es'

const props = defineProps({
  item: {
    type: Object
  }
})

const elementImportRef = ref()

const handleCardClick = () => {
  elementImportRef.value.handleOpen()
}

const handleSuccess = (selectedItem: any) => {
  // eslint-disable-next-line vue/no-mutating-props
  props.item.elementItem = selectedItem
}
</script>

<style scoped lang="scss">
.steps {
  width: 100%;
  &-item {
    .title {
      font-size: 14px;
      font-weight: 600;
      color: #0c111d;
      display: flex;
      align-items: center;
      gap: 8px;
      .num {
        width: 32px;
        height: 32px;
        background-color: #f2f4f7;
        color: #182230;
        font-weight: 700;
        display: flex;
        justify-content: center;
        align-items: center;
        border: 2px solid #d0d5dd;
      }
    }
    > .content {
      margin-top: 16px;
      width: 50%;
      .card {
        border: 1px solid #d0d5dd;
        background-color: #f9fafb;
        border-radius: 4px;
        padding: 0 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        height: 80px;
        &-left {
          display: flex;
          gap: 12px;
          .logo {
            height: 48px;
            width: 48px;
            background-color: #eaecf0;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            i {
              font-size: 30px;
              display: flex;
              justify-content: center;
              align-items: center;
            }
          }
          .desc {
            display: flex;
            flex-direction: column;
            .intro {
              color: #182230;
              font-weight: 600;
              font-size: 14px;
            }
            .explain {
              color: #667085;
              font-weight: 400;
              font-size: 12px;
            }
          }
          .element-container {
            .image-container {
              width: 50px;
              height: 50px;
              border: 1px solid #eaecf0;
              background-color: #fff;
            }
            .title {
              font-size: 16px;
              font-weight: 600;
              color: #182230;
            }
          }
        }
        &-right {
          width: 40px;
          text-align: right;
        }
      }
    }
  }
}
</style>
