<template>
  <div>
    <div id="map-container" />
    <UILayer />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, provide } from 'vue'
import ToolTip from '~~/components/vjmap/ToolTip'
import 'vjmap/dist/vjmap.min.css'
import UILayer from '~~/components/vjmap/UILayer'
import { useNuxtApp } from '#app'
import { createApp } from 'vue'

// 创建响应式数据
const map = ref(null)

// 使用provide提供数据
provide('getMap', () => map.value)

onMounted(async () => {
  const { $vjmap } = useNuxtApp()

  const env = {
    serviceUrl: 'https://vjmap.com/server/api/v1',
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJJRCI6MiwiVXNlcm5hbWUiOiJhZG1pbjEiLCJOaWNrTmFtZSI6ImFkbWluMSIsIkF1dGhvcml0eUlkIjoiYWRtaW4iLCJCdWZmZXJUaW1lIjo4NjQwMCwiZXhwIjo0ODEzMjY3NjM3LCJpc3MiOiJ2am1hcCIsIm5iZiI6MTY1OTY2NjYzN30.cDXCH2ElTzU2sQU36SNHWoTYTAc4wEkVIXmBAIzWh6M',
    exampleMapId: 'c59d3f753b38'
  }

  const svc = new $vjmap.Service(env.serviceUrl, env.accessToken)

  const res = await svc.openMap({
    mapid: env.exampleMapId,
    mapopenway: $vjmap.MapOpenWay.GeomRender,
    style: $vjmap.openMapDarkStyle()
  })

  if (res.error) {
    console.error(res.error)
    return
  }

  const mapExtent = $vjmap.GeoBounds.fromString(res.bounds)
  const prj = new $vjmap.GeoProjection(mapExtent)

  const newMap = new $vjmap.Map({
    container: 'map-container',
    style: svc.vectorStyle(),
    center: prj.toLngLat(mapExtent.center()),
    zoom: 1,
    pitch: 0,
    renderWorldCopies: false
  })

  map.value = newMap
  newMap.attach(svc, prj)
  await newMap.onLoad()

  const layers = svc.getMapLayers()
  const { entTypeIdMap } = await svc.getConstData()

  const popup = new $vjmap.Popup({ offset: 15 })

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
})

onUnmounted(() => {
  if (map.value) {
    map.value.remove()
  }
})
</script>

<style scoped>
#map-container {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background: #022b4f;
}
</style>
