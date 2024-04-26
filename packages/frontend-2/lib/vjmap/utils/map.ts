import vjmap, { GeoBounds, Map, GeoPoint, DivOverlay } from 'vjmap'
import { MapGenerator } from '@vjmap-vue3/core/src/shared/mapExport'
import { sleep } from './ui'
import { ElMessage } from 'element-plus'

export const captureMapScreen = async (
  map: Map,
  imgWidth?: number,
  maxWidth?: number
) => {
  maxWidth = maxWidth ?? 300
  const canvas = map.getCanvas()
  const canvasWH = Math.min(canvas.width, canvas.height, imgWidth ?? 300)
  const mapGen = new MapGenerator(map as any, [canvasWH, canvasWH])
  const base64 = await mapGen.toBase64(maxWidth)
  return base64
}

export const waitSourceLoaded = async (map: Map, sourceId: string) => {
  return new Promise(async (resolve, reject) => {
    let i
    for (i = 0; i < 300; i++) {
      if (map.isSourceLoaded(sourceId) && map.isStyleLoaded()) {
        resolve(true)
        break
      }
      await sleep()
    }
    if (i >= 300) reject('timeout')
  })
}

export const createDivSvg = (
  map: Map,
  eleId: string,
  pt1: GeoPoint,
  pt2: GeoPoint,
  width: number,
  height: number,
  svg: string
) => {
  svg = svg.substring(svg.indexOf('<desc>'))
  const div = document.createElement('div')
  div.id = eleId
  div.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMinYMin meet" version="1.1" xmlns="http://www.w3.org/2000/svg">
            ${svg}
        </svg>
    `
  div.style.position = 'absolute'
  div.style.pointerEvents = 'none'
  div.style.width = width + 'px'
  div.style.height = height + 'px'
  //div.style.opacity = '0.8';

  const divOverlay = new DivOverlay({
    bounds: [
      [pt1.x, pt2.y],
      [pt1.x, pt1.y],
      [pt2.x, pt1.y],
      [pt2.x, pt2.y]
    ],
    element: div,
    width,
    height,
    updateDivSize: true // 如果svg需要放大，需要加此参数
  })
  divOverlay.addTo(map)
  return divOverlay
}

export const flashPos = (map: Map, bounds: GeoBounds) => {
  return new Promise((resolve) => {
    const routePath = []
    routePath.push(bounds.min)
    routePath.push(vjmap.geoPoint([bounds.max.x, bounds.min.y]))
    routePath.push(bounds.max)
    routePath.push(vjmap.geoPoint([bounds.min.x, bounds.max.y]))
    routePath.push(bounds.min)
    const geoLineDatas = []
    geoLineDatas.push({
      points: map.toLngLat(routePath),
      properties: {
        opacity: 1.0
      }
    })

    const polylines = new vjmap.Polyline({
      data: geoLineDatas,
      lineColor: 'yellow',
      lineWidth: 3,
      lineOpacity: ['get', 'opacity'],
      isHoverPointer: false,
      isHoverFeatureState: false
    })
    polylines.addTo(map)

    vjmap.createAnimation({
      from: 1,
      to: 10,
      duration: 1000,
      onUpdate: (e: any) => {
        const data = polylines.getData()
        // @ts-ignore
        data.features[0].properties.opacity = parseInt(e) % 2 ? 1.0 : 0
        polylines.setData(data)
      },
      onStop: () => {
        polylines.remove()
        resolve({})
      },
      onComplete: () => {
        polylines.remove()
        resolve({})
      }
    })
  })
}

export function addMapContextMenu(map: Map) {
  // 选中的图标，也可以直接指定src路径
  const checkIcon =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAANpJREFUOE9jZKAQMFKon2FgDKjZHVHf4rqiEeR6kl1QuzOyn+E/4/lmj2WLSDagekdkASMjg1aL+/I0WNgR7YLaHRG2/xgZYlrdV6QjBzzRBtTsijzzl4nVvd1l0VucBtTsjlz5/z/jt1a3ZYnIimp2RZ7//+9fQ6vHyo3o0Q53Qc32CAcGpv88DIxMxQyMDB9aXJcHghTX7IxcyMjAeLTZfdksbGkGqxdqdkUuZ2BgkPjPyDCFgeG/W6srqr+JCoPqXZG9jAwM9iyszy0aHA/8wZViiQ7EYWwAAPShQBF/1IlVAAAAAElFTkSuQmCC'
  map.setMenu((event) => {
    return new vjmap.ContextMenu({
      event: event.originalEvent,
      theme: 'dark', //light
      width: '250px',
      items: [
        {
          type: 'custom',
          markup: `<span style="color: #ffff00; padding-left: 30px">地图菜单右键功能演示</span>`
        },
        {
          type: 'multi',
          items: [
            {
              label: '全图',
              onClick: () => {
                map.fitMapBounds()
              }
            },
            {
              label: '不旋转',
              onClick: () => {
                map.setBearing(0)
              }
            },
            {
              label: '不倾斜',
              onClick: () => {
                map.setPitch(0)
              }
            }
          ]
        },
        {
          label: '获取此位置的坐标',
          onClick: () => {
            const point = map.fromLngLat(event.lngLat)
            ElMessage({
              type: 'info',
              message: `当前坐标为 x: ${point.x}, y: ${point.y}`
            })
          }
        },
        { type: 'seperator' },
        {
          type: 'submenu',
          label: '地图缩放',
          items: [
            {
              label: '放大一级',
              onClick: () => {
                map.setZoom(map.getZoom() + 1)
              }
            },
            {
              label: '缩小一级',
              onClick: () => {
                map.setZoom(map.getZoom() - 1)
              },
              enabled: map.getZoom() - 1 > 0
            },
            {
              label: '缩小至最小级',
              onClick: () => {
                map.setZoom(0)
              }
            },
            {
              label: '飞行至此位置',
              onClick: () => {
                map.flyTo({
                  center: event.lngLat,
                  pitch: 60,
                  zoom: 5
                })
              }
            }
          ]
        },
        {
          type: 'hovermenu',
          label: '地图设置',
          items: [
            {
              label: '双击鼠标进行缩放',
              icon: map.doubleClickZoom.isEnabled() ? checkIcon : '',
              onClick: () => {
                if (map.doubleClickZoom.isEnabled()) {
                  map.doubleClickZoom.disable()
                } else {
                  map.doubleClickZoom.enable()
                }
              }
            },
            {
              label: '允许地图旋转',
              icon: map.dragRotate.isEnabled() ? checkIcon : '',
              onClick: () => {
                if (map.dragRotate.isEnabled()) {
                  map.dragRotate.disable()
                } else {
                  map.dragRotate.enable()
                }
              }
            },
            {
              label: '允许地图倾斜',
              icon: map.getMaxPitch() != 0 ? checkIcon : '',
              onClick: () => {
                if (map.getMaxPitch() == 0) {
                  map.setMaxPitch(85)
                } else {
                  map.setMaxPitch(0)
                }
              }
            }
          ]
        }
      ]
    })
  })
}
