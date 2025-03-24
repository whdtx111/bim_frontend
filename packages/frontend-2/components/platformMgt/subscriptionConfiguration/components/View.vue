<template>
  <ElDialog
    v-model="dialog.visible"
    title="查看配置"
    class="dialog"
    width="800"
    destroy-on-close
    align-center
    :close-on-click-modal="false"
    draggable
    append-to-body
  >
    <ElDescriptions :column="3" border>
      <ElDescriptionsItem label="套餐名称">{{ form.name }}</ElDescriptionsItem>
      <ElDescriptionsItem label="状态">
        <ElTag v-if="form.status?.toString() === '1'" type="success">上线</ElTag>
        <ElTag v-else type="danger">下线</ElTag>
      </ElDescriptionsItem>
      <ElDescriptionsItem label="项目数量">{{ form.projectNum }}</ElDescriptionsItem>
      <ElDescriptionsItem label="人员数量">{{ form.userNum }}</ElDescriptionsItem>
      <ElDescriptionsItem label="存储空间">{{ form.storage }}</ElDescriptionsItem>
      <ElDescriptionsItem label="使用期限">{{ form.duration }}</ElDescriptionsItem>
      <ElDescriptionsItem label="价格">{{ form.price }}</ElDescriptionsItem>
      <ElDescriptionsItem label="折扣">{{ form.discount }}</ElDescriptionsItem>
      <ElDescriptionsItem label="创建时间">{{ form.createTime }}</ElDescriptionsItem>
      <ElDescriptionsItem label="上线时间">{{ form.onlineTime }}</ElDescriptionsItem>
      <ElDescriptionsItem label="下线时间">{{ form.offlineTime }}</ElDescriptionsItem>
    </ElDescriptions>
  </ElDialog>
</template>

<script lang="ts" setup>
import { ElDescriptions, ElDescriptionsItem } from 'element-plus'
const form = ref({
  name: '',
  status: '',
  projectNum: undefined,
  userNum: undefined,
  storage: undefined,
  storageUnit: 'G',
  duration: undefined,
  price: undefined,
  discount: undefined,
  createTime: '',
  onlineTime: '',
  offlineTime: ''
})
const dialog = ref({
  visible: false,
  loading: false
})

const handleOpen = (row: any) => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  form.value = {
    ...unref(form),
    ...row
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss"></style>
