<template>
  <div>
    <div id="map-container" class="vjmapgis-map" />
    <UILayer />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, provide } from 'vue'
import vjmap from 'vjmap'
import ToolTip from '~~/components/vjmap/ToolTip'
import 'vjmap/dist/vjmap.min.css'
import UILayer from '~~/components/vjmap/UILayer'
import { addMapContextMenu } from '~~/lib/vjmap/utils/map'
import { createApp } from 'vue'

// 创建响应式数据
const map = ref(null)

// 使用provide提供数据
provide('getMap', () => map.value)

onMounted(async () => {
  const env = {
    serviceUrl: 'http://10.5.57.9:27660/api/v1',
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJJRCI6MSwiVXNlcm5hbWUiOiJyb290MSIsIk5pY2tOYW1lIjoicm9vdDEiLCJBdXRob3JpdHlJZCI6InJvb3QiLCJCdWZmZXJUaW1lIjo4NjQwMCwiZXhwIjo0ODY2OTM5MTE0LCJpc3MiOiJ2am1hcCIsIm5iZiI6MTcxMzMzODExNH0.UShWbz732MOc7g4eRgHrqNky4jeXWP5ZHNRUQ7KBz9g',
    exampleMapId: 'c361ecb7a680'
  }

  const svc = new vjmap.Service(env.serviceUrl, env.accessToken)

  const res = await svc.openMap({
    mapid: env.exampleMapId,
    mapopenway: vjmap.MapOpenWay.GeomRender,
    style: vjmap.openMapDarkStyle()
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
    renderWorldCopies: false
  })
  //右键菜单
  addMapContextMenu(newMap)
  map.value = newMap
  newMap.attach(svc, prj)
  await newMap.onLoad()

  const layers = svc.getMapLayers()
  const { entTypeIdMap } = await svc.getConstData()

  const popup = new vjmap.Popup({ offset: 15 })

  newMap.enableVectorLayerHoverHighlight((eventName, feature, layer, e) => {
    if (eventName === 'mouseleave') {
      popup.remove()
      return
    }
    const prop = feature.properties
    if (!feature || !prop) return

    prop.layerName = layers[prop.layer].name
    prop.typeName = entTypeIdMap[prop.type]
    prop.id = feature.id
    const toolTipInstance = createApp(ToolTip, { prop })
    const toolTipElement = document.createElement('div')
    toolTipInstance.mount(toolTipElement)

    popup.setLngLat(e.lngLat).setDOMContent(toolTipElement).addTo(newMap)
  })

  //拉取所有的xdata
  const query = await svc.conditionQueryFeature({
    condition: `1=1`,
    fields: 'objectid,xdata',
    limit: 100000
  })
  const xdataDict = {
    vjId2RevitId: {},
    revitId2VjId: {}
  }
  for (const one of query.result) {
    const elementId = getRevitElementId(one.xdata)
    if (elementId > 0) {
      xdataDict.vjId2RevitId[one.objectid] = elementId
      xdataDict.revitId2VjId[elementId] = one.objectid
    }
  }
  console.log(xdataDict)
})

onUnmounted(() => {
  if (map.value) {
    map.value.remove()
  }
})

const getRevitElementId = (jsonString) => {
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
  return -1
}
</script>

<style scoped>
#map-container {
  width: 95vw;
  height: 90vh;
  background: #022b4f;
}
</style>
