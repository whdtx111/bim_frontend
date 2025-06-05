<template>
  <div class="steps">
    <section class="steps-item">
      <div class="title">
        <span class="num">1</span>
        <span>通过构件几何对比分析</span>
      </div>

      <div class="content">
        <ElUpload
          :action="upload.action"
          :show-file-list="false"
          accept=".rvt"
          drag
          :on-change="upload.fileChange"
          :on-success="upload.fileSuccess"
        >
          <div class="card">
            <div class="card-left">
              <template v-if="isEmpty(item.elementItem)">
                <div class="logo">
                  <i class="icon iconfont icon-yunduanshangchuan"></i>
                </div>
                <div class="desc">
                  <span class="intro">上传部件文件</span>
                  <span class="explain">
                    将以选择的标准构件与指定类型构件进行几何对比分析
                  </span>
                </div>
              </template>
              <template v-else>
                <div class="flex items-center gap-4 element-container">
                  <div class="image-container">
                    <svg class="icon svg-icon" aria-hidden="true">
                      <use xlink:href="#icon-file-rvt"></use>
                    </svg>
                  </div>
                  <span class="title">{{ item.elementItem.name }}</span>
                </div>
              </template>
            </div>
            <div v-if="!isEmpty(item.elementItem)" class="card-right">
              <ElButton link type="danger" @click.stop="handleDelete">
                <span><i class="el-icon iconfont icon-shanchu !text-2xl"></i></span>
              </ElButton>
            </div>
          </div>
        </ElUpload>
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
  </div>
</template>

<script lang="ts" setup>
import { isEmpty } from 'lodash-es'

const props: any = defineProps({
  item: {
    type: Object
  }
})

const upload = ref({
  action: 'https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15',
  fileChange: (uploadFile: any) => {
    // eslint-disable-next-line vue/no-mutating-props
    props.item.elementItem.name = uploadFile.name
  },
  fileSuccess: (response: any) => {
    debugger
  }
})
const handleDelete = () => {
  ElMessageBox.confirm('确定要删除该文件吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(() => {
    props.item.elementItem = {}
  })
}
</script>

<style scoped lang="scss">
.steps {
  width: 100%;
  &-item {
    > .title {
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
      :deep .el-upload {
        width: 100%;
        display: block;
        .el-upload-dragger {
          padding: 0;
        }
      }
      .card {
        border: 1px dashed #d0d5dd;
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
            align-items: flex-start;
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
              svg {
                width: 40px;
                height: 40px;
              }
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
