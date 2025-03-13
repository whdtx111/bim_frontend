<template>
  <ElEmpty v-loading="modelTable.loading" class="h-full">
    <template #image>
      <img src="~~/assets/images/model-empty.png" alt="" />
    </template>
    <template #description>
      <div>
        <p>还没有数据</p>
        <div class="mt-4" v-if="userStore.hasPermission(['dataTemplate:2'])">
          <ElButton size="default" @click="handleRelationProp">关联属性</ElButton>
          <ElButton type="primary" size="default" @click="handleRelationWbs">
            关联构件
          </ElButton>
        </div>
      </div>
    </template>
  </ElEmpty>
  <DialogProjectDialog
    ref="projectDialogRef"
    v-model:projectVisible="showProjectDialog"
  />
</template>

<script lang="ts" setup>
import { emit, MessageType } from '~/lib/common/helpers/emitter'
import { useUserStore } from '~/store/user'

const projectDialogRef = ref()
const showProjectDialog = ref<boolean>(false)

const userStore = useUserStore()
const modelTable = useModelTableData().value

const handleRelationProp = () => {
  emit.emit(MessageType.SHOW_TEMPLATE_DIALOG)
}

const handleRelationWbs = () => {
  showProjectDialog.value = true
}
</script>

<style scoped></style>
