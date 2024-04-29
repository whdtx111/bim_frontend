<template>
  <el-form ref="formRef" :model="form" label-width="180px">
    <el-form-item label="x坐标前两位(如39)[或直接输入EPSG代号如4548]">
      <el-input v-model="form.xFirstTwo"></el-input>
      <a :href="getHref()" target="_blank">根据CAD坐标或经纬度获取EPSG</a>
    </el-form-item>
    <br />
    <br />
    <el-form-item label="地图坐标系[如上面输入的是ESGP代号则无需选择]">
      <el-radio-group v-model="form.crs">
        <el-radio :label="54">北京54</el-radio>
        <el-radio :label="80">西安80</el-radio>
        <el-radio :label="2000">国家2000</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="互联网地图">
      <el-radio-group v-model="form.webmaptype">
        <el-radio :label="0">不叠加互联网地图</el-radio>
        <el-radio :label="1">高德路网</el-radio>
        <el-radio :label="2">高德影像</el-radio>
        <el-radio :label="3">天地图路网</el-radio>
        <el-radio :label="4">天地图影像</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="地图全图显示级别设置">
      <el-input v-model="form.fullZoomLevel"></el-input>
    </el-form-item>

    <el-form-item>
      <el-button type="primary" @click="confirm">确定</el-button>
      <el-button @click="close">取消</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { reactive, toRaw } from 'vue'
import { useAppStore } from '#vjmap/store/app'
const app = useAppStore()

const props = defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: {
      width: '420px',
      title: '与互联网地图自动叠加设置'
    }
  },
  xFirstTwo: {
    type: String,
    required: false,
    default: ''
  }
})

const emit = defineEmits(['confirm', 'cancel'])

// @ts-ignore
let cfg = app.tempConfig['webAutoDlg'] || {}
// 保存配置，下次打开时还会有，要不又得重新输入
const saveCfg = () => {
  // 保存参数，下次打开时再用
  cfg.xFirstTwo = form.xFirstTwo
  cfg.crs = form.crs
  cfg.webmaptype = form.webmaptype
  cfg.fullZoomLevel = form.fullZoomLevel
  // @ts-ignore
  app.tempConfig['webAutoDlg'] = { ...app.tempConfig['webAutoDlg'], ...cfg }
}

const form = reactive({
  xFirstTwo: props.xFirstTwo == '' ? cfg.xFirstTwo ?? '' : props.xFirstTwo,
  crs: cfg.crs ?? 2000,
  webmaptype: cfg.webmaptype ?? 1,
  fullZoomLevel: cfg.fullZoomLevel ?? 0
})

const close = () => {
  emit('cancel', null)
}

const confirm = () => {
  saveCfg()
  emit('confirm', toRaw(form))
}

const getHref = () => {
  let href = window.location.origin + window.location.pathname
  if (href.indexOf('cloud') >= 0) {
    href = href.replace('app/cloud', 'demo')
    href = href.replace('cloud', 'demo')
  } else {
    href = 'https://vjmap.com/demo/'
  }
  href += '#/demo/map/web/03webzgetepsg'
  return href
}
</script>
