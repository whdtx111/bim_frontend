<template>
  <div class="wrapper">
    <div class="editor">
      <div>数据(格式为GeoJSON或格式为[[x1,y1],[x2,y2],...]数组,坐标为地理坐标)</div>
      <monaco-editor
        class="editor-content-data"
        :value="dataValue"
        ref="dataEditor"
      ></monaco-editor>
      <el-space wrap class="btngroup">
        <el-button
          type="primary"
          plain
          @click="item.click(map, dataEditor, btnCtx)"
          v-for="item in dataButtons"
        >
          {{ item.name }}
        </el-button>
        <el-switch v-model="isRectSel" active-text="框选" inactive-text="点选" />
      </el-space>
    </div>
    <div class="drawtool">
      <el-scrollbar class="collapse">
        <el-collapse v-model="activeNames">
          <el-collapse-item title="点" name="point">
            <el-space wrap>
              <el-button
                type="primary"
                plain
                @click="item.click(codeEditor)"
                v-for="item in pointButtons"
              >
                {{ item.name }}
              </el-button>
            </el-space>
          </el-collapse-item>
          <el-collapse-item title="线" name="linestring">
            <el-space wrap>
              <el-button
                type="primary"
                color="#626aef"
                plain
                @click="item.click(codeEditor)"
                v-for="item in lineButtons"
              >
                {{ item.name }}
              </el-button>
            </el-space>
          </el-collapse-item>
          <el-collapse-item title="面" name="polygon">
            <el-space wrap>
              <el-button
                type="success"
                plain
                @click="item.click(codeEditor)"
                v-for="item in polygonButtons"
              >
                {{ item.name }}
              </el-button>
            </el-space>
          </el-collapse-item>
          <el-collapse-item title="其他" name="collection">
            <el-space wrap>
              <el-button
                type="primary"
                color="#C44800"
                plain
                @click="item.click(codeEditor)"
                v-for="item in collButtons"
              >
                {{ item.name }}
              </el-button>
            </el-space>
          </el-collapse-item>
        </el-collapse>
      </el-scrollbar>
      <div>
        <el-checkbox
          v-model="isDrawLinePoint"
          label="绘制点时包括线上所有点"
        ></el-checkbox>
        <el-checkbox v-model="isClosedLine" label="线自动闭合"></el-checkbox>
      </div>
    </div>

    <div>
      <div>要执行的代码[内置变量: map当前地图对象, featureCollection左边数据集]</div>
      <monaco-editor
        class="editor-content-code"
        :value="codeValue"
        language="javascript"
        ref="codeEditor"
      ></monaco-editor>
      <el-space wrap class="btngroup">
        <el-button type="success" plain @click="runCode()">预览</el-button>
        <el-button type="info" plain @click="close()">关闭</el-button>
        <el-button type="primary" plain @click="save()">保存数据和代码</el-button>
        <el-dropdown @command="(id: string)=>load(id)">
          <el-button type="primary" plain>加载</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item :command="item.id" v-for="item in mapSaveDisplayIds">
                {{ item.name }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-button
          type="primary"
          plain
          :icon="Help"
          onclick="window.open('https://vjmap.com/guide/typescript.html','_blank')"
        >
          接口类型文档
        </el-button>
      </el-space>
    </div>
  </div>
</template>

<script setup lang="ts">
import vjmap, { Map } from 'vjmap'
import { ref, computed, reactive } from 'vue'
import MonacoEditor from '#vjmap/components/MonacoEditor.vue'
import { useData } from '#vjmap/lib/dataDisplay/dataBtnGroup'
import { usePoints } from '#vjmap/lib/dataDisplay/draw/points'
import { useLines } from '#vjmap/lib/dataDisplay/draw/lines'
import { usePolygons } from '#vjmap/lib/dataDisplay/draw/polygons'
import { useCollections } from '#vjmap/lib/dataDisplay/draw/collections'
import { emitter, getInput, showError } from '#vjmap/utils/ui'
import { doAction } from '#vjmap/lib/mapAction'
import { ElMessage } from 'element-plus'
import { Help } from '@element-plus/icons-vue'
// @ts-ignore
import * as vjthree from 'vjthree' // vjthree 和 THREE 对象将做为window全局变量
import { useAppStore } from '#vjmap/store/app'
const isDrawLinePoint = ref(false)
const isClosedLine = ref(false)
const isRectSel = ref(true)
const btnCtx = reactive({
  isRectSel
})
const props = defineProps({
  dialogify: {
    type: Object,
    required: false,
    default: {
      width: '1200px',
      title: '数据展示'
    }
  },
  map: {
    type: Object,
    required: true
  },
  dataValue: {
    type: String,
    required: false,
    default: ''
  },
  codeValue: {
    type: String,
    required: false,
    default: ''
  }
})
let dataEditor = ref(null)
let codeEditor = ref(null)
const app = useAppStore()
const map = props.map as Map

const activeNames = ref(['point', 'linestring', 'polygon', 'collection'])
const emit = defineEmits(['confirm', 'cancel'])

const { dataButtons } = useData()
const { pointButtons } = usePoints()
const { lineButtons } = useLines()
const { polygonButtons } = usePolygons()
const { collButtons } = useCollections()

const close = () => {
  emit('confirm', 'ok')
}

const convertArrayToGeoJson = (value: Array<[number, number]>) => {
  let colls: any = {
    type: 'FeatureCollection',
    features: []
  }
  // 点
  for (let i = 0; i < value.length; i++) {
    let item = value[i]
    if (Array.isArray(item) && item.length == 2 && typeof item[0] == 'number') {
      // 数组项格式为[x,y]，则为点
      colls.features.push({
        type: 'Feature',
        id: i + 1,
        properties: {
          index: i + 1
        },
        geometry: {
          type: 'Point',
          coordinates: item
        }
      })
    } else if (
      Array.isArray(item) &&
      Array.isArray(item[0]) &&
      typeof item[0][0] == 'number'
    ) {
      // 数组项格式为[[x1,y1], [x2,y2],...]，则为线
      colls.features.push({
        type: 'Feature',
        id: i + 1,
        properties: {
          index: i + 1
        },
        geometry: {
          type: 'LineString',
          coordinates: value[i]
        }
      })
    } else if (
      Array.isArray(item) &&
      Array.isArray(item[0]) &&
      Array.isArray(item[0][0]) &&
      typeof item[0][0][0] == 'number'
    ) {
      // 数组项格式为[[[x1,y1], [x2,y2],...]]，则为多边形
      colls.features.push({
        type: 'Feature',
        id: i + 1,
        properties: {
          index: i + 1
        },
        geometry: {
          type: 'Polygon',
          coordinates: value[i]
        }
      })
    }
  }
  return colls
}
const runCode = async () => {
  let dataEditorValue = (dataEditor.value as any).getValue()
  let featureCollection = JSON.parse(dataEditorValue)
  let codeEditorValue = (codeEditor.value as any).getValue()
  if (codeEditorValue == '') {
    showError('代码不能为空')
    return
  }
  // 通过新的方法创建异步函数
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
  // 使用
  const asyncFunc = new AsyncFunction(
    'vjmap',
    'map',
    'featureCollection',
    'isDrawLinePoint',
    'isClosedLine',
    'vjthree',
    codeEditorValue
  )
  try {
    // 如果是数组，则统一为geojson
    if (Array.isArray(featureCollection)) {
      featureCollection = convertArrayToGeoJson(featureCollection)
    }
    let funCb = await asyncFunc(
      vjmap,
      map,
      featureCollection,
      isDrawLinePoint.value,
      isClosedLine.value,
      vjthree
    )
    let { sel } = await doAction()
    let cnt = 0
    if (typeof funCb == 'object' && Array.isArray(funCb.param)) {
      cnt = funCb.param.length
    }
    if (sel == 'cancel') {
      // 调用取消的代码
      if (typeof funCb == 'object' && funCb.remove) {
        funCb.remove(funCb.param)
      }
      ElMessage({
        message: '已成功移除.' + (cnt ? ` ${cnt} 个` : ''),
        type: 'warning'
      })
    } else if (sel == 'ok') {
      ElMessage({
        message: '已成功增加.' + (cnt ? ` ${cnt} 个` : ''),
        type: 'success'
      })
    }
  } catch (err: any) {
    showError(err?.message as string)
  }
}

const save = async () => {
  try {
    let dataEditorValue = (dataEditor.value as any).getValue()
    let codeEditorValue = (codeEditor.value as any).getValue()
    if (codeEditorValue == '' && dataEditorValue == '') {
      showError('代码或数据不能都为空')
      return
    }
    let svc = map.getService()
    let mapid = svc.currentMapParam()?.mapid
    if (!mapid) return

    let name = (await getInput('保存', '请输入名称')) as string
    let id = name //vjmap.RandomID();
    app.addDataDisplayIdName(mapid, id, name)
    let key = `vj_data_code_${mapid}_${id}${svc.getCurWorkspaceName()}`
    let data = {
      data: dataEditorValue,
      code: codeEditorValue
    }
    localStorage.setItem(key, JSON.stringify(data))
    ElMessage({
      message: '已成功保存.' + name,
      type: 'success'
    })
  } catch (error) {}
}

const mapSaveDisplayIds = computed(() => {
  let mapid = map.getService().currentMapParam()?.mapid || ''
  return app.getDataDisplayIdName(mapid)
})

const load = (id: string) => {
  let mapid = map.getService().currentMapParam()?.mapid
  if (!mapid) return
  let key = `vj_data_code_${mapid}_${id}`
  let data = localStorage.getItem(key) as any
  try {
    data = JSON.parse(data)
    if (data.code) {
      // @ts-ignore
      codeEditor.value.setValue(data.code)
    }
    if (data.data) {
      // @ts-ignore
      dataEditor.value.setValue(data.data)
    }
  } catch (error) {}
}
</script>

<style lang="scss" scoped>
.wrapper {
  display: flex;
  flex-direction: row;
  padding: 3px;

  .editor {
    display: flex;
    flex-direction: column;
  }

  .drawtool {
    display: flex;
    flex-direction: column;
    width: 300px;
  }
  .collapse {
    height: 400px;
    padding: 3px;
    margin: 3px;
  }

  .btngroup {
    margin-top: 6px;
  }

  .editor-content-data {
    width: 450px;
    height: 380px;
    padding: 2px;
  }

  .editor-content-code {
    width: 500px;
    height: 420px;
    padding: 2px;
  }
}
</style>
