<template>
  <ElPopover
    ref="batchCreateFormPopRef"
    trigger="click"
    placement="bottom"
    :width="250"
  >
    <ElForm
      ref="batchCreateFormRef"
      :model="batchCreateFormData"
      label-width="auto"
      size="default"
    >
      <ElFormItem label="新增节点数量" prop="count">
        <ElInput
          :formatter="(value: string) => value.replace(/[^0-9]/g, '')"
          v-model="batchCreateFormData.count"
        />
      </ElFormItem>
      <ElFormItem label="同级步进数字" prop="step">
        <ElInput
          :formatter="(value: string) => value.replace(/[^0-9]/g, '')"
          v-model="batchCreateFormData.step"
        />
      </ElFormItem>
    </ElForm>
    <div class="footer-btns">
      <ElButton
        type="primary"
        size="default"
        @click="submitBatchCreateForm"
        style="margin-left: 12px"
      >
        确定
      </ElButton>
      <ElButton size="default" @click="closeBatchCreateForm">取消</ElButton>
    </div>
    <template #reference>
      <ElButton
        @click.stop="openBatchCreateForm"
        size="default"
        type="text"
        v-click-outside="onClickOutside2"
      >
        <template #default>
          <span class="icon iconfont icon-piliangxinzeng"></span>
          <span style="margin-left: 6px">批量新增</span>
        </template>
      </ElButton>
    </template>
  </ElPopover>
  <ElPopover placement="bottom" :width="250" ref="batchFormPopRef" trigger="click">
    <ElForm
      ref="batchCreateChildrenFormRef"
      :model="batchCreateChildrenFormData"
      label-width="auto"
      size="default"
    >
      <ElFormItem label="首个节点编码" prop="code">
        <ElInput v-model="batchCreateChildrenFormData.code" />
      </ElFormItem>
      <ElFormItem label="新增节点数量" prop="count">
        <ElInput
          :formatter="(value: string) => value.replace(/[^0-9]/g, '')"
          v-model="batchCreateChildrenFormData.count"
        />
      </ElFormItem>
      <ElFormItem label="同级步进数字" prop="step">
        <ElInput
          :formatter="(value: string) => value.replace(/[^0-9]/g, '')"
          v-model="batchCreateChildrenFormData.step"
        />
      </ElFormItem>
    </ElForm>
    <div class="footer-btns">
      <ElButton
        type="primary"
        size="default"
        @click="submitBatchCreateChildrenForm"
        style="margin-left: 12px"
      >
        确定
      </ElButton>
      <ElButton size="default" @click="closeBatchCreateChildrenForm">取消</ElButton>
    </div>
    <template #reference>
      <ElButton
        @click.stop="openBatchCreateChildrenForm"
        size="default"
        type="text"
        :disabled="props.disableState"
        v-click-outside="onClickOutside"
      >
        <template #default>
          <span class="icon iconfont icon-piliangxinzeng"></span>
          <span style="margin-left: 6px">批量下级新增</span>
        </template>
      </ElButton>
    </template>
  </ElPopover>
  <ElButton size="default" type="text" :disabled="props.disableState" @click="moveup">
    <template #default>
      <span class="icon iconfont icon-shangyi"></span>
      <span style="margin-left: 6px">上移</span>
    </template>
  </ElButton>
  <ElButton size="default" type="text" :disabled="props.disableState" @click="movedown">
    <template #default>
      <span class="icon iconfont icon-xiayi"></span>
      <span style="margin-left: 6px">下移</span>
    </template>
  </ElButton>
  <ElButton
    size="default"
    type="text"
    v-if="props.copyRows && props.copyRows.length === 0"
    @click="copy"
    :disabled="props.disableState"
  >
    <template #default>
      <span class="icon iconfont icon-copy"></span>
      <span style="margin-left: 6px">复制</span>
    </template>
  </ElButton>
  <ElButton
    size="default"
    type="text"
    v-if="props.copyRows && props.copyRows.length > 0"
    @click="paste"
  >
    <template #default>
      <span class="icon iconfont icon-copy"></span>
      <span style="margin-left: 6px">粘贴</span>
    </template>
  </ElButton>
  <ElPopover
    placement="bottom-start"
    title="提示"
    :width="200"
    trigger="hover"
    content="同步排序会将全部编码按编号顺序重新排列"
  >
    <template #reference>
      <ElButton size="default" type="text" @click="reorder">
        <template #default>
          <span class="icon iconfont icon-tongbupaixu"></span>
          <span style="margin-left: 6px">同步排序</span>
        </template>
      </ElButton>
    </template>
  </ElPopover>
</template>

<script lang="ts" setup>
import { FormInstance } from 'element-plus'
import { ElPopover } from 'element-plus'
import { ClickOutside as vClickOutside } from 'element-plus'
const props = defineProps<{
  disableState?: boolean
  copyRows?: Array<any>
  currentRows: any
  initialCode: string
}>()
const batchFormPopRef = ref()
const batchCreateFormPopRef = ref()
const emit = defineEmits<{
  (e: 'create', p: BatchCreateForm): void
  (e: 'create:children', p: BatchCreateChildrenForm): void
  (e: 'moveup'): void
  (e: 'movedown'): void
  (e: 'copy'): void
  (e: 'paste'): void
  (e: 'reorder'): void
}>()

interface BatchCreateForm {
  count: number
  step: number
}
const batchCreateFormVis = ref<boolean>(false)
const batchCreateFormData = ref<BatchCreateForm>({
  count: 0,
  step: 1
})
const batchCreateFormRef = ref<FormInstance>()

const openBatchCreateForm = () => {
  batchCreateFormVis.value = true
}

const closeBatchCreateForm = () => {
  onClickOutside2()
  batchCreateFormVis.value = false
  resetBatchCreateFormData()
}

const resetBatchCreateFormData = () => {
  batchCreateFormData.value = {
    count: 0,
    step: 1
  }
}

const submitBatchCreateForm = () => {
  emit('create', batchCreateFormData.value)
  closeBatchCreateForm()
}
const onClickOutside = () => {
  unref(batchFormPopRef)?.hide()
}
const onClickOutside2 = () => {
  unref(batchCreateFormPopRef)?.hide()
}
interface BatchCreateChildrenForm {
  code: string
  count: number
  step: number
}
const batchCreateChildrenFormVis = ref<boolean>(false)
const batchCreateChildrenFormData = ref<BatchCreateChildrenForm>({
  code: '',
  count: 0,
  step: 1
})
const batchCreateChildrenFormRef = ref<FormInstance>()

const openBatchCreateChildrenForm = () => {
  batchCreateChildrenFormVis.value = true
}

const closeBatchCreateChildrenForm = () => {
  onClickOutside()
  batchCreateChildrenFormVis.value = false
  resetBatchCreateChildrenFormData()
}

const resetBatchCreateChildrenFormData = () => {
  batchCreateChildrenFormData.value = {
    code: '',

    count: 0,
    step: 1
  }
}

const submitBatchCreateChildrenForm = () => {
  emit('create:children', batchCreateChildrenFormData.value)
  closeBatchCreateChildrenForm()
}

watch(
  () => props.initialCode,
  (newVal) => {
    if (newVal && newVal.trim().length) {
      batchCreateChildrenFormData.value.code = newVal
    }
  }
)

const copy = () => {
  emit('copy')
}
const paste = () => {
  emit('paste')
}
const reorder = () => {
  emit('reorder')
}
const moveup = () => {
  emit('moveup')
}
const movedown = () => {
  emit('movedown')
}
</script>
<style scoped lang="scss">
.footer-btns {
  display: flex;
  flex-direction: row-reverse;
}
</style>
