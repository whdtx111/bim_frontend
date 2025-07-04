<template>
  <ElDialog
    v-model="dialog.visible"
    title="模板元数据编辑"
    class="dialog"
    width="1200"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <MetaInfo ref="metaInfoRef" />
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton
          :loading="dialog.loading"
          size="default"
          type="primary"
          @click="handleConfirm"
        >
          确定
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import MetaInfo from './createTemplate/MetaInfo.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { FetchService } from '~/lib/server/fetch/service'

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const fetchService = new FetchService()

const metaInfoRef = ref()

const dialog = ref({
  visible: false,
  loading: false,
  data: {}
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.value?.currentNode.data ?? {})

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
    metaInfoRef.value.handleSetMetaForm()
  })
}

const handleConfirm = async () => {
  const { form } = metaInfoRef.value
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const params = {
      id: currentTreeNodeData.value.id,
      streamId: useRoute().params.id,
      detail: JSON.stringify(form),
      source: 'front'
    }
    const url = `/sp/newTemplate/updateTemplate.do`
    const { success, msg } = (await fetchService.post(url, params)) as any
    if (success) {
      ElMessage.success('操作成功')
      handleClose()
      await dataTemplateMixStore.getTemplateTree()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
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
