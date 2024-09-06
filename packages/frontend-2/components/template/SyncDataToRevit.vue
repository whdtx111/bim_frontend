<template>
  <ElDialog
    v-model="dialog.visible"
    v-loading="dialog.loading"
    title="同步数据"
    class="dialog sync-data-dialog"
    width="600"
    destroy-on-close
    draggable
  >
    <div class="dialog-img">
      <img :src = "syncRevit" alt="">
    </div>
    <div class="dialog-footer">
      <div class = "content-container">
          <div class="title">请前往Revit插件接收同步数据</div>
          <div class = "content">
            <div>1、前往Revit插件接收数据，Revit将同步数据模版属性数据，并生成WBS结构树</div>
            <div>2、Revit插件上传模型更新模型查看器属性数据；</div>
            <div>
              <span>3、Revit插件接收/上传模型数据期间，</span>
              <span class = "note">不可修改数据模版，修改数据将导致同步失败！</span>
            </div>
          </div>
      </div>
      <div class = "button-container">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton size="default" type="primary" @click="handleConfirm">明白了</ElButton>
      </div>
    </div>
  </ElDialog>
</template>

<script lang="ts" setup>
import syncRevit from '~~/assets/images/sync-revit.png'
const dialog = ref({
  visible: false,
  loading: false
})
const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleConfirm = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
   .sync-data-dialog {
    background-color: #F2F4F7;
    padding : 0;
    .el-dialog__header{
      padding : var(--el-dialog-padding-primary)
    }
     .dialog-footer{
      background-color: #fff;
      padding : 2rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      .content-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        .title{
          font-family: Source Han Sans CN;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          color: #101828;
          padding-bottom: 1rem;
        }
        .content{
          font-family: Source Han Sans CN;
          font-size: 14px;
          font-weight: 400;
          line-height: 24px;
          text-align: left;
          color : #475467;
          .note{
            color : var(--el-color-danger)
          }
        }
      }
      .button-container{
        padding-top: 2rem;
      }
    }
  }
</style>
