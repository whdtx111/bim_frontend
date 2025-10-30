<template>
  <ElDialog
    v-model="dialog.visible"
    :title="dialogTitle"
    class="dialog"
    :width="dialogWidth"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
    @closed="handleClose"
  >
    <section class="step flex justify-center mb-7">
      <DataTemplateMixComponentsCreateTemplateSteps :active="dialog.activeStep" />
    </section>
    <section v-show="dialog.activeStep === 0" class="flex justify-center">
      <TemplateInfo
        ref="templateInfoRef"
        :template-type="templateType"
        class="!w-[70%]"
      />
    </section>
    <section v-show="dialog.activeStep === 1">
      <MetaInfo ref="metaInfoRef" />
    </section>
    <section v-show="dialog.activeStep === 2">
      <ModelTree ref="modelTreeRef" />
    </section>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <!--        :disabled="isConfirmBtnDisabled"-->
        <ElButton
          :loading="dialog.loading"
          size="default"
          type="primary"
          @click="handleConfirm"
        >
          {{ dialog.activeStep === 2 ? '确定' : '下一步' }}
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import TemplateInfo from './createTemplate/TemplateInfo.vue'
import MetaInfo from './createTemplate/MetaInfo.vue'
import ModelTree from './createTemplate/ModelTree.vue'
import { FetchService } from '~/lib/server/fetch/service'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { isEmpty } from 'lodash-es'

const fetchService = new FetchService()

const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const emits = defineEmits(['set-tree-current'])
const props = defineProps({
  templateType: {
    type: String,
    required: true,
    default: 'wbs'
  }
})

const templateInfoRef = ref()
const metaInfoRef = ref()
const modelTreeRef = ref()

const dialog = ref({
  visible: false,
  loading: false,
  activeStep: 0,
  data: {}
})

const dialogTitle = computed(() => {
  const titleTypeMap: any = {
    wbs: '',
    bom: '新建物料清单模板',
    custom: '新建自定义模板'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return titleTypeMap[props.templateType]
})

const dialogWidth = computed(() => {
  const stepActiveMap: any = {
    0: 680,
    1: 1200,
    2: 1200
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return stepActiveMap[dialog.value.activeStep]
})

const isConfirmBtnDisabled = computed(() => {
  const { activeStep } = unref(dialog)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return activeStep === 2 && isEmpty(modelTreeRef.value?.treeRight?.listData ?? [])
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

const handleOpen = (node: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    activeStep: 0
  }
  nextTick(() => {
    templateInfoRef.value.handleSetFieldDefault({ pid: node.data?.id || '' })
  })
}

const handleNext = () => {
  const { activeStep } = unref(dialog)
  dialog.value = {
    ...unref(dialog),
    // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
    activeStep: activeStep + 1
  }
}
const handleConfirm = async () => {
  const { activeStep } = unref(dialog)
  const { handleValid, form } = templateInfoRef.value
  if (activeStep === 0) {
    await handleValid()
    handleNext()
  }
  if (activeStep === 1) {
    const { form: metaForm } = metaInfoRef.value
    await handleCreateTemplate(form, metaForm)
    handleNext()
  }
  if (activeStep === 2) {
    await handleBindElement()
  }
}

const handleCreateTemplate = async (form, metaForm) => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { id: streamId, modelId: branchId } = useRoute().params
    const url = `/sp/newTemplate/addTemplate.do`
    const params = {
      ...form,
      detail: JSON.stringify(metaForm),
      streamId,
      branchId,
      source: 'front'
    }
    const { success, data } = (await fetchService.post(url, params)) as any
    if (success) {
      templateTree.value.currentNode = {
        data: {
          id: data
        }
      }
      await dataTemplateMixStore.getTemplateTree()
      await nextTick()
      emits('set-tree-current', data)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleBindElement = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }
    const { currentNode } = unref(templateTree)
    const { treeRight } = unref(modelTreeRef)
    const { id: streamId, modelId: branchId } = useRoute().params
    const url = `/sp/newTemplate/addElement.do`
    const params = {
      templateId: currentNode?.data.id,
      type: currentNode?.data.type,
      streamId,
      branchId,
      element: treeRight.listData
    }
    const { success } = (await fetchService.post(url, params)) as any
    if (success) {
      ElMessage.success('操作成功')
      await dataTemplateMixStore.getTableData()
      handleClose()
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
