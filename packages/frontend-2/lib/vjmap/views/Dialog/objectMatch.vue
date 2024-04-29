<template>
  <el-form :model="form" label-width="80px" size="mini">
    <el-form-item label="匹配实体">
      <el-button type="primary" @click="() => select(false)">框选实体</el-button>
      <el-button type="primary" @click="() => select(true)">点选实体</el-button>
    </el-form-item>
    <el-form-item label="实体ID">
      <el-input v-model="form.objectIds"></el-input>
    </el-form-item>
    <el-form-item label="匹配方法">
      <el-radio v-model="form.method" label="matchPattern">方法一</el-radio>
      <el-radio v-model="form.method" label="matchTemplate">方法二</el-radio>
    </el-form-item>
    <el-form-item label="匹配分数">
      <el-tooltip
        class="item"
        effect="dark"
        content="范围0.1-1，匹配分数，值越大，要求的匹配精度就越高"
        placement="right"
      >
        <el-input v-model="form.score"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="记录总数">
      <el-tooltip
        class="item"
        effect="dark"
        content="返回记录的最大总数"
        placement="right"
      >
        <el-input v-model="form.maxCount"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="允许重叠">
      <el-tooltip
        class="item"
        effect="dark"
        content="匹配的实体是否会重叠。"
        placement="right"
      >
        <el-checkbox v-model="form.canOverlap">是</el-checkbox>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="重叠比例">
      <el-tooltip
        class="item"
        effect="dark"
        content="重叠比例 范围(0-0.8)，默认 0.3"
        placement="right"
      >
        <el-input v-model="form.maxOverlap"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="角度范围">
      <el-tooltip
        class="item"
        effect="dark"
        content="角度范围(-180, 180)有旋转的时候需要。方法为matchPattern有效. 默认180"
        placement="right"
      >
        <el-input v-model="form.toleranceAngle"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="样式名称">
      <el-tooltip
        class="item"
        effect="dark"
        content="图层样式名.为空时，将由选择的实体的图层来决定"
        placement="right"
      >
        <el-input v-model="form.layer"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="匹配图层">
      <el-tooltip
        class="item"
        effect="dark"
        content="目标匹配的地图打开的图层"
        placement="right"
      >
        <el-input v-model="form.layeron"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item label="匹配尺寸">
      <el-tooltip
        class="item"
        effect="dark"
        content="匹配时的图像尺寸，默认10000"
        placement="right"
      >
        <el-input v-model="form.size"></el-input>
      </el-tooltip>
    </el-form-item>
    <el-form-item size="large">
      <el-button type="success" @click="confirm">确定</el-button>
      <el-button @click="close">取消</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import vjmap, { Map } from 'vjmap'
import { onMounted, reactive, toRaw } from 'vue'
import { doAction, changeActionUiStatus } from '#vjmap/lib/mapAction'
import vjcommon from 'vjcommon'
import { useAppStore } from '#vjmap/store/app'
const app = useAppStore()
const props = defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: {
      width: '400px',
      title: '实体目标检测'
    }
  },
  map: {
    type: Object,
    required: true
  }
})
let svc = props.map.getService()
let curParam = svc.currentMapParam() || {}
// 用地图的mapid和版本号和工作区名称做为key值，把数据保存起来，这里演示只是做数据保存到了localStorage,实际中请保存至后台数据库中
let key = `matchObjectDlg_${curParam.mapid}_${
  curParam.version
}${svc.getCurWorkspaceName()}`
// @ts-ignore
let cfg = app.tempConfig[key] || {}
const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
  objectIds: cfg.objectIds ?? '',
  objectBounds: cfg.objectBounds ?? '',
  method: cfg.method ?? 'matchPattern',
  maxCount: cfg.maxCount ?? 200,
  score: cfg.score ?? 0.6,
  size: cfg.size ?? 10000,
  canOverlap: cfg.canOverlap ?? false,
  maxOverlap: cfg.maxOverlap ?? 0.3,
  toleranceAngle: cfg.toleranceAngle ?? 180,
  layer: cfg.layer ?? '',
  layeron: cfg.layeron ?? ''
})
onMounted(() => {})

const select = async (isPointSel: boolean) => {
  // 在地图上拾取点
  let result = await doAction(async () => {
    await changeActionUiStatus({
      message: '请在图上选择要匹配的实体, 按右键 或回车 或 ESC 键退出选择!',
      disableButtons: true
    })

    let map = props.map as Map
    let antPathAnimateLine: any = map.getCustomKeyValue('matchAntPathAnimateLine')
    if (antPathAnimateLine) {
      antPathAnimateLine.remove()
      antPathAnimateLine = null
      map.setCustomKeyValue('matchAntPathAnimateLine', null)
    }

    let param: any = {}
    let res = await vjcommon.selectFeatures(map, true, isPointSel, isPointSel, true)
    vjcommon.clearHighlight(map)
    if (!res || res.length == 0) return
    const objectIds = res.map((f: any) => f.properties.objectid)
    const layeron = `(${Array.from(
      new Set(res.map((f: any) => f.properties.layerindex))
    ).join(',')})`
    const features = {
      type: 'FeatureCollection',
      features: res
    }
    let data = map.fromLngLat(features)
    let bounds = vjcommon.getGeoJsonBounds(data).scale(1.01) // 稍放大点
    param.objectIds = objectIds.join('||')
    param.objectBounds = `[${bounds.toString()}]`
    param.layeron = layeron

    await changeActionUiStatus({
      message: '',
      disableButtons: false
    })

    return param
  })
  if (result.sel == 'ok' && result.result) {
    form.objectIds = result.result.objectIds
    form.objectBounds = result.result.objectBounds
    form.layeron = result.result.layeron
  }
}
const close = () => {
  emit('cancel', null)
}

const confirm = () => {
  // @ts-ignore
  app.tempConfig[key] = toRaw(form) // 配置临时保存起来。下次打开，不用再输入了
  emit('confirm', toRaw(form))
}
</script>
