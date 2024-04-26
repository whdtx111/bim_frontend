import vjmap, { Map, Draw, Control, Popup } from 'vjmap'
import { useAppStore } from '~~/lib/vjmap/store/app'
import { getMapSnapPoints } from './snap'
// 具体文档查看绘图工具 https://vjmap.com/guide/draw.html
// 如果要自定义绘图工具的界面风格，请参考示例 https://vjmap.com/demo/#/demo/map/draw/02drawCustomToolbar
function getAddControls() {
  return [
    {
      id: 'editMode',
      title:
        '编辑模式/非编辑模式，在编辑编辑下可以编辑图形，非编辑模式下能点击查看图形属性',
      style: {
        'background-size': '70% 70%',
        'background-repeat': 'no-repeat',
        'background-image': `url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAjRJREFUWEftl79vEzEUx7/vKgYkpt51okjB/bEgITIhIQa6sTG1fwBiYGJEzWUgDFzCCAsTiDmdYClbu/CjbCDKFO4iwUbuxMRQpX7IEKfOKSmp7dKFm04n+z6fZz/bz4QTfuiE+RgRmBXxPQLfAmjeWox5O8+aK+X+cwvri9+/tDrl70OBP3A0rMG64xiBUMRPAdwk4KMEHhVp8kw3HwqEIs4AVEjKlV63te0sMvhBtBC3mbEK4A2AiwDOMNAo0uS+amIKsPqQp4m3vDDhdKp/Xe7PnCMZtAG+wExrRfZg49gEDDjMiMNK7TICegfG2zxLrhyLwAGcdlW0amS1hM41Al730uSqdwETzoFcg6RVndxKQr8T841e1nzpVaAMLzrNzyr68grT8+81CSfBywIm3JuALdyLwFHhkagt9yXv/ei2us4CR4UrYCji9wDm8jQ57yRgAx8IjGx4VqvAFu5FwAXuLOAKdxYIRfwTwGlza/3bOi+fqqGI7XIgqqxf4yDYAuEOGI+1xCCTf9cR5U1m3JFuLRCK2kOA7gYkl/blTJWI2yZgGrjTFEQi/sBAH4TnYKqCcAnM1Wkj17JWIxAu18+iz99KQ1oAvMkcvFCFxbQVlJXA7GJjnuTeVwA7DGyS5Fd5t7kzLdRsZyVgA5rU57/AISNQ/6TqN99luTkVw70E6ORpsjRyGkaifpvBT3zO96R/jS3JDrZUx6vZoRHQLoM39KVkZAT+ReTjGN5uQbYB/AIsAwI/ngOVawAAAABJRU5ErkJggg==')`
      },
      isCheckbox: true,
      checked: true,
      onActivate: async (ctx: any) => {
        if (ctx.api.getMode() != 'static') {
          ctx.api.changeMode('static') // 非编辑模式
        } else {
          ctx.api.changeMode('simple_select') // 编辑模式
        }
      }
    }
  ]
}

// 加载数据
const loadData = (map: Map, drawTool: any) => {
  // 用地图的mapid和版本号做为key值, 这里演示只是从localStorage去加载,实际中请从后台去请求数据加载
  const curParam = map.getService().currentMapParam() || {}
  const key = `map_drawdata_${curParam.mapid}_${curParam.version}`
  let data = window.localStorage.getItem(key)
  if (data && data != '') {
    try {
      data = JSON.parse(data)
      drawTool.set(map.toLngLat(data))
    } catch (error) {
      console.log(error)
    }
  }
}
export function useDrawTool(map: Map) {
  const app = useAppStore()

  let drawTool: any
  const snapObj: any = {} // 设置的捕捉的实体
  let popup: Popup
  // 创建完后修改颜色，创建完后，用随机数生成一个颜色，如果要自定义颜色，可以把随机数修改成自己的颜色
  const drawCreateEvt = (e: any) => {
    if (!drawTool) return
    const color = vjmap.randomColor()
    for (let i = 0; i < e.features.length; i++) {
      const id = e.features[i].id
      if (!drawTool.get(id)) continue
      drawTool.setFeatureProperty(id, 'color', color)
      drawTool.setFeatureProperty(id, 'hoverPointer', true) // 允许非编辑模式下高亮
    }
  }

  // 非编辑模式下，鼠标悬浮时，显示信息提示内容
  const drawStaticMouseEnter = (e: any) => {
    if (e.event.featureTarget) {
      if (!popup) {
        popup = new vjmap.Popup({
          closeButton: false
        })
      }
      popup.setLngLat(e.event.lngLat)
      popup.setHTML(JSON.stringify(e.event.featureTarget.properties, null, 4))
      popup.addTo(map)
    }
  }

  const drawStaticMouseLeave = (e: any) => {
    if (popup) popup.remove()
  }

  const removeDrawbar = () => {
    showHideDrawTool()
  }

  const showHideDrawTool = (isHide?: boolean) => {
    if (drawTool || isHide) {
      if (isHide && !drawTool) return
      map.removeControl(drawTool)
      map.off('draw.create', drawCreateEvt)
      map.off('removeDrawbar', removeDrawbar)
      map.off('draw.static.mouseenter', drawStaticMouseEnter)
      map.off('draw.static.mouseleave', drawStaticMouseLeave)
      drawTool = undefined
    } else {
      const tool = new (Draw.Tool as any)({
        addControls: getAddControls(),
        api: {
          getSnapFeatures: snapObj //要捕捉的数据项在后面，通过属性features赋值
        }
      })
      map.addControl(tool, 'top-left')
      drawTool = tool
      // 监听创建事件，创建完后，用随机数生成一个颜色，如果要自定义颜色，可以把随机数修改成自己的颜色
      map.on('draw.create', drawCreateEvt)
      map.on('removeDrawbar', removeDrawbar)
      map.on('draw.static.mouseenter', drawStaticMouseEnter)
      map.on('draw.static.mouseleave', drawStaticMouseLeave)
      /* 也可响应点击事件
            map.on("draw.static.click", e => {
                alert(`您点击了id为：${e.event.featureTarget.properties.id} 的实体`)
            });*/
      loadData(map, drawTool)
    }
    getSnapFeatures()
  }
  let hasSnapQuery = false
  const getSnapFeatures = async () => {
    if (!hasSnapQuery && app.snapQueryLimit > 0) {
      hasSnapQuery = true
      snapObj.features = []
      getMapSnapPoints(map, snapObj)
    }
  }

  return {
    showHideDrawTool
  }
}
