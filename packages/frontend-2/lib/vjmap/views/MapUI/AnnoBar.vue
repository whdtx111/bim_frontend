<template>
  <div class="righttop">
    <ElButton type="success" @click="confirmOk()">确定保存</ElButton>
    <ElButton type="info" @click="gobackFree()">取消</ElButton>
  </div>
  <div class="btmcenter">
    <ElButtonGroup>
      <ElButton type="success" size="small" @click="draw('arrow')">绘制箭头</ElButton>
      <ElButton type="success" size="small" @click="draw('freedraw')">
        随手绘制
      </ElButton>
      <ElButton type="success" size="small" @click="draw('line')">直线</ElButton>
      <ElButton type="success" size="small" @click="draw('dottedline')">虚线</ElButton>
      <ElButton type="success" size="small" @click="draw('circle')">圆</ElButton>
      <ElButton type="success" size="small" @click="draw('ellipse')">椭圆</ElButton>
      <ElButton type="success" size="small" @click="draw('rectangle')">矩形</ElButton>
      <ElButton type="success" size="small" @click="draw('cloud')">云线</ElButton>
      <ElButton type="success" size="small" @click="draw('rightangle')">
        直角三角形
      </ElButton>
      <ElButton type="success" size="small" @click="draw('equilateral')">
        等边三角形
      </ElButton>
      <ElButton type="success" size="small" @click="draw('text')">文本</ElButton>
      <ElButton type="success" size="small" @click="selectDel()">删除选择</ElButton>
      <ElDropdown
        split-button
        type="success"
        size="small"
        @command="(cmd) => (strokeWidth = +cmd)"
      >
        线宽
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem v-for="i in 10" :key="i" :command="i">
              {{ i }}
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <ElColorPicker v-model="strokeColor" size="small" />
    </ElButtonGroup>
  </div>
</template>

<script setup>
import { fabric } from 'fabric'
import { inject, ref, nextTick, onUnmounted } from 'vue'
import vjmap from 'vjmap'
import { emitter, getInput } from '#vjmap/utils/ui'
import { useAppStore } from '#vjmap/store/app'
import { waitSourceLoaded, createDivSvg } from '#vjmap/utils/map'
import { takeScreenshot } from '##/shared/func'
const app = useAppStore()

import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
const {
  ui: { vjData }
} = useInjectedViewerState()
const map = vjData.value.map
const svc = map.getService()

const strokeColor = ref('#e34f51')
const strokeWidth = ref(5)
let drawCanvas
let fabricCanvas
let canvasCoord1, canvasCoord2
let canvasWidth, canvasHeight
let drawType
const beginFreeDraw = () => {
  if (drawCanvas) {
    return
  }

  // 先使地图不要放置倾斜
  map.setPitch(0)
  map.setBearing(0)

  const mapCanvas = map.getCanvas()
  drawCanvas = document.createElement('canvas')
  drawCanvas.style.position = 'absolute'
  const rect = mapCanvas.getBoundingClientRect()
  drawCanvas.style.left = rect.left + 'px'
  drawCanvas.style.top = rect.top + 'px'
  drawCanvas.style.width = rect.width + 'px'
  drawCanvas.style.height = rect.height + 'px'
  insertAfter(drawCanvas, mapCanvas.parentNode)
  canvasWidth = rect.width
  canvasHeight = rect.height
  initFabric(drawCanvas, canvasWidth, canvasHeight)
  canvasCoord1 = map.fromLngLat(map.unproject(new vjmap.Point(0, 0)))
  canvasCoord2 = map.fromLngLat(
    map.unproject(new vjmap.Point(canvasWidth, canvasHeight))
  )
}

const insertAfter = (newElement, targetElement) => {
  const parent = targetElement.parentNode
  if (parent.lastChild == targetElement) {
    parent.appendChild(newElement)
  } else {
    parent.insertBefore(newElement, targetElement.nextSibling)
  }
}

const initFabric = (drawCanvas, width, height) => {
  const canvas = new fabric.Canvas(drawCanvas, {
    isDrawingMode: false,
    selectable: true,
    selection: true,
    width,
    height
  })

  fabricCanvas = canvas
  //
  //变量声明
  let mouseFrom = {},
    mouseTo = {},
    textbox = null
  let drawingObject = null //当前绘制对象
  let moveCount = 1 //绘制移动计数器
  let doDrawing = false // 绘制状态

  canvas.freeDrawingBrush.color = strokeColor.value //设置自由绘颜色
  canvas.freeDrawingBrush.width = strokeWidth.value

  //绑定画板事件
  canvas.on('mouse:down', function (options) {
    if (fabricCanvas.selection) return
    mouseFrom.x = options.e.offsetX
    mouseFrom.y = options.e.offsetY
    doDrawing = true
  })
  canvas.on('mouse:up', function (options) {
    if (fabricCanvas.selection) return
    mouseTo.x = options.e.offsetX
    mouseTo.y = options.e.offsetY
    // drawing();
    if (drawingObject) {
      fabricCanvas.setActiveObject(drawingObject)
      fabricCanvas.requestRenderAll()
    }

    drawingObject = null
    moveCount = 1
    doDrawing = false
    fabricCanvas.isDrawingMode = false
    fabricCanvas.selection = true
  })
  canvas.on('mouse:move', function (options) {
    if (fabricCanvas.selection) return
    if (moveCount % 2 && !doDrawing) {
      //减少绘制频率
      return
    }
    moveCount++
    mouseTo.x = options.e.offsetX
    mouseTo.y = options.e.offsetY
    drawing()
  })

  //绘画方法
  function drawing() {
    if (drawingObject) {
      canvas.remove(drawingObject)
    }
    let canvasObject = null
    switch (drawType) {
      case 'arrow': //箭头
        canvasObject = new fabric.Path(
          drawArrow(mouseFrom.x, mouseFrom.y, mouseTo.x, mouseTo.y, 30, 30),
          {
            stroke: strokeColor.value,
            fill: 'rgba(255,255,255,0)',
            strokeWidth: strokeWidth.value
          }
        )
        break
      case 'line': //直线
        canvasObject = new fabric.Line(
          [mouseFrom.x, mouseFrom.y, mouseTo.x, mouseTo.y],
          {
            stroke: strokeColor.value,
            strokeWidth: strokeWidth.value
          }
        )
        break
      case 'dottedline': //虚线
        canvasObject = new fabric.Line(
          [mouseFrom.x, mouseFrom.y, mouseTo.x, mouseTo.y],
          {
            strokeDashArray: [3, 1],
            stroke: strokeColor.value,
            strokeWidth: strokeWidth.value
          }
        )
        break
      case 'circle': //正圆
        var left = mouseFrom.x,
          top = mouseFrom.y
        var radius =
          Math.sqrt(
            (mouseTo.x - left) * (mouseTo.x - left) +
              (mouseTo.y - top) * (mouseTo.y - top)
          ) / 2
        canvasObject = new fabric.Circle({
          left,
          top,
          stroke: strokeColor.value,
          fill: 'rgba(255, 255, 255, 0)',
          radius,
          strokeWidth: strokeWidth.value
        })
        break
      case 'ellipse': //椭圆
        var left = mouseFrom.x,
          top = mouseFrom.y
        var radius =
          Math.sqrt(
            (mouseTo.x - left) * (mouseTo.x - left) +
              (mouseTo.y - top) * (mouseTo.y - top)
          ) / 2
        canvasObject = new fabric.Ellipse({
          left,
          top,
          stroke: strokeColor.value,
          fill: 'rgba(255, 255, 255, 0)',
          originX: 'center',
          originY: 'center',
          rx: Math.abs(left - mouseTo.x),
          ry: Math.abs(top - mouseTo.y),
          strokeWidth: strokeWidth.value
        })
        break
      case 'rectangle': //长方形
        var path =
          'M ' +
          mouseFrom.x +
          ' ' +
          mouseFrom.y +
          ' L ' +
          mouseTo.x +
          ' ' +
          mouseFrom.y +
          ' L ' +
          mouseTo.x +
          ' ' +
          mouseTo.y +
          ' L ' +
          mouseFrom.x +
          ' ' +
          mouseTo.y +
          ' L ' +
          mouseFrom.x +
          ' ' +
          mouseFrom.y +
          ' z'
        canvasObject = new fabric.Path(path, {
          left,
          top,
          stroke: strokeColor.value,
          strokeWidth: strokeWidth.value,
          fill: 'rgba(255, 255, 255, 0)'
        })
        //也可以使用fabric.Rect
        break
      case 'cloud': //云线
        {
          var radius = 10
          const x1 = mouseFrom.x,
            y1 = mouseFrom.y,
            x2 = mouseTo.x,
            y2 = mouseTo.y

          // 计算半圆的半径
          const rectWidth = Math.abs(x2 - x1)
          const rectHeight = Math.abs(y2 - y1)
          const rectLeft = Math.min(x1, x2)
          const rectTop = Math.min(y1, y2)
          // 创建半圆的路径数据
          let pathData = ''

          // 顶边上的半圆
          let firstPoint
          for (let i = 0; i < rectWidth / (2 * radius) - 1; i++) {
            const centerX = rectLeft + i * 2 * radius + radius
            const centerY = rectTop
            if (i == 0) {
              firstPoint = ` ${centerX - radius} ${centerY} `
            }
            const arcPathTop = `M ${
              centerX - radius
            } ${centerY} A ${radius} ${radius} 0 0 1 ${centerX + radius} ${centerY}`
            pathData += arcPathTop
          }

          // 右边上的半圆
          for (let i = 0; i < rectHeight / (2 * radius) - 1; i++) {
            const centerX = rectLeft + rectWidth
            const centerY = rectTop + i * 2 * radius + radius
            if (i == 0) {
              pathData += `L ${centerX} ${centerY - radius}`
            }
            const arcPathRight = `M ${centerX} ${
              centerY - radius
            } A ${radius} ${radius} 0 0 1 ${centerX} ${centerY + radius}`
            pathData += arcPathRight
          }

          // 底边上的半圆
          for (let i = 0; i < rectWidth / (2 * radius) - 1; i++) {
            const centerX = rectLeft + rectWidth - i * 2 * radius - radius
            const centerY = rectTop + rectHeight
            if (i == 0) {
              pathData += `L ${centerX + radius} ${centerY}`
            }
            const arcPathBottom = `M ${
              centerX + radius
            } ${centerY} A ${radius} ${radius} 0 0 1 ${centerX - radius} ${centerY}`
            pathData += arcPathBottom
          }

          // 左边上的半圆
          for (let i = 0; i < rectHeight / (2 * radius) - 1; i++) {
            const centerX = rectLeft
            const centerY = rectTop + rectHeight - i * 2 * radius - radius
            if (i == 0) {
              pathData += `L ${centerX} ${centerY + radius}`
            }
            const arcPathLeft = `M ${centerX} ${
              centerY + radius
            } A ${radius} ${radius} 0 0 1 ${centerX} ${centerY - radius}`
            pathData += arcPathLeft
          }
          pathData += 'L ' + firstPoint

          canvasObject = new fabric.Path(pathData, {
            left,
            top,
            stroke: strokeColor.value,
            strokeWidth: strokeWidth.value,
            fill: 'rgba(255, 255, 255, 0)'
          })
        }
        break
      case 'rightangle': //直角三角形
        var path =
          'M ' +
          mouseFrom.x +
          ' ' +
          mouseFrom.y +
          ' L ' +
          mouseFrom.x +
          ' ' +
          mouseTo.y +
          ' L ' +
          mouseTo.x +
          ' ' +
          mouseTo.y +
          ' z'
        canvasObject = new fabric.Path(path, {
          left,
          top,
          stroke: strokeColor.value,
          strokeWidth: strokeWidth.value,
          fill: 'rgba(255, 255, 255, 0)'
        })
        break
      case 'equilateral': //等边三角形
        var height = mouseTo.y - mouseFrom.y
        canvasObject = new fabric.Triangle({
          top: mouseFrom.y,
          left: mouseFrom.x,
          width: Math.sqrt(Math.pow(height, 2) + Math.pow(height / 2.0, 2)),
          height,
          stroke: strokeColor.value,
          strokeWidth: strokeWidth.value,
          fill: 'rgba(255,255,255,0)'
        })
        break
      case 'text':
        textbox = new fabric.Textbox('', {
          left: mouseFrom.x - 60,
          top: mouseFrom.y - 20,
          width: 150,
          fontSize: 30,
          borderColor: 'yellow',
          fill: strokeColor.value,
          hasControls: true
        })
        canvas.add(textbox)
        textbox.enterEditing()
        textbox.hiddenTextarea.focus()
        break
      case 'remove':
        break
      default:
        break
    }
    if (canvasObject) {
      canvas.add(canvasObject)
      drawingObject = canvasObject
    }
  }

  //绘制箭头方法
  function drawArrow(fromX, fromY, toX, toY, theta, headlen) {
    theta = typeof theta !== 'undefined' ? theta : 30
    headlen = typeof theta !== 'undefined' ? headlen : 10
    // 计算各角度和对应的P2,P3坐标
    const angle = (Math.atan2(fromY - toY, fromX - toX) * 180) / Math.PI,
      angle1 = ((angle + theta) * Math.PI) / 180,
      angle2 = ((angle - theta) * Math.PI) / 180,
      topX = headlen * Math.cos(angle1),
      topY = headlen * Math.sin(angle1),
      botX = headlen * Math.cos(angle2),
      botY = headlen * Math.sin(angle2)
    let arrowX = fromX - topX,
      arrowY = fromY - topY
    let path = ' M ' + fromX + ' ' + fromY
    path += ' L ' + toX + ' ' + toY
    arrowX = toX + topX
    arrowY = toY + topY
    path += ' M ' + arrowX + ' ' + arrowY
    path += ' L ' + toX + ' ' + toY
    arrowX = toX + botX
    arrowY = toY + botY
    path += ' L ' + arrowX + ' ' + arrowY
    return path
  }
}

const draw = (dType) => {
  beginFreeDraw()
  if (dType == 'freedraw') {
    fabricCanvas.freeDrawingBrush.color = strokeColor.value //设置自由绘颜色
    fabricCanvas.freeDrawingBrush.width = strokeWidth.value
    fabricCanvas.isDrawingMode = true
  } else {
    fabricCanvas.isDrawingMode = false
  }
  fabricCanvas.selection = false
  drawType = dType
}

const selectDel = () => {
  const selected = fabricCanvas.getActiveObjects(),
    selGroup = new fabric.ActiveSelection(selected, {
      canvas: fabricCanvas
    })
  if (!selGroup) return

  selGroup.forEachObject(function (obj) {
    fabricCanvas.remove(obj)
  })
  fabricCanvas.discardActiveObject().renderAll()
}

const createDivCanvas = (p1, p2, canvas, id) => {
  id = id ?? 'canvasid_' + vjmap.RandomID()
  const lngLat1 = map.toLngLat(p1)
  const lngLat2 = map.toLngLat(p2)
  const pt1 = new vjmap.GeoPoint(),
    pt2 = new vjmap.GeoPoint()
  pt1.x = lngLat1[0]
  pt1.y = lngLat1[1]
  pt2.x = lngLat2[0]
  pt2.y = lngLat2[1]
  map.addSource(id + '_source', {
    type: 'canvas',
    canvas,
    coordinates: [
      [pt1.x, pt1.y],
      [pt2.x, pt1.y],
      [pt2.x, pt2.y],
      [pt1.x, pt2.y]
    ]
  })
  map.addRasterLayer(id + +'_layer', id + '_source', {
    visibility: 'visible'
  })
  return id
}

const endFreeDraw = () => {
  if (!canvasCoord1) return
  if (drawCanvas) {
    map.getCanvas().parentNode.parentNode.removeChild(drawCanvas.parentElement)
    drawCanvas = null
  }
}
let id = ''
let curEditItem // 当前编辑项
const confirmOk = async () => {
  try {
    const name = await getInput('批注', '请输入批注内容', curEditItem?.name)
    id = createDivCanvas(canvasCoord1, canvasCoord2, drawCanvas, curEditItem?.id)
    await waitSourceLoaded(map, id + '_source')
    const img = await takeScreenshot(map, 300)
    const center = map.getCenter()
    const anno = {
      mapId: app.curMapId,
      version: app.curVersion,
      name,
      darkTheme: svc.currentMapParam()?.darkMode === true ? true : false,
      imgSrc: img,
      zoom: map.getZoom(),
      centerX: center.lng,
      centerY: center.lat,
      bearing: map.getBearing(),
      pitch: map.getPitch(),
      id,
      pt1: canvasCoord1,
      pt2: canvasCoord2,
      width: canvasWidth,
      height: canvasHeight,
      svg: fabricCanvas.toSVG(),
      json: fabricCanvas.toJSON()
    }
    app.saveAnnotataion(anno)
    // canvas图层只是用于截图，最后退出时清空了
    if (id) map.removeSourceEx(id + '_source')
    // 增加divSvg
    const divOverlay = createDivSvg(
      map,
      id,
      canvasCoord1,
      canvasCoord2,
      canvasWidth,
      canvasHeight,
      anno.svg
    )
    app.annoIdDivOverlay[id] = divOverlay
    await gobackFree()
  } catch (error) {
    if (id) map.removeSourceEx(id + '_source')
    console.warn(error)
  }
}

const gobackFree = async () => {
  endFreeDraw()
  emitter.emit('changeUiAction', 'free')
  await nextTick()
  emitter.emit('activeSideBarTabs', {
    name: 'Annotation'
  })
}

beginFreeDraw()

const loadAnnotataion = (item) => {
  if (item.id && app.annoIdDivOverlay[item.id]) {
    app.annoIdDivOverlay[item.id].remove() // 因为下面要再加载编辑了，需要把之前创建的移除了
  }
  // 加载编辑
  curEditItem = item // 用编辑的id
  if (fabricCanvas) {
    fabricCanvas.loadFromJSON(
      item.json,
      function () {
        fabricCanvas.renderAll()
      },
      function (o, object) {}
    )
  }
}
emitter.on('loadAnnotataion', loadAnnotataion)
onUnmounted(() => emitter.off('loadAnnotataion', loadAnnotataion))
</script>

<style scoped lang="scss">
.righttop {
  position: absolute;
  right: 12px;
  margin: 5px;
  top: 112px;
}

.btmcenter {
  width: 42%;
  right: 12px;
  position: absolute;
  bottom: 5px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}
</style>
