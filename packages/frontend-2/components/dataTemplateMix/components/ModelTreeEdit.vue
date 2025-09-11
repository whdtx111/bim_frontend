<template>
  <ElDialog
    v-model="dialog.visible"
    title="构件关联编辑"
    class="dialog"
    width="1000"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <ModelTree ref="modelTreeRef" />
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          :loading="dialog.loading"
          size="default"
          type="primary"
          :disabled="isEmpty(getTreeRightDataList)"
          @click="handleConfirm"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import ModelTree from './createTemplate/ModelTree.vue'
import { isEmpty } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

const fetchService = new FetchService()

const dataTemplateMixStore = useDataTemplateMixStore()

const { currentTreeNodeData } = storeToRefs(dataTemplateMixStore)

const modelTreeRef = ref()

const dialog = ref({
  visible: false,
  loading: false,
  data: {}
})

const getTreeRightDataList = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return modelTreeRef.value?.treeRight?.listData ?? []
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
  nextTick(() => {
    modelTreeRef.value.handleGetBindPartTreeById()
  })
}

const handleConfirm = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { id: streamId, modelId: branchId } = useRoute().params
    const { treeRight } = unref(modelTreeRef)
    const url = `/sp/newTemplate/addElement.do`
    const params = {
      streamId,
      branchId,
      templateId: currentTreeNodeData.value.id,
      type: currentTreeNodeData.value.type,
      element: treeRight.listData
    }
    const { success } = (await fetchService.post(url, params)) as any
    if (success) {
      ElMessage.success('操作成功')
      handleClose()
      await dataTemplateMixStore.getTableData()
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
