<template>
  <div class="page-mine-tab bg-white h-full">
    <div class="page-mine-tab-nav">
      <div class="inline-flex flex-row">
        <div
          v-for="item in tabs"
          :key="item.id"
          :class="[
            'ml-5',
            'py-3',
            'cursor-pointer',
            item.value === active ? 'active' : ''
          ]"
          @click="handleTabClick(item.value)"
        >
          <div>
            {{ item.label }}
          </div>
        </div>
      </div>
      <div
        class="inline-block float-right text-primary cursor-pointer py-3 pr-5 text-sm leading-6"
        :class="{
          'disabled-icon': !isCreate
        }"
        @click="handleTemplateDialog"
        v-if="userStore.hasPermission(['dataTemplate:2'])"
      >
        <i class="iconfont icon-jiahao"></i>
        新建
      </div>
    </div>
    <slot />
  </div>
  <DialogTemplateDialog
    ref="templateDialog"
    v-model:templateVisible="showTemplateDialog"
    :template-root="templateRoot"
  />
</template>

<script setup lang="ts">
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { useUserStore } from '~/store/user'

const userStore = useUserStore()
const store = useAppStore()

const isCreate = computed(() => store.templateSelect?.type !== 'template')

emit.on(MessageType.SHOW_TEMPLATE_DIALOG, () => {
  if (store.templateSelect && store.templateSelect.type === 'template') {
    showTemplateDialog.value = true
  }
})
emit.on(MessageType.SHOW_META_DIALOG, () => {
  if (store.templateSelect && store.templateSelect.type === 'template') {
    showTemplateDialog.value = true
  }
})

emit.on(MessageType.SHOW_TEMPLATE_DIALOG_0, () => {
  if (isCreate) {
    showTemplateDialog.value = true
  }
})

emit.on(MessageType.TEMPLATE_CREATE, () => {
  handleTemplateDialog()
})

const props: any = defineProps<{
  tabs: any
  active: string
}>()
const templateRoot = ref(0)
const emits = defineEmits<{
  (e: 'tab-change', val: string): void
}>()

const showTemplateDialog = ref<boolean>(false)
const templateDialog = ref()

const handleTemplateDialog = () => {
  // if (store.templateSelect.type !== 'template') {
  showTemplateDialog.value = true
  // }
}

const handleTabClick = (val = '') => {
  emits('tab-change', val)
}

const tabs = computed(() => props.tabs)
console.log('tabs:', tabs)
</script>
<style scoped lang="scss">
.page-mine-tab {
  // height: calc(100% - 420px);
  .active {
    color: var(--el-color-primary);
    border-bottom: 3px solid var(--el-color-primary);
    font-weight: 600;
  }
  &-nav {
  }
}

.disabled-icon {
  pointer-events: none;
  color: var(--el-text-color-disabled); /* 可选：改变颜色以指示不可用状态 */
}
</style>
