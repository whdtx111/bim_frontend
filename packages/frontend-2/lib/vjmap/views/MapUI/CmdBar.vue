<template>
  <ElButtonGroup class="btn-bar">
    <ElTooltip effect="dark" content="全图显示" placement="top">
      <ElButton plain :icon="FullScreen" @click="map.fitMapBounds()"></ElButton>
    </ElTooltip>
    <ElTooltip effect="dark" placement="bottom">
      <template #content>
        <ElImage style="width: 200px; height: 200px" :src="getQrcodeUrl()" />
        <br />
        <span style="color: greenyellow; font-size: 16px">
          手机扫一扫,在移动端看效果！
        </span>
      </template>
      <ElButton>
        <SvgIcon name="qrcode" :width="16" :height="16" color="#0000ff"></SvgIcon>
      </ElButton>
    </ElTooltip>
    <ElButton @click="activeTabs('LayerManage')">
      <SvgIcon name="layer-group" :width="16" :height="16" color="#0000ff"></SvgIcon>
      图层管理
    </ElButton>
    <ElButton @click="activeTabs('Property')">
      <SvgIcon name="property" :width="16" :height="16" color="#0000ff"></SvgIcon>
      属性面板
    </ElButton>
    <ElButton @click="activeTabs('ViewPort')">
      <SvgIcon name="viewport" :width="16" :height="16" color="#0000ff"></SvgIcon>
      视图管理
    </ElButton>
    <ElButton @click="drawTool.showHideDrawTool()">
      <SvgIcon name="drawing" :width="16" :height="16" color="#0000ff"></SvgIcon>
      绘图工具
    </ElButton>
    <ElTooltip effect="dark" placement="bottom" content="更多绘图功能">
      <ElButton @click="gotoDrawVisual">
        <SvgIcon name="draw" :width="24" :height="24" color="#0000ff"></SvgIcon>
      </ElButton>
    </ElTooltip>
    <ElButton @click="activeTabs('Annotation')">
      <SvgIcon name="annotation" :width="16" :height="16" color="#0000ff"></SvgIcon>
      图纸批注
    </ElButton>
    <ElTooltip effect="dark" placement="bottom" content="数据查询可视化">
      <ElButton @click="gotoQueryVisual">
        <SvgIcon name="query" :width="18" :height="22" color="#0000ff"></SvgIcon>
      </ElButton>
    </ElTooltip>
    <ElButton @click="showDataDisplayDlg(map)">
      <SvgIcon name="datadisplay" :width="16" :height="16" color="#0000ff"></SvgIcon>
      数据展示
    </ElButton>
    <ElButton @click="gotoMapVisual">
      <SvgIcon name="visual" :width="16" :height="16" color="#0000ff"></SvgIcon>
      地图可视化
    </ElButton>
    <ElButton @click="gotoMapOverlay">
      <SvgIcon name="mapoverlay" :width="16" :height="16" color="#0000ff"></SvgIcon>
      地图叠加
    </ElButton>
    <ElDropdown @command="(cmd: string) => runMeasureCmd(map, cmd)">
      <ElButton>
        <SvgIcon name="measure" :width="16" :height="16" color="#0000ff"></SvgIcon>
        测量
      </ElButton>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem command="measureDist">测量距离</ElDropdownItem>
          <ElDropdownItem command="measureArea">测量面积</ElDropdownItem>
          <ElDropdownItem command="measureAngle">测量角度</ElDropdownItem>
          <ElDropdownItem command="measureCoordinate">测量坐标</ElDropdownItem>
          <ElDropdownItem command="measureCancel">取消测量</ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
    <ElDropdown @command="(cmd: string) => runOtherCmd(cmd)">
      <ElButton>
        <SvgIcon name="other" :width="16" :height="16" color="#0000ff"></SvgIcon>
        更多功能
      </ElButton>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem command="clipBoundsToNewMap">
            选择裁剪范围生成新的图形
          </ElDropdownItem>
          <ElDropdownItem command="processToNewMap">在线图形处理</ElDropdownItem>
          <ElDropdownItem command="addWebMapLayerAuto">
            与互联网地图自动叠加
          </ElDropdownItem>
          <ElDropdownItem command="addWebMapLayerFourParamter">
            与互联网地图四参数叠加
          </ElDropdownItem>
          <ElDropdownItem command="mapMathchObject">实体目标检测</ElDropdownItem>
          <ElDropdownItem command="updateStyleBlue">高科技蓝主题样式</ElDropdownItem>
          <ElDropdownItem command="updateStyleGray">灰色主题样式</ElDropdownItem>
          <ElDropdownItem command="updateStyleDefault">默认主题样式</ElDropdownItem>
          <ElDropdownItem command="showLineWidth">显示线宽</ElDropdownItem>
          <ElDropdownItem command="hideLineWidth">不显示线宽</ElDropdownItem>
          <ElDropdownItem command="mapLayout">查看图纸布局空间</ElDropdownItem>
          <ElDropdownItem command="mapSlice">
            图形缓存切片(需root权限token)
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
  </ElButtonGroup>

  <ElAutocomplete
    v-model="searchText"
    placeholder="搜索图中的文字"
    :suffix-icon="Search"
    :fetch-suggestions="querySearchAsync"
    clearable
    style="width: 150px"
    @select="handleSearchText"
  />
  <ElSwitch
    v-model="app.lightTheme"
    inline-prompt
    active-color="#000080"
    inactive-color="#0EFFFF"
    active-text="暗"
    inactive-text="亮"
    class="themeswitch"
    @change="themeChange"
  />
</template>

<script setup lang="ts">
import { FullScreen, Search } from '@element-plus/icons-vue'
import { ref, inject } from 'vue'
import vjmap, { Map, Draw, Control, GeoPoint, LngLat, GeoPointLike } from 'vjmap'
import { useAppStore } from '#vjmap/store/app'
import { emitter, showError } from '#vjmap/utils/ui'
import { useDrawTool } from '#vjmap/lib/drawtool'
import { showDataDisplayDlg } from '#vjmap/lib/dataDisplay'
import { useSearchText } from '#vjmap/lib/search'
import { ElMessage, ElMessageBox } from 'element-plus'
import { dialog } from '#vjmap/lib/dialog'
import webMapLayerAuto from '#vjmap/views/Dialog/webMapLayerAuto.vue'
import webMapLayerFourParamter from '#vjmap/views/Dialog/webMapLayerFourParamter.vue'
import {
  addTiandituMap,
  addGaodeMap,
  removeWebMapLayer
} from '#vjmap/lib/webmap/weblayer'
import { clipBoundsCreateMap, composeCreateMap } from '#vjmap/lib/mapCompose'
import { runMeasureCmd } from '#vjmap/lib/mapMeasure'
import router from '#vjmap/router'
import mapSliceSetting from '../Dialog/mapSliceSetting.vue'
import mapLayouts from '../Dialog/mapLayouts.vue'
import objectMatch from '../Dialog/objectMatch.vue'

import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
const {
  ui: { vjData }
} = useInjectedViewerState()
const map = vjData.value.map

const app = useAppStore()
const drawTool = useDrawTool(map)
const { searchText, querySearchAsync, handleSearchText } = useSearchText(map)

const themeChange = async () => {
  await map.updateStyle(map.getService(), {
    backcolor: app.lightTheme ? 0xffffff : 0 //深色为黑色，浅色为白色
  })
  emitter.emit('themeChange', app.lightTheme) // 主题改变
}

const activeTabs = (tabname: string, param?: object) => {
  emitter.emit('activeSideBarTabs', {
    name: tabname,
    ...param
  })
}

const runOtherCmd = (cmd: string) => {
  if (cmd == 'updateStyleBlue') {
    map.updateStyle(map.getService(), {
      name: 'styleBlue',
      expression:
        'var color := gFilterCustomTheme(gInColorRed, gInColorGreen, gInColorBlue, 200, 200, 0.1);gOutColorRed[0] := gRed(color);gOutColorGreen[0] := gGreen(color);gOutColorBlue[0] := gBlue(color);'
    })
  } else if (cmd == 'updateStyleGray') {
    map.updateStyle(map.getService(), {
      name: 'styleGray',
      expression:
        'var color := gFilterMaxAvg(gInColorRed, gInColorGreen, gInColorBlue);gOutColorRed[0] := gRed(color);gOutColorGreen[0] := gGreen(color);gOutColorBlue[0] := gBlue(color);'
    })
  } else if (cmd == 'updateStyleDefault') {
    map.updateStyle(map.getService(), {
      name: 'styleDefault',
      backcolor: map.getService().currentMapParam()?.darkMode ? 0 : 0xffffff,
      expression: ''
    })
  } else if (cmd == 'showLineWidth') {
    map.updateStyle(map.getService(), {
      name: 'styleShowLineWidth',
      backcolor: map.getService().currentMapParam()?.darkMode ? 0 : 0xffffff,
      lineweight: [1] // 所有设置都设置为显示线宽，如果低级别要关闭线宽，高线别要显示线宽，可以设置为[0,0,0,0,1] 表示到5级才显示线宽
    })
  } else if (cmd == 'hideLineWidth') {
    map.updateStyle(map.getService(), {
      name: 'styleHideLineWidth',
      backcolor: map.getService().currentMapParam()?.darkMode ? 0 : 0xffffff,
      lineweight: [0] // 所有设置都设置为不显示线宽，如果低级别要关闭线宽，高线别要显示线宽，可以设置为[0,0,0,0,1] 表示到5级才显示线宽
    })
  } else if (cmd == 'addWebMapLayerAuto') {
    addWebMapLayerAuto()
  } else if (cmd == 'addWebMapLayerFourParamter') {
    addWebMapLayerFourParamter()
  } else if (cmd == 'clipBoundsToNewMap') {
    clipBoundsToNewMap()
  } else if (cmd == 'processToNewMap') {
    processToNewMap()
  } else if (cmd == 'mapSlice') {
    mapSlice()
  } else if (cmd == 'mapLayout') {
    mapLayout()
  } else if (cmd == 'mapMathchObject') {
    mapMathchObject()
  }
}

// 图形缓存切片
const mapSlice = async () => {
  const svc = map.getService()
  const param = svc.currentMapParam()
  const res = await dialog({
    is: mapSliceSetting,
    showBtn: false,
    props: {
      mapid: param?.mapid,
      version: param?.version,
      layer: param?.layer,
      ismvt: map.hasVectorLayer() ? 1 : 0
    }
  })
  if (res && res.cancel) return

  try {
    const result = await svc.cmdSliceLayer({
      /** 地图ID(为空时采用当前打开的mapid). */
      mapid: res.mapid,
      /** 地图版本(为空时采用当前打开的地图版本). */
      version: res.version,
      /** 图层名称（为空时采用当前打开的地图图层名称).如果为数组时，表示对多个图层进行切片 */
      layer: res.layer,
      /** 级别（切的第几级）, 如果为数组时，layer也必须是数组，一一对应 */
      zoom: res.zoom,
      /** 是否是矢量切片，如果否则为栅格瓦片切片. 如果为数组时，layer也必须是数组，一一对应 */
      ismvt: res.ismvt === 1 ? true : false,
      /** 繁忙时一次批处理等待时间. */
      busyBatchSleepMs: res.busyBatchSleepMs || 10,
      /** 是否取消所有的切片（正在切时有效）. */
      isAllCancel: res.isAllCancel
    })
    ElMessage({
      message:
        '已成功提交图形缓存切片，切片进度请查看系统运行日志！' + JSON.stringify(result),
      type: 'success'
    })
  } catch (error) {
    showError('切片失败！', error)
  }
}

// 与互联网地图自动叠加
const addWebMapLayerAuto = async () => {
  // 获取中心点，要叠加互联网地图要求是地理坐标X是8位，Y是7位，如果X没有带系的话，X可以是6位
  const center = map.fromLngLat(map.getCenter())
  const strX = parseInt(center.x) + ''
  const xLen = strX.length
  const yLen = (parseInt(center.y) + '').length
  if (!(yLen == 7 && (xLen == 6 || xLen == 8))) {
    ElMessage({
      message:
        '要叠加互联网地图要求是地理坐标X是8位，Y是7位，如果X没有带系的话，X可以是6位.',
      type: 'warning'
    })
    return
  }

  const res = await dialog({
    is: webMapLayerAuto,
    showBtn: false,
    props: {
      xFirstTwo: xLen == 8 ? strX.substring(0, 2) : ''
    }
  })
  if (res && res.cancel) return
  const xFirstTwo = res.xFirstTwo
  if (!xFirstTwo) {
    ElMessage({
      message: '必须要输入X坐标的前两位才能进行坐标转换',
      type: 'warning'
    })
    return
  }
  let crs = vjmap.transform.EpsgCrsTypes.CGCS2000
  if (res.crs == 54) {
    crs = vjmap.transform.EpsgCrsTypes.Beijing54
  } else if (res.crs == 80) {
    crs = vjmap.transform.EpsgCrsTypes.Xian80
  }
  const transform = xLen == 6 && +res.xFirstTwo < 100 // 如果x只有6位，则需要叠加前对cad图进行一个带系平移操作，并且只有两位
  removeWebMapLayer(map) // 先移除所有互联网地图图层

  if (res.webmaptype > 0) {
    // 把cad全图级别设置大点，这样地图缩小的时候，能看更多的互联网地图
    const initZoom = +res.fullZoomLevel

    const svc = map.getService()
    await map.updateStyle(svc, {
      name: 'styleWebMap',
      backcolor: res.webmaptype % 2 == 0 ? 0 : 0xffffff,
      clipbounds: Math.pow(2, initZoom),
      mapid: svc.currentMapParam()?.mapid,
      version: svc.currentMapParam()?.version
    })
    map.setZoom(initZoom)
    map.setCenter(map.toLngLat(center))
  }
  if (res.webmaptype == 1 || res.webmaptype == 2) {
    // 叠加高德
    addGaodeMap(
      map,
      crs,
      +res.xFirstTwo,
      transform ? `${+res.xFirstTwo * 1000000},0,1,0` : undefined,
      res.webmaptype == 1
    )
  } else if (res.webmaptype == 3 || res.webmaptype == 4) {
    // 叠加天地图
    addTiandituMap(
      map,
      crs,
      +res.xFirstTwo,
      transform ? `${+res.xFirstTwo * 1000000},0,1,0` : undefined,
      res.webmaptype == 3
    )
  }
  /* 坐标转换测试代码
    // web点转cad点坐标
    let lngLat: GeoPointLike = [106, 39];
    let webEpsg = "EPSG:4326";
    if (res.webmaptype == 1 || res.webmaptype == 2) {
        // 如果高德，先要转成wgs84
         lngLat = vjmap.transform.convert(
            lngLat, 
            vjmap.transform.CRSTypes.GCJ02, 
            vjmap.transform.CRSTypes.WGS84
        );
    }
    // @ts-ignore
    let cadEpsg = vjmap.transform.getEpsgParam(crs, +res.xFirstTwo).epsg;
    // @ts-ignore
    let cadPoint = await map.getService().cmdTransform(webEpsg, cadEpsg, vjmap.geoPoint(lngLat));
    cadPoint = cadPoint[0];// 取第一个值
    if (transform) {
        // 如果只有六位，把转换完成的x减去前面的两位
        cadPoint[0] -= +res.xFirstTwo * 1000000;
    }*/
}

// 与互联网地图四参数叠加
const addWebMapLayerFourParamter = async () => {
  const center = map.fromLngLat(map.getCenter())
  const res = await dialog({
    is: webMapLayerFourParamter,
    showBtn: false
  })
  if (res && res.cancel) return

  removeWebMapLayer(map) // 先移除所有互联网地图图层

  if (res.webmaptype > 0) {
    if (!res.fourParamter) {
      return
    }
    // 把cad全图级别设置大点，这样地图缩小的时候，能看更多的互联网地图
    const initZoom = +res.fullZoomLevel

    const svc = map.getService()
    await map.updateStyle(svc, {
      name: 'styleWebMap',
      backcolor: res.webmaptype % 2 == 0 ? 0 : 0xffffff,
      clipbounds: Math.pow(2, initZoom),
      mapid: svc.currentMapParam()?.mapid,
      version: svc.currentMapParam()?.version
    })
    map.setZoom(initZoom)
    map.setCenter(map.toLngLat(center))
  }
  if (res.webmaptype == 1 || res.webmaptype == 2) {
    // 叠加高德
    addGaodeMap(map, '', +res.xFirstTwo, res.fourParamter, res.webmaptype == 1)
  } else if (res.webmaptype == 3 || res.webmaptype == 4) {
    // 叠加天地图
    addTiandituMap(map, '', +res.xFirstTwo, res.fourParamter, res.webmaptype == 3)
  }
  map.removeMarkers()
  // 增加对应点
  if (res.cadMarkers) {
    res.cadMarkers.forEach((pt: GeoPoint) => {
      new vjmap.Marker({ color: '#f00' }).setLngLat(map.toLngLat(pt)).addTo(map)
    })
  }
  if (res.webMarkers) {
    res.webMarkers.forEach((pt: GeoPoint) => {
      // 先转成墨卡托
      const co3857 = vjmap.transform.convert(
        [pt.x, pt.y],
        vjmap.transform.CRSTypes.EPSG4326,
        vjmap.transform.CRSTypes.EPSG3857
      )
      // 再调用四参数反算求出cad的坐标
      const coCad = vjmap.coordTransfromByInvFourParamter(vjmap.geoPoint(co3857), {
        dx: res.fourParamter[0],
        dy: res.fourParamter[1],
        scale: res.fourParamter[2],
        rotate: res.fourParamter[3]
      })
      new vjmap.Marker({ color: '#0f0' }).setLngLat(map.toLngLat(coCad)).addTo(map)
    })
  }
  if (res.allowsRotation) {
    // 如果允许旋转，则需要把地图旋转一个角度，使互联网地图是正的
    map.setBearing(vjmap.radToDeg(res.fourParamter[3]))
  }
}

// 在地图上选择范围，然后生成新的地图
const clipBoundsToNewMap = async () => {
  const res = await clipBoundsCreateMap(map)
  if (!res.status) {
    showError(res.error)
    return
  }
  ElMessageBox.confirm(
    '您是要更新此图形，还是新建一个图形，选择 是 将更新图形， 选择 否 将新建图形?',
    '提示',
    {
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'info'
    }
  )
    .then(() => {
      // 导航至上传界面，把新生成的文件id做为参数传递上去。因为新文件在后台已生成，所以不要上传了，只要传fileid即可
      // 更新，还需要把mapid传入
      const mapParam = map.getService().currentMapParam()
      router.push(`/upload?fileid=${res.fileid}&mapid=${mapParam?.mapid}`)
    })
    .catch(() => {
      // 导航至上传界面，把新生成的文件id做为参数传递上去。因为新文件在后台已生成，所以不要上传了，只要传fileid即可
      router.push(`/upload?fileid=${res.fileid}`)
    })
}

// 在现有地图上，根据参数处理新的图形
const processToNewMap = async () => {
  const res = await composeCreateMap(map)
  if (!res.status) {
    showError(res.error)
    return
  }
  ElMessageBox.confirm(
    '您是要更新此图形，还是新建一个图形，选择 是 将更新图形， 选择 否 将新建图形?',
    '提示',
    {
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'info'
    }
  )
    .then(() => {
      // 导航至上传界面，把新生成的文件id做为参数传递上去。因为新文件在后台已生成，所以不要上传了，只要传fileid即可
      // 更新，还需要把mapid传入
      const mapParam = map.getService().currentMapParam()
      router.push(`/upload?fileid=${res.fileid}&mapid=${mapParam?.mapid}`)
    })
    .catch(() => {
      // 导航至上传界面，把新生成的文件id做为参数传递上去。因为新文件在后台已生成，所以不要上传了，只要传fileid即可
      router.push(`/upload?fileid=${res.fileid}`)
    })
}

// 获取当前页面url二维码图片
const getQrcodeUrl = () => {
  const svc = map.getService()
  const mapParam = svc.currentMapParam()
  let url = app.serviceUrl.replace('api/v1', '') + '_mapviewer?'
  const param: Record<string, any> = {}
  param['render'] = 1 // 默认几何栅格
  if (mapParam?.mapopenway == vjmap.MapOpenWay.Memory) {
    param['render'] = 0 // 内存直接打开
  } else if (
    mapParam?.mapopenway == vjmap.MapOpenWay.GeomRender &&
    window.location.href.indexOf('vector=true') > 0
  ) {
    param['render'] = 2 // 默认几何矢量
  }

  param['mapid'] = mapParam?.mapid
  param['version'] = mapParam?.version
  param['layer'] = mapParam?.layer

  param['centerX'] = map.getCenter().lng
  param['centerY'] = map.getCenter().lat
  param['zoom'] = map.getZoom()
  param['pitch'] = map.getPitch()
  param['bearing'] = map.getBearing()
  param['light'] = app.lightTheme

  param[
    'title'
  ] = `唯杰地图vjmap-图名称:${mapParam?.mapid}-版本:${mapParam?.version}-样式:${mapParam?.layer}`

  param['mobile'] = true
  param['token'] = app.accessToken
  if (app.curWorkspace) {
    param['workspace'] = app.curWorkspace
  }

  url =
    url +
    Object.keys(param)
      .map((item) => item + '=' + param[item])
      .join('&')
  console.log(url)
  return svc.qrcodeUrl(url)
}

// 查看图纸布局空间
const mapLayout = async () => {
  const param = map.getService().currentMapParam()
  let layout = param?.layouts ?? []
  layout = ['模型空间', ...layout] // 把默认的模型空间也加上
  const res = await dialog({
    is: mapLayouts,
    showBtn: false,
    props: {
      layouts: layout.map((t) => {
        return { layout: t }
      })
    }
  })
  if (res && res.cancel) return

  const layoutIndex = res
  if (layoutIndex < 0) return
  if (res.isExportLayout) {
    // 如果是导出
    ElMessage({
      type: 'success',
      message: '正在导出中，请耐心等侯'
    })
    const res = await map.getService().cmdExportLayout({
      mapid: param?.mapid ?? '',
      version: param?.version,
      layoutIndex
    })
    if (res.error) {
      showError(res.error)
      return
    }
    if (res.fileid) {
      router.push(`/upload?fileid=${res.fileid}`)
    }
    return
  }
  // 切换至新的地图版本
  await map.switchMap(
    {
      mapid: param?.mapid || '',
      version: param?.version,
      mapopenway: vjmap.MapOpenWay.Memory,
      layoutIndex
    },
    true
  )
  map.fitMapBounds()
}

const getVisualHref = () => {
  let href = window.location.origin + window.location.pathname
  if (href.indexOf('cloud') >= 0) {
    href = href.replace('cloud', 'visual')
  } else {
    href = 'https://vjmap.com/app/visual/'
  }
  return href
}
const getMapCurParam = () => {
  const svc = map.getService()
  const mapParam = svc.currentMapParam()
  const param: Record<string, any> = {}
  param['mapid'] = mapParam?.mapid
  param['version'] = mapParam?.version
  if (app.curWorkspace) {
    param['workspace'] = app.curWorkspace
  }
  param['mapopenway'] = mapParam?.mapopenway ?? vjmap.MapOpenWay.GeomRender

  if (
    mapParam?.mapopenway == vjmap.MapOpenWay.GeomRender &&
    window.location.href.indexOf('vector=true') > 0
  ) {
    param['vector'] = true
  }
  param['theme'] = app.lightTheme ? 'light' : 'dark'
  return Object.keys(param)
    .map((item) => item + '=' + param[item])
    .join('&')
}
const gotoDrawVisual = () => {
  let href = getVisualHref() + '#/draw'
  href += '?' + getMapCurParam()
  window.open(href, '_blank')
}

const gotoQueryVisual = () => {
  let href = getVisualHref() + '#/query'
  href += '?' + getMapCurParam()
  window.open(href, '_blank')
}

const gotoMapVisual = () => {
  let href = getVisualHref() + '#/edit'
  href +=
    '?' + getMapCurParam() + `&key=${vjmap.RandomID(8).toLowerCase()}&isLocal=true`
  window.open(href, '_blank')
}

const gotoMapOverlay = () => {
  let href = getVisualHref() + '#/wms'
  href +=
    '?' + getMapCurParam() + `&key=${vjmap.RandomID(8).toLowerCase()}&isLocal=true`
  window.open(href, '_blank')
}

const mapMathchObject = async () => {
  // 实体目标检测
  let param = await dialog({
    is: objectMatch,
    props: {
      map
    },
    showBtn: false
  })
  if (!param) return
  ElMessage({
    type: 'success',
    message: '正在图中查找匹配的实体，请稍候..'
  })
  const svc = map.getService()
  let antPathAnimateLine: any = map.getCustomKeyValue('matchAntPathAnimateLine')
  if (antPathAnimateLine) {
    antPathAnimateLine.remove()
    antPathAnimateLine = null
    map.setCustomKeyValue('matchAntPathAnimateLine', null)
  }
  param = {
    ...param,
    mapid: svc.currentMapParam()?.mapid,
    version: svc.currentMapParam()?.version
  }
  const result = await svc.cmdMatchObject(param)
  if (result.error) {
    showError('检测失败！', result.error)
    return
  }
  const match = result.match.split(';')
  const geoDatas = []
  for (let i = 0; i < match.length; i++) {
    if (match[i].indexOf(',') <= 0) continue
    const items = match[i].split(',')
    const pts = [
      [+items[0], +items[1]],
      [+items[2], +items[3]],
      [+items[4], +items[5]],
      [+items[6], +items[7]]
    ]
    pts.push(pts[0])

    geoDatas.push({
      points: map.toLngLat(pts.map((p) => vjmap.geoPoint(p))),
      properties: {
        color: '#ff0000'
      }
    })
  }
  antPathAnimateLine = vjmap.createAntPathAnimateLineLayer(map, geoDatas, {
    fillColor1: '#f00',
    fillColor2: '#0ffb',
    canvasWidth: 128,
    canvasHeight: 32,
    frameCount: 4,
    lineWidth: 4,
    lineOpacity: 0.8
  })
  map.setCustomKeyValue('matchAntPathAnimateLine', antPathAnimateLine)
  ElMessage({
    type: 'success',
    message: `共找到 ${geoDatas.length} 个匹配的对象。`
  })
}
</script>

<style lang="scss" scoped>
:deep(.el-button) {
  padding: 4px 4px;
}

.btn-bar {
  margin: 5px 5px 5px 50px;
  opacity: 0.9;
}

.themeswitch {
  padding-left: 5px;
}
</style>
