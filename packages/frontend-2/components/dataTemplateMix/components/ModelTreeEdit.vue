<template>
  <ElDialog
    v-model="dialog.visible"
    title="构件关联编辑"
    class="dialog"
    width="1200"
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

const { templateTree } = storeToRefs(dataTemplateMixStore)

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
  const { currentNode } = unref(templateTree)
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  nextTick(() => {
    modelTreeRef.value.handleGetBindPartTreeById(currentNode?.data.id)
  })
}

const handleConfirm = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { currentNode } = unref(templateTree)
    const { treeRight } = unref(modelTreeRef)
    const url = `/sp/newTemplate/addElement.do`
    const params = {
      templateId: currentNode?.data.id,
      element: treeRight.listData
    }
    const { success } = (await fetchService.post(url, params)) as any
    if (success) {
      ElMessage.success('操作成功')
      handleClose()
      await dataTemplateMixStore.getBomTableData()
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
