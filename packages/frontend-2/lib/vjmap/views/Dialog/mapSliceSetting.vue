<template>
  <el-form ref="formRef" :model="form" label-width="100px">
    <el-form-item label="图名称">
      <el-input v-model="form.mapid"></el-input>
    </el-form-item>

    <el-form-item label="版本">
      <el-input v-model="form.version"></el-input>
    </el-form-item>

    <el-form-item label="样式图层名称">
      <el-input v-model="form.layer"></el-input>
    </el-form-item>

    <el-form-item label="缓存级别">
      <el-input v-model="form.zoom"></el-input>
    </el-form-item>

    <el-form-item label="瓦片样式">
      <el-radio-group v-model="form.ismvt">
        <el-radio :label="0">栅格瓦片</el-radio>
        <el-radio :label="1">矢量瓦片</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="繁忙等待时间(ms)">
      <el-input v-model="form.busyBatchSleepMs"></el-input>
    </el-form-item>

    <el-form-item label="取消所有正在进行的切片">
      <el-switch v-model="form.isAllCancel" />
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
      width: '260px',
      title: '地图缓存切片设置'
    }
  },
  mapid: {
    type: String,
    required: false,
    default: ''
  },
  version: {
    type: String,
    required: false,
    default: ''
  },
  layer: {
    type: String,
    required: false,
    default: ''
  },
  ismvt: {
    type: Number,
    required: false,
    default: 0
  }
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
  mapid: props.mapid,
  version: props.version,
  layer: props.layer,
  busyBatchSleepMs: 100,
  zoom: 8,
  ismvt: props.ismvt,
  isAllCancel: false
})

const close = () => {
  emit('cancel', null)
}

const confirm = () => {
  emit('confirm', toRaw(form))
}
</script>
