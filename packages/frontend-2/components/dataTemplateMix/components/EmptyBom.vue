<template>
  <ElEmpty class="h-full">
    <template #image>
      <img src="../../../assets/images/model-empty.png" alt="" />
    </template>
    <template #description>
      <div>
        <p>还没有构件数据</p>
        <div class="mt-4" v-if="userStore.hasPermission(['dataTemplate:2'])">
          <ElButton size="default" @click="handleImport">导入数据</ElButton>
          <ElButton type="primary" size="default" @click="handleRelationPartElement">
            关联构件模型
          </ElButton>
        </div>
      </div>
    </template>
  </ElEmpty>
  <ModelTreeEdit ref="modelTreeEditRef" />
</template>

<script lang="ts" setup>
import { emit } from '~/lib/common/helpers/emitter'
import { useUserStore } from '~/store/user'
import ModelTreeEdit from '~/components/dataTemplateMix/components/ModelTreeEdit.vue'

const modelTreeEditRef = ref()

const userStore = useUserStore()

const handleImport = () => {
  emit.emit('show-import-dialog')
}

const handleRelationPartElement = () => {
  modelTreeEditRef.value.handleOpen()
}
</script>

<style scoped></style>
