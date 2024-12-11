<template>
  <ContextMenu v-model:show="rightMenushow" :options="optionsComponent">
    <ContextMenuItem v-for="(item, index) in filteredData" class="hover:opacity-90">
      <div :key="index" class="w-full flex items-center justify-between px-2 py-1">
        <span
          class="cursor-pointer text-sm text-black hover:text-primary"
          @click="leftClick(item.leftClick)"
        >
          {{ item.leftTitle }}
        </span>
        <span
          class="cursor-pointer text-blue-400 text-xs hover:text-primary"
          @click="rigClick(item.rigClick)"
        >
          {{ item.rigTitle }}
        </span>
      </div>
    </ContextMenuItem>
  </ContextMenu>
  <ElDialog
    v-model="dialogVisible"
    width="276px"
    style="--el-dialog-padding-primary: 0px"
  >
    <ColorPicker v-model:pureColor="pureColor" v-bind="colorpickerArgs" />
    <template #footer>
      <span class="dialog-footer">
        <ElButton
          type="primary"
          style="margin-bottom: 5px; margin-top: -15px; margin-right: 20px"
          @click="confirmColor"
        >
          关闭
        </ElButton>
      </span>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
import { useInjectedViewerState } from '~~/lib/viewer/composables/setup'
import { useFilterUtilities } from '~~/lib/viewer/composables/ui'
import { hexToAlpha } from '~~/lib/viewer/helpers/comments'
import { flashPos } from '~~/lib/vjmap/utils/map'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { MathUtils } from 'three'
import { TreeNode } from '@speckle/viewer'
import { NodeRenderView } from '@speckle/viewer'
import { SpeckleType } from '@speckle/viewer'
import { ObjLoader } from '@speckle/viewer'
import { GltfLoader } from '@speckle/viewer'
import { findUsefulIds } from '~~/lib/viewer/helpers/three'
import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()
const route = useRoute()

const tourStage = useTourStageState()

// 左边对象key
const leftKey = {
  HIDEOBJECT: 'HIDEOBJECT',
  ISOLATEFOBJECT: 'ISOLATEFOBJECT',
  RESETEVERYTHING: 'RESETEVERYTHING',
  FOCUSOBJECT: 'FOCUSOBJECT',
  RESETOBJECT: 'RESETOBJECT',
  SHOWCOLORPICKER: 'SHOWCOLORPICKER',
  COLLISIONDETECTION: 'COLLISIONDETECTION',
  LOADINGOBJ: 'LOADINGOBJ',
  SAVECOLLECTION: 'SAVECOLLECTION',
  Bind_Code: 'Bind_Code'
}

// 右边对象key
const rigKey = {
  HIDERESET: 'HIDERESET',
  ISOLATEFRESET: 'ISOLATEFRESET',
  COLORPICKERRESET: 'COLORPICKERRESET',
  COLLISIONRESET: 'COLLISIONDETECTION'
}

// 右键按钮组对象

const data = [
  {
    leftTitle: '隐藏选中物体',
    leftClick: leftKey.HIDEOBJECT,
    rigTitle: '重置',
    rigClick: rigKey.HIDERESET
  },
  {
    leftTitle: '隔离选中物体',
    leftClick: leftKey.ISOLATEFOBJECT,
    rigTitle: '重置',
    rigClick: rigKey.ISOLATEFRESET
  },
  {
    leftTitle: '更改颜色',
    leftClick: leftKey.SHOWCOLORPICKER,
    rigTitle: '重置',
    rigClick: rigKey.COLORPICKERRESET
  },
  {
    leftTitle: '聚焦到选中物体',
    leftClick: leftKey.FOCUSOBJECT,
    rigTitle: '',
    rigClick: ''
  },
  {
    leftTitle: '聚焦到选中物体图纸',
    leftClick: leftKey.FOCUSINDWG,
    rigTitle: '',
    rigClick: ''
  },
  {
    leftTitle: '位置重置',
    leftClick: leftKey.RESETOBJECT,
    rigTitle: '',
    rigClick: ''
  },
  {
    leftTitle: '碰撞检测',
    leftClick: leftKey.COLLISIONDETECTION,
    rigTitle: '重置',
    rigClick: rigKey.COLLISIONRESET
  },
  {
    leftTitle: '加载Obj',
    leftClick: leftKey.LOADINGOBJ,
    rigTitle: '',
    rigClick: ''
  },
  {
    leftTitle: '存为选择集',
    leftClick: leftKey.SAVECOLLECTION,
    rigTitle: '',
    rigClick: ''
  },
  {
    leftTitle: '云端赋码',
    leftClick: leftKey.Bind_Code,
    rigTitle: '',
    rigClick: ''
  }
  // {
  //   leftTitle: '全部重置',
  //   leftClick: leftKey.RESETEVERYTHING,
  //   rigTitle: '',
  //   rigClick: ''
  // }
]

const filteredData = computed(() => {
  if (tourStage.value.isShowDWG) {
    return data // 显示所有数据
  } else {
    return data.filter((item) => item.leftClick !== 'FOCUSINDWG') // 过滤掉不需要显示的数据项
  }
})

const {
  resetFilters,
  filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()

const {
  ui: { columnColor, vjData, revitData },
  viewer: { instance },
  resources: {
    response: { resourceItems, project }
  }
} = useInjectedViewerState()

const pureColor = ref('409EFF')
const rightMenushow = ref(false)
const dialogVisible = ref(false)
const optionsComponent = ref({
  iconFontClass: 'iconfont',
  customClass: 'mx-context-menu-opacity',
  zIndex: 13,
  minWidth: 230,
  x: 500,
  y: 200
})
const colorpickerArgs = ref({
  isWidget: true,
  format: 'hex8',
  shape: 'circle',
  useType: 'pure',
  disableAlpha: false
})
// 被操作的id
const ids = ref()
watch(
  () => pureColor.value,
  (val, oldVal) => {
    //TODO: 这里要修改为, 只给选定的颜色着色
    for (const id of ids.value) {
      columnColor.value[id] = pureColor.value
    }
    const groups = []
    for (const key in columnColor.value) {
      groups.push({ objectIds: [key], color: columnColor.value[key] })
    }
    const result = hexToAlpha(val)
    const oldResult = hexToAlpha(oldVal)
    console.log(result)
    console.log(oldResult)

    if (
      result.color.toLowerCase().replace('#', '') ===
        oldResult.color.toLowerCase().replace('#', '') &&
      result.opacity !== 0
    ) {
      instance.selection.changeOpacity(ids.value, result.opacity)
    } else {
      instance.selection.setUserObjectColors([
        { objectIds: ids.value, color: result.color, alpha: result.opacity }
      ])
    }
  }
)

// 关闭着色弹窗
const confirmColor = () => {
  dialogVisible.value = false
}
// 隐藏构件
const hideObject = () => {
  hiddenObjectIds.value = [...hiddenObjectIds.value, ...ids.value]
}
// 隔离构件
const isolatedObject = () => {
  isolatedObjectIds.value = ids.value
}
// 聚焦到选中物体
const focusObject = () => {
  instance.zoom(ids.value)
}
const getLeafNodes = (node: { walk: (arg0: (n: any) => void) => void }) => {
  const leafNodes: any[] = []

  // Traverse the tree and find leaf nodes
  node.walk((n: { hasChildren: () => any }) => {
    if (!n.hasChildren()) {
      leafNodes.push(n)
    }
  })

  return leafNodes
}

const materialData = {
  id: MathUtils.generateUUID(),
  color: 0xdedede,
  opacity: 1,
  roughness: 1,
  metalness: 0,
  vertexColors: false
}
// 碰撞检测
const collisionDetection = () => {
  if (ids.value.length < 1) return
  const id_rvs_collidee: Map<string, NodeRenderView[]> = new Map()
  const id_rvs_target: Map<string, NodeRenderView[]> = new Map()
  const render = instance.getRenderer()
  const worldTree = instance.getWorldTree()
  const renderTree = worldTree.getRenderTree()
  const filteredNodes = worldTree.findAll((node: TreeNode) => {
    return node.model.renderView?.speckleType === SpeckleType.Mesh
  })

  for (const fNode of filteredNodes) {
    const rvs = renderTree.getRenderViewsForNode(fNode)
    if (rvs.length !== 0) {
      id_rvs_collidee.set(fNode.model.id, rvs)
      materialData.color = 0xdedede
      materialData.opacity = 0.2
      render.setMaterial(rvs, materialData)
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const targetRvs = renderTree.getRenderViewsForNodeId(ids.value)
  id_rvs_target.set(ids.value, targetRvs)

  boxCheck(id_rvs_target, id_rvs_collidee)
  //   instance.requestRender()
}
const boxCheck = (
  target: Map<string, NodeRenderView[]>,
  collidee: Map<string, NodeRenderView[]>
) => {
  const t_Collided = new Set()
  const c_Collided = new Set()
  for (const [t_id, t_rvs] of target) {
    for (const t_rv of t_rvs) {
      for (const [c_id, c_rvs] of collidee) {
        if (t_id == c_id) {
          break
        }
        for (const c_rv of c_rvs) {
          if (
            t_rv.aabb.intersectsBox(c_rv.aabb) &&
            !t_rv.aabb.containsBox(c_rv.aabb) &&
            !c_rv.aabb.containsBox(t_rv.aabb)
          ) {
            t_Collided.add(t_rv)
            c_Collided.add(c_rv)
          }
        }
      }
    }
  }
  const render = instance.getRenderer()
  instance.selection.removeSelection()
  materialData.color = 0xee0022
  materialData.opacity = 1
  render.setMaterial([...t_Collided], materialData)
  materialData.color = 0x4cb050
  materialData.opacity = 1
  render.setMaterial([...c_Collided], materialData)
  instance.requestRender()
}

const objModelLoading = () => {
  // instance.getWorldTree().purge()
  const loaderObj = new ObjLoader(
    instance.getWorldTree(),
    'http://localhost:3000/U11.obj',
    ''
  )
  const loader = new GltfLoader(
    instance.getWorldTree(),
    // 'http://localhost:3000/nolodGlb/NoLod_0.glb',
    'http://localhost:3000/IronMan.gltf',
    ''
  )
  instance.loadObject(loader, true)
  // for (let index = 0; index < 17; index++) {
  //   // if (index !== 16) {
  //   //   continue
  //   // }
  //   let str = 'http://localhost:3000/nolodGlb/NoLod_' + index + '.glb'
  //   const loader = new GltfLoader(instance.getWorldTree(), str, '')
  //   setTimeout(() => {
  //     instance.loadObject(loader, true)
  //   }, index * 1000 + 3000)
  //   /** Load the speckle data */
  // }
}
// 左边按钮公共事件
const leftClick = (key: string) => {
  switch (key) {
    case leftKey.HIDEOBJECT:
      hideObject()
      break
    case leftKey.ISOLATEFOBJECT:
      isolatedObject()
      break
    case leftKey.COLLISIONDETECTION:
      collisionDetection()
      break
    case leftKey.LOADINGOBJ:
      objModelLoading()
      break
    case leftKey.SHOWCOLORPICKER:
      showColorpicker()
      break
    case leftKey.FOCUSOBJECT:
      focusObject()
      break
    case leftKey.FOCUSINDWG:
      focusInDwg()

      break
    case leftKey.RESETOBJECT:
      instance.selection.resetObject()
      break

    case leftKey.RESETEVERYTHING:
      resetEverything()
      break
    case leftKey.SAVECOLLECTION:
      saveCollection()
      break
    case leftKey.Bind_Code:
      openBindCode()
      break
    default:
      console.log('未匹配事件')
  }
}
const commitId = resourceItems.value.map((item: any, index: number) => {
  return resourceItems.value[index].versionId as string
})
const streamId = computed(() => route.params.id as string)

const openBindCode = () => {
  emit.emit(MessageType.Bind_Code)
}
//存为选择集
const saveCollection = () => {
  const nodes = instance.selection.selectedNodes
  const res = nodes.map((node) => {
    const elementId = findUsefulIds(node, revitData.value)
    if (elementId) return elementId
  })

  const elementIds = Array.from(new Set(res)).map((item) => {
    return revitData.value.id2RevitId[item]
  })
  const param = {
    commitIds: commitId,
    streamId: streamId.value,
    elementIds,
    conditions: [],
    modifyUser: 'admin',
    name: '',
    color: '',
    selectIds: []
  }
  return new Promise((resolve, reject) => {
    fetchService.post('/sp/objects/addSelector.do', param).then((res: any) => {
      if (res.code === 200) {
        ElMessage.success('保存成功')
        resolve(res.data)
      } else {
        ElMessage({
          type: 'warning',
          message: res.msg
        })
        reject(res.msg)
      }
    })
  })
}
// 聚焦到结构树
const focusTree = () => {
  emit.emit(MessageType.FOCUS_TREE)
}

// 显示构件
const showColorpicker = () => {
  if (ids.value.length === 0) {
    return
  }
  if (columnColor.value) {
    const color = columnColor.value[ids.value[0]]
    if (color) {
      pureColor.value = color
    }
  }
  dialogVisible.value = true
}
// 右边按钮事件集
const rigClick = (key: string) => {
  switch (key) {
    case rigKey.HIDERESET:
      hideReset()
      break
    case rigKey.ISOLATEFRESET:
      isolatedReset()
      break
    case rigKey.COLORPICKERRESET:
      colorPickerReset()
      break
    case rigKey.COLLISIONRESET:
      collsionReset()
      break

    default:
      console.log('未匹配事件')
  }
}

// 聚焦到dwg
const focusInDwg = () => {
  if (ids.value.length > 0) {
    const id = ids.value[0]
    const elementId = revitData.value.id2RevitId[id]
    if (elementId) {
      const envelop = vjData.value.revitId2VjId[elementId].envelop
      if (envelop) {
        const map = vjData.value.map
        const bounds = map.getEnvelopBounds(envelop)
        // const center = bounds.center()
        // map.flyTo({
        //   center: map.toLngLat(center),
        //   zoom: 4
        // })
        const lnglatBouds = map.toLngLat(bounds)
        map.fitBounds(lnglatBouds, {
          padding: { top: 150, bottom: 150, left: 150, right: 150 }
        })
        flashPos(map, bounds)
      }
    }
  }
}

// 重置颜色
const colorPickerReset = () => {
  instance.selection.resetColor(ids.value)
  instance.selection.clearChangedColorObj(ids.value)
  columnColor.value = {}
}

// 隐藏重置
const hideReset = () => {
  hiddenObjectIds.value = []
}

// 隔离重置
const isolatedReset = () => {
  isolatedObjectIds.value = []
}

//碰撞检测重置
const collsionReset = () => {
  instance.getRenderer().resetMaterials()
  instance.requestRender()
}

// 打开弹窗
const setState = (data: {
  optionsComponentX: number
  optionsComponentY: number
  rightMenushow: boolean
  ids: string[]
}) => {
  rightMenushow.value = data.rightMenushow
  optionsComponent.value.x = data.optionsComponentX
  optionsComponent.value.y = data.optionsComponentY
  ids.value = data.ids
}

// 全部重置
const resetEverything = () => {
  //张洋逻辑: 继续楼下当前的所有隐藏构建id 在resetFIlter()后 调用showObjects()显示
  const nowHidden = hiddenObjectIds.value
  resetFilters()
  instance.showObjects(nowHidden)
  //重置位置
  instance.selection.resetObject()
  instance.selection.resetColor()
  instance.selection.clearChangedColorObj()
  columnColor.value = []
}

// 对外变量
defineExpose({
  setState
})
</script>
