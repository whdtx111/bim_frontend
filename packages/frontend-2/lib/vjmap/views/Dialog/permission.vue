<template>
  <el-form ref="formRef" :model="form" label-width="150px">
    <el-form-item>
      <el-tag class="mx-1" type="" effect="dark">图名称ID: {{ mapId }}</el-tag>
    </el-form-item>

    <el-form-item :label="opType == 0 ? 'SuperKey' : '原密码或SuperKey'">
      <el-input v-model="form.oldPassword" type="password" show-password></el-input>
    </el-form-item>

    <el-form-item label="新密码" v-if="opType <= 1">
      <el-input v-model="form.newPassword1" type="password" show-password></el-input>
    </el-form-item>

    <el-form-item label="新密码确认" v-if="opType <= 1">
      <el-input v-model="form.newPassword2" type="password" show-password></el-input>
    </el-form-item>

    <el-form-item label="accessKey" v-if="opType >= 2">
      <el-input v-model="form.accessKey" readonly="true"></el-input>
    </el-form-item>

    <el-form-item>
      <el-tag class="mx-1" type="success" v-if="opType == 1">
        如新密码设置为空，则取消密码保护
      </el-tag>
      <el-tag class="mx-1" type="success" v-if="opType >= 2">
        如不想弹出密码输入框,可以程序中通过
      </el-tag>
      <el-tag class="mx-1" type="success" v-if="opType >= 2">
        svc.addAccessKey('key') 来访问地图
      </el-tag>
    </el-form-item>

    <el-form-item>
      <el-tag class="mx-1" type="danger">SuperKey在后台设置,具有所有图的权限</el-tag>
      <el-tag class="mx-1" type="">密码SecretKey具有此图的所有权限</el-tag>
      <el-tag class="mx-1" type="warning">accessKey只具有访问此图的权限</el-tag>
    </el-form-item>

    <el-form-item>
      <el-button type="primary" @click="getAccessKey" v-if="opType == 2">
        获取accessKey
      </el-button>
      <el-button type="primary" @click="resetAccessKey" v-if="opType == 3">
        重置accessKey
      </el-button>
      <el-button type="primary" @click="confirm" v-if="opType <= 1">确定</el-button>
      <el-button @click="close">退出</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { returnStatement } from '@babel/types'
import vjmap from 'vjmap'
import { onMounted, reactive, toRaw } from 'vue'
import { showConfirm, showError } from '#vjmap/utils/ui'

const props = defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: {
      width: '400px',
      title: '设置'
    }
  },
  opType: {
    // 0 设置密码 1 修改密码  2 获取accessKey 3 重置accesskey
    type: Number,
    required: true,
    default: 0
  },
  svc: {
    type: Object,
    required: true
  },
  mapId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
  oldPassword: '',
  newPassword1: '',
  newPassword2: '',
  accessKey: ''
})
onMounted(() => {})
const close = () => {
  emit('cancel', null)
}

const confirm = async () => {
  if (props.opType == 0 || props.opType == 1) {
    // 修改密码
    let pwd = form.oldPassword
    if (pwd.length < 6) {
      showError(
        props.opType == 0
          ? '请输入SuperKey或输入的长度不够'
          : '请输入原密码或SuperKey或输入的密码长度不够'
      )
      return
    }
    if (form.newPassword1 != form.newPassword2) {
      showError('两次密码不一致')
      return
    }
    if (
      form.newPassword1 != '' &&
      (form.newPassword1.length < 6 || form.newPassword1.length >= 16)
    ) {
      showError('新密码长度为6-15位')
      return
    }
    let svc = props.svc as vjmap.Service
    try {
      svc.addSecretKey(pwd)
      let res = await svc.cmdSetMapPassword(
        props.mapId,
        svc.pwdToSecretKey(pwd),
        svc.pwdToSecretKey(form.newPassword1)
      )
      if (res.status !== true) {
        showError('修改失败')
      }
      emit('confirm', { res })
    } catch (error) {
      showError('错误！', error)
    }
  }
}

const getAccessKey = async () => {
  let pwd = form.oldPassword
  if (pwd.length < 6) {
    showError('请输入原密码或输入的密码长度不够')
    return
  }
  let svc = props.svc as vjmap.Service
  try {
    svc.addSecretKey(pwd)
    let res = await svc.cmdGetAccessKey(props.mapId, svc.pwdToSecretKey(pwd))
    if (res.error) {
      showError(res.reason)
    } else {
      form.accessKey = res.accessKey
    }
  } catch (error) {
    showError('错误！', error)
  }
}

const resetAccessKey = async () => {
  try {
    await showConfirm(`是否真的要重置AccessKey,重置会导致之前的AccessKey无法访问。`)
    let pwd = form.oldPassword
    if (pwd.length < 6) {
      showError('请输入原密码或输入的密码长度不够')
      return
    }
    let svc = props.svc as vjmap.Service
    svc.addSecretKey(pwd)
    let res = await svc.cmdResetAccessKey(props.mapId, svc.pwdToSecretKey(pwd))
    if (res.error) {
      showError(res.reason)
    } else {
      form.accessKey = res.accessKey
    }
  } catch (error) {
    showError('错误！', error)
  }
}
</script>
