<template>
  <ElPageHeader title="返回" @back="goBack" />
  <div class="setting-wrapper">
    <ElForm ref="ruleFormRef" label-width="200px" :model="form" style="width: 600px">
      <ElFormItem label="服务地址">
        <ElInput v-model="form.serviceUrl"></ElInput>
      </ElFormItem>

      <ElFormItem label="服务token">
        <ElInput v-model="form.accessToken"></ElInput>
      </ElFormItem>

      <ElFormItem label="捕捉查询时最多返回的数目(设置 0 将不启用捕捉">
        <ElInput v-model="form.snapQueryLimit"></ElInput>
      </ElFormItem>

      <ElFormItem label="导航条控件">
        <ElSwitch v-model="form.showNavigationControl"></ElSwitch>
      </ElFormItem>

      <ElFormItem label="鼠标位置控件">
        <ElSwitch v-model="form.showMousePositionControl"></ElSwitch>
      </ElFormItem>

      <ElFormItem label="地图导出控件">
        <ElSwitch v-model="form.showMapExportControl"></ElSwitch>
      </ElFormItem>

      <ElFormItem label="小地图控件(鹰眼控件)">
        <ElSwitch v-model="form.showMiniMapControl"></ElSwitch>
      </ElFormItem>

      <ElFormItem label="地图右键显示上下文菜单">
        <ElSwitch v-model="form.showMapContextMenu"></ElSwitch>
      </ElFormItem>

      <ElFormItem
        label="accessKey[如果多个时用;分开。访问有密码保护的图如果key正确将不会弹密码输入框]"
      >
        <ElInput v-model="form.accessKey" type="password" show-password></ElInput>
      </ElFormItem>

      <ElFormItem>
        <ElButton type="primary" @click="submitForm(ruleFormRef)">确定</ElButton>
        <ElButton @click="goBack">取消</ElButton>
      </ElFormItem>
    </ElForm>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { defaultAccessToken, defaultServiceUrl, useAppStore } from '#vjmap/store/app'
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

const ruleFormRef = ref()

const app = useAppStore()
const router = useRouter()

const goBack = () => {
  router.push('/')
}

const form = reactive({
  serviceUrl: app.serviceUrl,
  accessToken: app.accessToken,
  snapQueryLimit: app.snapQueryLimit,
  showNavigationControl: app.showNavigationControl, // 显示导航条控件
  showMousePositionControl: app.showMousePositionControl, // 显示鼠标位置控件
  showMapExportControl: app.showMapExportControl, // 显示地图导出控件
  showMiniMapControl: app.showMiniMapControl, // 显示小地图控件(鹰眼控件)
  showMapContextMenu: app.showMapContextMenu, // 地图右键显示上下文菜单
  accessKey: app.accessKey // 访问地图的key，也可以是superKey，如果多个时用;分开。设置了accessKey后，访问有密码保护的图如果key正确，将不会弹密码输入框
})

const submitForm = (formEl: any) => {
  if (!formEl) return
  if (form.serviceUrl && form.accessToken) {
    app.serviceUrl = form.serviceUrl
    app.accessToken = form.accessToken
  } else {
    // 缺省的
    app.serviceUrl = defaultServiceUrl
    app.accessToken = defaultAccessToken
  }
  app.snapQueryLimit = form.snapQueryLimit
  app.showNavigationControl = form.showNavigationControl // 显示导航条控件
  app.showMousePositionControl = form.showMousePositionControl // 显示鼠标位置控件
  app.showMapExportControl = form.showMapExportControl // 显示地图导出控件
  app.showMiniMapControl = form.showMiniMapControl // 显示小地图控件(鹰眼控件)
  app.showMapContextMenu = form.showMapContextMenu // 地图右键显示上下文菜单
  app.accessKey = form.accessKey // 访问地图的key，也可以是superKey，如果多个时用;分开
  app.getMapInfos() // 刷新
  ElMessage({
    message: '设置成功',
    type: 'success'
  })
}
</script>

<style scoped>
.setting-wrapper {
  height: 600px;
  display: flex;
  justify-content: center;
  align-items: top;
  padding-top: 10px;
  padding-left: 100px;
}
</style>
