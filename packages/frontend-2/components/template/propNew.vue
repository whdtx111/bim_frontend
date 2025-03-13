<template>
  <div class="page-template-attr w-full py-3 px-5 bg-white">
    <div class="info">
      <div class="px-2 rounded my-3 info-title">模板信息</div>
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2">
        <span>模板名称</span>
        <span>{{ templateInfo.name }}</span>
      </div>
      <ElDivider />
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2">
        <span>模板位置</span>
        <span>{{ templateInfo.position }}</span>
      </div>
      <ElDivider />
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2">
        <span>描述</span>
        <span>{{ templateInfo.content }}</span>
      </div>
      <ElDivider />
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2 pl-2">
        <span>创建人</span>
        <span>{{ templateInfo.creator }}</span>
      </div>
      <div class="px-2 rounded info-title my-3">其他编辑</div>
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2">
        <span>属性字段对应</span>
        <ElButton
          type="primary"
          class="page-exchange-btn w-[120px]"
          :disabled="store.templateSelect.type !== 'template'"
          @click="handlePropDialogShow"
          v-if="userStore.hasPermission(['dataTemplate:2'])"
        >
          编辑
        </ElButton>
      </div>
      <ElDivider />
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2">
        <span>模板元数据定义</span>
        <ElButton
          type="primary"
          class="page-exchange-btn w-[120px]"
          :disabled="store.templateSelect.type !== 'template'"
          @click="handleMetaDialogShow"
          v-if="userStore.hasPermission(['dataTemplate:2'])"
        >
          编辑
        </ElButton>
      </div>
      <ElDivider />
      <div class="flex flex-row flex-nowrap justify-between my-2 pl-2">
        <span>工程分解结构关联</span>
        <ElButton
          type="primary"
          class="page-exchange-btn w-[120px]"
          :disabled="isStructureRelatedBtnDisabled"
          @click="handleProjectDialogShow"
          v-if="userStore.hasPermission(['dataTemplate:2'])"
        >
          编辑
        </ElButton>
      </div>
    </div>
  </div>
  <DialogProjectDialog ref="projectDialog" v-model:projectVisible="showProjectDialog" />
  <DialogParamDialog ref="paramDialog" v-model:paramVisible="showParamDialog" />
  <DialogParamPutDialog
    ref="paramPutDialog"
    v-model:paramPutVisible="showParamPutDialog"
  />
</template>
<script setup lang="ts">
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { useUserStore } from '~/store/user'
const userStore = useUserStore()
const store: any = useAppStore()
const { $eventBus } = useNuxtApp()

const showProjectDialog = ref<boolean>(false)

const showParamDialog = useState('showParamDialog', () => false)
const showParamPutDialog = useState('showParamPutDialog', () => false)

const projectDialog = ref()
const paramDialog = ref()
const paramPutDialog = ref()

const templateInfo: any = ref({
  position: '',
  content: '',
  name: '',
  creator: ''
})

const isStructureRelatedBtnDisabled = computed(() => {
  return hasModel.value ? store.templateSelect?.type !== 'template' : true
})

//是否有模型
const hasModel = computed(() => {
  return !!store.modelInfo.previewUrl
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  () => store.templateSelect?.id,
  (id) => {
    if (id) {
      handleSetTemplateInfo()
    }
  }
)

const handleSetTemplateInfo = () => {
  const {
    templateSelect: { name, modifyUser, detail, pid }
  } = store
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const { desc } = JSON.parse(detail || '{}')
  templateInfo.value = {
    ...unref(templateInfo),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    position: handleGetPosition(pid),
    content: desc,
    name,
    creator: modifyUser
  }
}

const handleGetPosition = (pid: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return store.templateTreeList?.find((item: any) => item.id === pid)?.name
}

const handleMetaDialogShow = () => {
  //这里修改为打开 2 阶段
  if (store.templateId) {
    emit.emit(MessageType.SHOW_META_DIALOG)
  }
}

const handlePropDialogShow = () => {
  //这里修改为打开 3 阶段
  if (store.templateId) {
    emit.emit(MessageType.SHOW_TEMPLATE_DIALOG)
  }
}

const handleProjectDialogShow = () => {
  showProjectDialog.value = true
}

onMounted(() => {
  handleSetTemplateInfo()
})
</script>
<style lang="scss" scoped>
.page-template-attr {
  border-top: 1px solid #eaecf0;
  height: 380px;
  .info {
    font-size: 14px;
    color: #344054;
    &-title {
      background-color: #f2f4f7;
      font-size: 14px;
      font-weight: 600;
      color: #182230;
      height: 28px;
      line-height: 28px;
    }
  }
  .el-divider--horizontal {
    margin: 0;
  }
  .page-exchange-btn {
    letter-spacing: 0.5rem;
  }
}
</style>
