<template>
  <div>
    <div
      id="map-container"
      ref="mapContainer"
      class="vjmapgis-map"
      :style="{
        background: backgroundColor,
        width: `${mapWidth}px`,
        right: (!isSplit ? 0 : categoryTreeWidth) + 'px'
      }"
    >
      <div v-if="!props.mapId">
        <ElSelect
          v-model="selectedOption"
          placeholder="Select"
          size="small"
          style="width: 140px"
          class="switch-btn"
          @change="switchMap"
        >
          <ElOption
            v-for="item in app.projectDwgList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
        <div class="color-btn">
          <span class="color-label">背景改色</span>
          <ElColorPicker v-model="backgroundColor" @change="switchBackgroundColor" />
        </div>
        <div v-show="isMapModelRelated" class="control-btn">
          <div class="cut">
            <span class="text">剖切效果</span>
            <span>
              <ElSwitch v-model="isCut" @change="handleCutChange"></ElSwitch>
            </span>
          </div>
          <div class="reset-related">
            <ElButton type="text" @click="handleResetRelated">重置关联</ElButton>
          </div>
        </div>
      </div>
      <div v-if="!props.mapId" class="dwg-resizer" @mousedown="startResize"></div>

      <!-- 布局切换按钮 -->
      <ElButton
        v-if="isMapReady"
        type="primary"
        class="layout-switch-button"
        :style="tourStage.isShowDWG ? { top: '44px', left: '20px' } : {}"
        @click="openLayoutDialog"
      >
        <i class="iconfont icon-buju"></i>
      </ElButton>
    </div>

    <div v-if="isMapReady" style="z-index: 2" class="mapui">
      <SideBar v-if="curAction == 'free'"></SideBar>
      <AnnoBar v-if="curAction == 'annotataion'"></AnnoBar>
    </div>

    <!-- 布局选择对话框 -->
    <MapLayoutDialog
      v-model="showLayoutDialog"
      :layouts="layoutList"
      @confirm="handleLayoutSelect"
      @cancel="showLayoutDialog = false"
    />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, provide, watch } from 'vue'
import vjmap from 'vjmap'
import vjcommon from 'vjcommon'
import ToolTip from '~~/components/vjmap/ToolTip'
import 'vjmap/dist/vjmap.min.css'
import './style/custom.css'
import { emitter, showError, showConfirm } from '#vjmap/utils/ui'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { createApp } from 'vue'
import { useDrawTool } from '#vjmap/lib/drawtool'
import { runMeasureCmd } from '#vjmap/lib/mapMeasure'
import SideBar from '#vjmap/views/MapUI/SideBar.vue'
import AnnoBar from '#vjmap/views/MapUI/AnnoBar.vue'
import MapLayoutDialog from './MapLayoutDialog.vue'
import { useAppStore } from '#vjmap/store/app'
import { dwgList } from '~~/lib/auth/services/model'
import { Document } from '@element-plus/icons-vue'
import { ElLoading, ElMessage } from 'element-plus'
import {
  useInjectedViewer,
  useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { useSelectionUtilities } from '~~/lib/viewer/composables/ui'

const { setSelectionFromObjectIds } = useSelectionUtilities()

const {
  ui: { vjData, revitData, categoryTreeWidth, vjWidth }
} = useInjectedViewerState()
const app = useAppStore()

const { instance: viewer } = useInjectedViewer()
const map = ref(null)
const mapService = ref(null)
const selectedOption = ref('')

const drawTool = ref(null)
const isMapReady = ref(false)
const curAction = ref('free')
const backgroundColor = ref('#111E3B')

const isCut = ref(true)
const showLayoutDialog = ref(false)
const layoutList = ref([])

const isMapModelRelated = ref(false)
const route = useRoute()

provide('getMap', () => map.value)

const tourStage = useTourStageState()

const emits = defineEmits(['unRelatedPop', 'init'])
const props = defineProps({
  mapId: {
    type: String,
    required: true
  },
  width: {
    type: Number,
    default: null
  },
  isSplit: {
    type: Boolean
  }
})

const mapContainer = ref(null)

const switchMap = async (one) => {
  emits('init')
  await map.value.switchMap(
    {
      mapid: one,
      mapopenway: vjmap.MapOpenWay.GeomRender,
      style: vjmap.openMapDarkStyle()
    },
    true,
    true
  )
  app.curMapId = one
  try {
    await LinkageData()
    // 切换地图后重新获取布局列表
    console.log('地图切换完成，重新获取布局列表...')
    await getLayoutList()
    console.log('地图切换后布局列表:', layoutList.value)
  } catch (error) {
    showError('联动数据获取失败!', error)
  }
}

const switchBackgroundColor = (color) => {}

const LinkageData = async (svc) => {
  //拉取所有的xdata
  const query = await mapService.value.conditionQueryFeature({
    condition: `1=1`,
    fields: 'id,envelop,xdata',
    limit: 100000
  })

  vjData.value.vjId2RevitId = []
  vjData.value.revitId2VjId = []

  for (const one of query.result) {
    const elementId = getRevitElementId(one.xdata)
    if (elementId > 0) {
      vjData.value.vjId2RevitId[one.id] = elementId
      vjData.value.revitId2VjId[elementId] = {
        id: one.id,
        envelop: one.envelop
      }
    }
  }
}

const mapWidth = computed(() => {
  function vwToPx(vwValue) {
    // 视口宽度的1%乘以vw值
    return (window.innerWidth * vwValue) / 100
  }

  return vwToPx(vjWidth.value) - (!props.isSplit ? 0 : categoryTreeWidth.value)
})

watch(
  () => route.params.modelId,
  async (newModelId, oldModelId) => {
    if (newModelId !== oldModelId) {
      await reFreshDwgList()

      if (!map.value) {
        await initVj()
      }
      await switchMap(selectedOption.value)
    }
  }
)

watch(
  () => props.width,
  (newWidth, oldWidth) => {
    if (newWidth !== null) {
      vjWidth.value = newWidth
    } else {
      vjWidth.value = 50
    }
  },
  { immediate: true }
)

const reFreshDwgList = async () => {
  const projectId = route.params.id
  const modelString = route.params.modelId
  const modelIds = modelString.split(',')
  //pinia的本地存储有问题  先每次拉取吧
  const list = await dwgList({ projectId })
  const projectDwgList = modelIds.includes('all')
    ? list.data
    : list.data.filter((x) => {
        if (x.objectId && x.objectId.length > 0) {
          for (const modelId of modelIds) {
            if (x.objectId.includes(modelId)) {
              return true
            }
          }
        }
        return false
      })
  app.projectDwgList = projectDwgList.map((item) => {
    return {
      label: item.name,
      value: item.mapId,
      detail: item.detail
    }
  })
  if (app.projectDwgList.length === 0) {
    selectedOption.value = null
    if (map.value) {
      map.value.remove()
    }
    if (mapService.value) {
      mapService.value = null
    }
    vjData.value.map = null
    isMapReady.value = false
    return
  }
  if (props.mapId) {
    selectedOption.value = props.mapId
  } else {
    selectedOption.value = app.projectDwgList[0].value
  }
}

const initVj = async () => {
  const projectId = route.params.id
  let env = {}
  env = {
    serviceUrl: app.serviceUrl,
    accessToken: app.accessToken,
    exampleMapId: selectedOption.value
  }
  if (!env.exampleMapId) {
    return
  }
  app.curProjectId = projectId
  app.setCurMapIdVer(env.exampleMapId)

  emitter.on('changeUiAction', (a) => {
    curAction.value = a
  })
  const svc = new vjmap.Service(env.serviceUrl, env.accessToken)
  mapService.value = svc
  const res = await svc.openMap({
    mapid: env.exampleMapId,
    mapopenway: vjmap.MapOpenWay.GeomRender,
    style: vjmap.openMapDarkStyle(),
    version: 'v1'
  })
  if (res.error) {
    console.error(res.error)
    return
  }
  const mapExtent = vjmap.GeoBounds.fromString(res.bounds)
  const prj = new vjmap.GeoProjection(mapExtent)

  const newMap = new vjmap.Map({
    container: 'map-container',
    style: svc.vectorStyle(),
    center: prj.toLngLat(mapExtent.center()),
    zoom: 1,
    pitch: 0,
    renderWorldCopies: false,
    pitchWithRotate: false
  })
  emit.on(MessageType.REFRESH_VJ, () => {
    console.log('vjmap resize')
    nextTick(() => {
      newMap.resize()
    })
  })
  vjData.value.origin = {
    x: mapExtent.center().x,
    y: mapExtent.center().y
  }
  console.log('地图中点', mapExtent.center())
  vjData.value.map = newMap
  map.value = newMap
  isMapReady.value = true

  newMap.attach(svc, prj)
  await newMap.onLoad()

  console.log('地图加载完成，准备获取布局列表')

  //地图点击监听
  //   handleMapClick(newMap)

  const popup = new vjmap.Popup({ offset: 15 })

  newMap.enableVectorLayerHoverHighlight(async (eventName, feature, layer, e) => {
    if (eventName === 'mouseleave') {
      popup.remove()
      return
    }
    const layers = svc.getMapLayers()
    const { entTypeIdMap } = await svc.getConstData()
    const prop = feature.properties
    if (!feature || !prop) return
    prop.layerName = layers[prop.layer].name
    prop.typeName = entTypeIdMap[prop.type]
    prop.id = feature.id
    vjData.value.section = prop.id
    vjData.value.sectionElementId = vjData.value.vjId2RevitId[vjData.value.section]
    const toolTipInstance = createApp(ToolTip, { prop })
    const toolTipElement = document.createElement('div')
    toolTipInstance.mount(toolTipElement)
    popup.setLngLat(e.lngLat).setDOMContent(toolTipElement).addTo(newMap)
  })
  drawTool.value = useDrawTool(newMap)
  newMap.setMenu((event) => {
    return new vjmap.ContextMenu({
      event: event.originalEvent,
      theme: 'light', //light
      items: [
        {
          label: '联动',
          onClick: () => {
            const sp_objId = revitData.value.revitId2Id[vjData.value.sectionElementId]
            if (sp_objId) {
              viewer.zoom([sp_objId])
              setSelectionFromObjectIds([sp_objId])
            } else {
              if (!unref(isMapModelRelated)) {
                emits('unRelatedPop')
              } else {
                //这里替换成修改后的坐标系
                const bounds = map.value.getGeoBounds()
                const leftBottom = bounds.leftBottom()
                const origin = {
                  x: leftBottom.x + bounds.width() / 2,
                  y: leftBottom.y + bounds.height() / 2
                }
                const { x, y } = map.value.fromLngLat(event.lngLat)
                viewer.diagramModelLinkage.recevieV2ToZoom({
                  x: x - origin.x,
                  y: y - origin.y
                })
              }
            }
          }
        },
        {
          label: '绘图工具栏',
          onClick: () => {
            drawTool.value.showHideDrawTool()
          }
        },
        { type: 'seperator' },
        {
          label: '标绘批注',
          onClick: () => {
            emitter.emit('activeSideBarTabs', {
              name: 'Annotation'
            })
          }
        },
        { type: 'seperator' },
        {
          label: '图层',
          onClick: () => {
            emitter.emit('activeSideBarTabs', {
              name: 'LayerManage'
            })
          }
        },
        { type: 'seperator' },
        {
          type: 'submenu',
          label: '测量',
          items: [
            {
              label: '单位标定',
              onClick: () => {
                runMeasureCmd(newMap, 'calibration')
              }
            },
            {
              label: '测量距离',
              onClick: () => {
                runScaleCommand(newMap, 'measureDist')
              }
            },
            {
              label: '测量面积',
              onClick: () => {
                runScaleCommand(newMap, 'measureArea')
              }
            },
            {
              label: '测量角度',
              onClick: () => {
                runScaleCommand(newMap, 'measureAngle')
              }
            },
            {
              label: '测量坐标',
              onClick: () => {
                runMeasureCmd(newMap, 'measureCoordinate')
              }
            }
          ]
        },
        {
          label: '取消测量',
          onClick: () => {
            runMeasureCmd(newMap, 'measureCancel')
          }
        }
      ]
    })
  })
  await LinkageData()

  // 确保在地图完全加载后获取布局列表
  console.log('开始获取布局列表...')
  await getLayoutList()
  console.log('布局列表获取完成:', layoutList.value)

  emitter.on('resetVjMapMark', () => {
    newMap.removeMarkers()
  })
  emitter.on('exportVjMapToPdf', (data) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    handleExportPdf(data)
  })
  emitter.on('related', (isRelated) => {
    isMapModelRelated.value = isRelated
  })
}

const handleCutChange = () => {
  viewer.diagramModelLinkage.enabled = unref(isCut)
}

const runScaleCommand = (newMap, action) => {
  if (app.isScaleSet()) {
    runMeasureCmd(newMap, action)
  } else {
    showConfirm('请先手动标定单位再进行测量', `未标定单位`, '去标定')
      .then(() => {
        runMeasureCmd(newMap, 'calibration')
      })
      .catch(() => {
        console.log('cancel')
      })
  }
}
const handleResetRelated = () => {
  isMapModelRelated.value = false
  isCut.value = true
  handleCutChange()
  emits('init')
}

// 布局相关方法
const getLayoutList = async () => {
  try {
    // 确保 map 和 service 都已初始化
    if (!map.value || !map.value.getService) {
      console.log('地图未初始化，无法获取布局')
      return
    }

    const service = map.value.getService()
    if (!service) {
      console.log('地图服务未初始化')
      return
    }

    const param = service.currentMapParam()
    console.log('当前地图参数:', param)
    console.log('地图ID:', param?.mapid, '版本:', param?.version)

    const layouts = param?.layouts ?? []
    console.log('获取到的原始布局列表:', layouts)
    console.log('布局数量:', layouts.length)

    // 把默认的模型空间也加上（保持与参考实现一致）
    const allLayouts = ['模型空间', ...layouts]
    layoutList.value = allLayouts.map((layout, index) => ({
      layout,
      index // 添加索引便于调试
    }))
    console.log('最终布局列表:', layoutList.value)
    console.log('总布局数量（包括模型空间）:', layoutList.value.length)
  } catch (error) {
    console.error('获取布局列表失败:', error)
    // 设置默认值
    layoutList.value = [{ layout: '模型空间', index: 0 }]
  }
}

const openLayoutDialog = async () => {
  // 打开对话框前重新获取一次布局列表，确保数据最新
  console.log('打开布局对话框，重新获取布局列表')

  // 显示加载提示
  const loadingInstance = ElLoading.service({
    text: '正在获取布局列表...',
    background: 'rgba(0, 0, 0, 0.7)'
  })

  try {
    await getLayoutList()
    showLayoutDialog.value = true
  } finally {
    loadingInstance.close()
  }
}

const handleLayoutSelect = async (result) => {
  if (result && result.cancel) return

  try {
    if (result.isExportLayout) {
      // 导出布局功能
      const service = map.value.getService()
      const param = service.currentMapParam()

      ElMessage({
        type: 'success',
        message: '正在导出中，请耐心等候'
      })

      const exportRes = await service.cmdExportLayout({
        mapid: param?.mapid ?? '',
        version: param?.version,
        layoutIndex: result.layoutIndex
      })

      if (exportRes.error) {
        showError(exportRes.error)
        return
      }

      if (exportRes.fileid) {
        // 处理导出的文件
        showError('导出成功，文件ID: ' + exportRes.fileid)
      }
      return
    }

    const layoutIndex = result
    if (layoutIndex < 0) return

    // 显示切换加载状态
    const loadingInstance = ElLoading.service({
      text: `正在切换到布局: ${layoutList.value[layoutIndex]?.layout}...`,
      background: 'rgba(0, 0, 0, 0.7)'
    })

    try {
      // 获取当前地图参数
      const service = map.value.getService()
      const param = service.currentMapParam()
      console.log(
        '准备切换到布局索引:',
        layoutIndex,
        '布局名:',
        layoutList.value[layoutIndex]?.layout
      )

      // 关键：切换至新的布局 - 使用内存模式
      await map.value.switchMap(
        {
          mapid: param?.mapid || app.curMapId,
          version: param?.version,
          mapopenway: vjmap.MapOpenWay.Memory, // 必须使用内存模式
          layoutIndex // 直接使用索引值，不需要减1
        },
        true
      ) // 注意：只传两个参数

      // 调整地图视图以适应新布局
      map.value.fitMapBounds()

      console.log('布局切换成功:', layoutList.value[layoutIndex]?.layout)

      ElMessage({
        type: 'success',
        message: `已切换到布局: ${layoutList.value[layoutIndex]?.layout}`,
        duration: 2000
      })
    } finally {
      loadingInstance.close()
    }
  } catch (error) {
    console.error('布局切换失败:', error)
    showError('布局切换失败!', error.message || error)
  }
}

const handleMapClick = (newMap) => {
  newMap.on('click', (mapMouseEvent) => {
    //鼠标单击点坐标
    const { lngLat, point } = mapMouseEvent
    if (newMap.getMarkers().length < 2) {
      const marker = new vjmap.Marker()
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      marker.setLngLat(lngLat).addTo(newMap)
    }

    if (newMap.getMarkers().length === 2) {
      const [point1, point2] = newMap.getMarkers()
      viewer.diagramModelLinkage.receiveV2FromVjmap(
        newMap.fromLngLat(point1.getLngLat()),
        newMap.fromLngLat(point2.getLngLat())
      )
    }
    console.log(point)
  })
}

const handleDrawPoint = async ({ map }) => {
  const opts = vjmap.cloneDeep(vjmap.Draw.defaultOptions())
  opts.isActionDrawMode = true // 按钮都隐藏，界面用自己的
  const snapObj = {}
  // 如果是为cad为底图，则可以捕捉dwg图上的点
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await vjcommon.getMapSnapPoints(map, snapObj)
  const draw = map.getDrawLayer()
  const getDrawOptions = () => {
    const mapSnapFeatures = snapObj.features
    let drawFeatures = []
    if (typeof draw !== 'undefined') {
      drawFeatures = draw.getAll().features
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return {
      ...opts,
      snap: true, // 是否启用捕捉节点
      guides: true, // 是否启用捕捉网格
      api: {
        getSnapFeatures: {
          ...snapObj,
          features: [...mapSnapFeatures, ...drawFeatures]
        } //捕捉地图上的数据点 要捕捉的数据项在后面，通过属性features赋值
      }
    }
  }
  //直接画两个点
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await vjcommon.drawPoint(
    map,
    draw,
    { ...getDrawOptions() },
    {
      color_inactive: '#00ffff', // 编辑模式活动状态下点的颜色
      color_static: '#00ffff', // 预览模式活动状态下点的颜色
      radius_inactive: 5, // 编辑模式活动状态下点的半径
      radius_static: 5 // 预览模式活动状态下点的半径
    }
  )
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await vjcommon.drawPoint(
    map,
    draw,
    { ...getDrawOptions() },
    {
      color_inactive: '#00ffff', // 编辑模式活动状态下点的颜色
      color_static: '#00ffff', // 预览模式活动状态下点的颜色
      radius_inactive: 5, // 编辑模式活动状态下点的半径
      radius_static: 5 // 预览模式活动状态下点的半径
    }
  )
}

onMounted(async () => {
  await reFreshDwgList()
  await initVj()
})

onUnmounted(() => {
  if (map.value) {
    map.value.remove()
  }
  if (mapService.value) {
    mapService.value = null
  }
  vjData.value.map = null
  isMapReady.value = false
  isMapModelRelated.value = false
  // emitter.off('changeUiAction', changeUiAction)
})

const getRevitElementId = (jsonString) => {
  try {
    const jsonArray = JSON.parse(jsonString)
    let index1070 = -1
    // 遍历数组寻找 {"1070": 1}
    for (let i = 0; i < jsonArray.length; i++) {
      if (jsonArray[i]['1070'] === 1) {
        index1070 = i
        break // 找到后立即停止循环
      }
    }
    const valueOf1000 = ''
    if (index1070 !== -1) {
      // 确保已找到索引
      for (let j = index1070 + 1; j < jsonArray.length; j++) {
        if ('1000' in jsonArray[j]) {
          return jsonArray[j]['1000']
        }
      }
    }
  } catch (error) {}
  return -1
}

const startWidth = ref(0)
const startX = ref(0)
const MAX_VJ_WIDTH = 60
const MIN_VJ_WIDTH = 20

const startResize = (event) => {
  const viewportWidth = window.innerWidth // 获取视口宽度
  startX.value = (event.pageX / viewportWidth) * 100 // 转换初始X为vw
  startWidth.value = vjWidth.value // startWidth使用vw，直接赋值
  document.documentElement.addEventListener('mousemove', doResize)
  document.documentElement.addEventListener('mouseup', stopResize)
}

const doResize = (event) => {
  window.getSelection()?.removeAllRanges()

  const viewportWidth = window.innerWidth // 获取视口宽度
  const currentX = (event.pageX / viewportWidth) * 100 // 当前鼠标位置转换为vw
  const diffVw = currentX - startX.value // 计算vw单位下的差值

  let newWidthVw = startWidth.value - diffVw // 使用vw单位计算新宽度
  const realMax = MAX_VJ_WIDTH + (categoryTreeWidth.value / viewportWidth) * 100
  //实际宽度要减去右侧的 right
  const realMin = MIN_VJ_WIDTH + (categoryTreeWidth.value / viewportWidth) * 100
  //实际宽度要减去右侧的 right

  // 应用最大宽度限制
  if (newWidthVw > realMax) {
    newWidthVw = realMax
  } else if (newWidthVw < realMin) {
    newWidthVw = realMin // 添加最小宽度限制
  }

  vjWidth.value = newWidthVw // 直接更新vjWidth为新的vw值
}

const stopResize = () => {
  document.documentElement.removeEventListener('mousemove', doResize)
  document.documentElement.removeEventListener('mouseup', stopResize)
  emit.emit(MessageType.REFRESH_VJ) // 触发更新视图或数据的事件
  emit.emit(MessageType.REFRESH_3DView)
}

defineExpose({
  handleDrawPoint
})
</script>

<style scoped lang="scss">
#map-container {
  height: calc(100vh - 6rem);
  margin-top: 6rem;
  float: right;
  background: #022b4f;
}

.switch-btn {
  position: absolute;
  top: 10px;
  left: 20px;
  z-index: 990;
}

.color-btn {
  position: absolute;
  background-color: white;
  /* 设置白色背景 */
  border-radius: 4px;
  /* 圆角边框 */
  padding-bottom: 1px;
  top: 9px;
  left: 170px;
  z-index: 990;
}

.control-btn {
  position: absolute;
  background-color: white;
  border-radius: 4px;
  padding-bottom: 1px;
  top: 9px;
  left: 266px;
  z-index: 990;
  display: flex;
  justify-content: center;
  padding-left: 10px;
  width: 176px;
  gap: 12px;

  .cut {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.color-label {
  line-height: 1;
  font-size: 13px;
  color: #606266;
  padding: 3px 2px;
  margin: 0 1px 2px 4px;
  /* 根据需要调整内边距 */
}

.dwg-resizer {
  width: 6px;
  /* Width of the resizer */
  height: 100%;
  background-color: darkgray;
  cursor: col-resize;
  /* Cursor changes to indicate resizing */
  order: 1;
  /* Place the resizer on the left side */
  z-index: 999;
  position: absolute;
}

.layout-switch-button {
  position: absolute;
  top: 19px;
  left: 68px;
  z-index: 991;
  padding: 0;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  width: 32px;
  height: 32px;
  font-size: 10px;
  gap: 2px;
  background: #fff;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  color: #333333 !important;
}

.layout-switch-button .iconfont {
  color: #333333;
  width: 24px;
  height: 24px;
  font-size: 20px;
  display: inline-flex;
  justify-content: center;
  align-items: center;
}
</style>
