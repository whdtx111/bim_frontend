<template>
  <ElDialog v-model="visible"></ElDialog>
</template>

<script lang="ts" setup>
import type { ClassifyCode } from '~~/lib/auth/services/codeSys'
import { ElDialog, ElForm, ElFormItem, ElInput } from 'element-plus'
const visible = ref<boolean>(false)
const formData = reactive<ClassifyCode>({
  name: '',
  id: '',
  version: '',
  creator: '',
  auth: '',
  detail: '',
  status: ''
})
</script>
<style scoped lang="scss"></style>
