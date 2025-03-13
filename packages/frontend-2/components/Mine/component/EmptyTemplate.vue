<template>
  <ElEmpty>
    <template #image>
      <img src="~~/assets/images/template-empty.png" alt="" />
    </template>
    <template #description>
      <span class="no-data">
        <span>选择数据交换模板或</span>
        <ElButton
          text
          type="primary"
          class="!p-0"
          :disabled="!isCreate"
          v-if="userStore.hasPermission(['dataTemplate:2'])"
          @click="handleTemplateCreate"
        >
          创建模板
        </ElButton>
      </span>
    </template>
  </ElEmpty>
</template>

<script lang="ts" setup>
import { emit, MessageType } from '~/lib/common/helpers/emitter'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { useUserStore } from '~/store/user'

const userStore = useUserStore()
const appStore = useAppStore()

const isCreate = computed(() => appStore.templateSelect?.type !== 'template')

const handleTemplateCreate = () => {
  emit.emit(MessageType.TEMPLATE_CREATE)
}
</script>

<style scoped lang="scss">
.no-data {
  display: flex;
  align-items: center;
  gap: 2px;

  * {
    font-family: PingFang SC;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
  }
}
</style>
