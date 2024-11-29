<template>
  <div class="modify-element">
    <section class="header py-4 px-4">
      <ElPageHeader @back="handleToAssetLibrary">
        <template #title>
          <span>编辑构件</span>
        </template>
      </ElPageHeader>
      <div>
        <ElButton size="default" class="!px-6">保存</ElButton>
        <ElButton type="primary" size="default" class="!px-6">发布</ElButton>
      </div>
    </section>
    <section class="content px-4 mx-4">
      <div class="step">
        <ElSteps :active="step.active" finish-status="success" space="40%">
          <ElStep title="上传模型文件" />
          <ElStep title="信息编码" />
          <ElStep title="属性管理" />
        </ElSteps>
      </div>
      <div class="step-content">
        <ElScrollbar>
          <AssetLibraryModifyElementModelFile v-if="step.active === 0" />
          <AssetLibraryModifyElementInfoEncoding v-if="step.active === 1" />
        </ElScrollbar>
      </div>
    </section>
    <section class="footer">
      <ElButton
        size="default"
        class="!px-6"
        v-if="step.active !== 0"
        @click="handlePrev"
      >
        上一步
      </ElButton>
      <ElButton type="primary" size="default" class="!px-6" @click="handleNext">
        下一步
      </ElButton>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElIcon, ElPageHeader } from 'element-plus'
const router = useRouter()

const step = ref({
  active: 1
})

const handleToAssetLibrary = () => {
  router.go(-1)
}

const handlePrev = () => {
  const { active } = unref(step)
  step.value = {
    ...unref(step),
    active: active - 1
  }
}

const handleNext = () => {
  const { active } = unref(step)
  step.value = {
    ...unref(step),
    active: active + 1
  }
}
</script>

<style scoped lang="scss">
.modify-element {
  height: 100%;
  :deep .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .el-page-header {
      &__back {
        .el-page-header__icon {
          font-size: 22px;
        }
        .el-page-header__title {
          font-size: 24px;
          font-weight: 600;
        }
      }
      .el-divider {
        display: none;
      }
    }
  }
  .content {
    background: #ffffff;
    box-shadow: 0 0 6px 0 #0000001f;
    height: calc(100% - 64px - 16px);
    :deep .step {
      padding: 16px 20% 0 25%;
      .el-step {
        &:nth-child(1) {
          .el-step__head {
            width: 94%;
            .el-step__line {
              left: 128px !important;
              width: initial;
            }
          }
        }
        &:nth-child(2) {
          .el-step__head {
            width: 94%;
            .el-step__line {
              left: 102px !important;
              width: initial;
            }
          }
        }
        &__main {
          position: absolute;
          top: -7px;
          left: 30px;
          white-space: nowrap;
        }
      }
    }
    .step-content {
      height: calc(100% - 64px - 16px - 25px - 16px - 16px);
    }
  }
  .footer {
    position: fixed;
    display: flex;
    width: calc(100% - 64px - 16px - 16px);
    margin-left: 16px;
    padding-right: 16px;
    justify-content: flex-end;
    bottom: 16px;
    background-color: #fff;
    height: 64px;
    align-items: center;
  }
}
</style>
