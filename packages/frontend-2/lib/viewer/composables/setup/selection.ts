/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { ref } from 'vue'
import { SpeckleObject } from '~~/lib/common/helpers/sceneExplorer'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useInjectedViewerState, useInjectedViewer } from '~~/lib/viewer/composables/setup'
import { useCameraUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'
import { useSelectionEvents } from '~~/lib/viewer/composables/viewer'

// 家族选择模式控制变量
export const familySelectionMode = ref(false)
export const partTreeDataRef = ref<any[]>([])

// 家族选择辅助函数
function getFamilyObjectIds(clickedObjId: string): string[] {
  console.log('getFamilyObjectIds 调用 - clickedObjId:', clickedObjId)
  console.log('partTreeDataRef.value.length:', partTreeDataRef.value.length)
  
  if (!partTreeDataRef.value.length) {
    console.log('partTreeDataRef 为空，返回单个ID')
    return [clickedObjId]
  }
  
  // 查找点击的构件
  const clickedItem = partTreeDataRef.value.find(item => item.objId === clickedObjId)
  console.log('找到的点击构件:', clickedItem)
  
  if (!clickedItem) {
    console.log('未找到点击的构件，返回单个ID')
    return [clickedObjId]
  }
  
  let parentItem = clickedItem
  
  // 如果点击的是子构件，找到父构件
  if (clickedItem.level !== '1' && clickedItem.parentId) {
    const parent = partTreeDataRef.value.find(item => item.id === clickedItem.parentId)
    console.log('查找父构件 - parentId:', clickedItem.parentId, '找到:', parent)
    if (parent) parentItem = parent
  }
  
  console.log('确定的父构件:', parentItem)
  
  // 获取所有子构件
  const childIds = partTreeDataRef.value
    .filter(item => item.parentId === parentItem.id)
    .map(item => item.objId)
    .filter(Boolean)
  
  console.log('找到的子构件IDs:', childIds)
  
  const result = [parentItem.objId, ...childIds]
  console.log('最终返回的家族IDs:', result)
  
  return result
}

function useCollectSelection() {
  const {
    ui: { selection }
  } = useInjectedViewerState()

  const selectionCallback: Parameters<
    typeof useSelectionEvents
  >[0]['singleClickCallback'] = (_event, { firstVisibleSelectionHit }) => {
    if (!firstVisibleSelectionHit) return (selection.value = null) // reset selection location
    selection.value = firstVisibleSelectionHit.point
  }
  useSelectionEvents({
    singleClickCallback: selectionCallback,
    doubleClickCallback: selectionCallback
  })
}

function useSelectOrZoomOnSelection() {
  const state = useInjectedViewerState()
  const { clearSelection, addToSelection } = useSelectionUtilities()
  const { zoom } = useCameraUtilities()
  const { metadata: { worldTree } } = useInjectedViewer()
  const mp = useMixpanel()
  const logger = useLogger()

  const trackAndClearSelection = () => {
    clearSelection()
    mp.track('Viewer Action', {
      type: 'action',
      name: 'selection',
      action: 'clear',
      source: 'viewer'
    })
  }
  useSelectionEvents(
    {
      singleClickCallback: (args, { firstVisibleSelectionHit }) => {
        if (!args) return trackAndClearSelection()
        //如果是右键点击 无效化
        if (args.event && args.event.button === 2) {
          return
        }
        if (args.hits.length === 0) return trackAndClearSelection()
        if (!args.multiple) clearSelection() // note we're not tracking selectino clearing here

        if (!firstVisibleSelectionHit) return clearSelection()
        
        const clickedObjId = firstVisibleSelectionHit.node.model.id
        console.log('当前被点击: ', clickedObjId)
        // 家族选择模式判断
        if (familySelectionMode.value) {
          const familyIds = getFamilyObjectIds(clickedObjId as string)
          console.log('家族选择模式 - 选中构件族: ', familyIds)
          
          // 批量收集家族成员对象，避免多次触发 watch
          const familyObjects: SpeckleObject[] = []
          familyIds.forEach(objId => {
            const nodes = worldTree.value?.findAll((n: any) => {
              const raw = n.model?.raw
              return raw?.id === objId
            }) || []
            
            if (nodes.length > 0 && nodes[0]?.model?.raw) {
              familyObjects.push(nodes[0].model.raw as SpeckleObject)
            }
          })
          
          // 一次性批量更新选中对象，避免多次触发 watch
          if (!args.multiple) {
            // 如果不是多选，直接替换整个选择
            state.ui.filters.selectedObjects.value = familyObjects
          } else {
            // 如果是多选，合并到现有选择中，去除重复
            const existingIds = new Set(state.ui.filters.selectedObjects.value.map(obj => obj.id))
            const newObjects = familyObjects.filter(obj => !existingIds.has(obj.id))
            state.ui.filters.selectedObjects.value = [...state.ui.filters.selectedObjects.value, ...newObjects]
          }
          
          // 使用原生选择方法确保视觉效果
          state.viewer.instance.selection.selectObjects(familyIds)
          
          mp.track('Viewer Action', {
            type: 'action',
            name: 'selection',
            action: 'family-select',
            count: familyIds.length
          })
          
          return
        }

        // 原有的单个选择逻辑
        addToSelection(firstVisibleSelectionHit.node.model.raw as SpeckleObject)
        // Expands default viewer selection behaviour with a special case in diff mode.
        // In diff mode, if we select via a mouse click an object, and that object is
        // "modified", we want to select its pair as well.
        if (
          state.ui.diff.enabled.value &&
          state.ui.diff.result.value &&
          firstVisibleSelectionHit.node.model.raw.applicationId
        ) {
          const modifiedObjectPairs = state.ui.diff.result.value.modified
          const obj = firstVisibleSelectionHit.node.model.raw as SpeckleObject
          const pairedItems = modifiedObjectPairs.find((item) => {
            if (
              (item[0].model.raw as SpeckleObject).id === obj.id ||
              (item[1].model.raw as SpeckleObject).id === obj.id
            ) {
              return true
            }
          })
          if (!pairedItems) return

          const pair =
            (pairedItems[0].model.raw as SpeckleObject).id === obj.id
              ? (pairedItems[1].model.raw as SpeckleObject)
              : (pairedItems[0].model.raw as SpeckleObject)
          if (!pair) return
          addToSelection(pair)
        }
        mp.track('Viewer Action', {
          type: 'action',
          name: 'selection',
          action: 'select',
          multiple: args.multiple
        })
      },
      doubleClickCallback: (args, { firstVisibleSelectionHit }) => {
        if (!args) return zoom()
        if (!args.hits) return zoom()
        if (args.hits.length === 0) return zoom()

        const firstVisHit = firstVisibleSelectionHit
        if (!firstVisHit) return clearSelection()

        if (state.ui.filters.selectedObjects.value.length !== 0) {
          const ids = state.ui.filters.selectedObjects.value.map((o) => o.id as string)
          zoom(ids)
        } // else somethingn is weird.
        else {
          logger.warn(
            "Got a double click event but there's no selected object in the state - this should be impossible :)"
          )
        }
        mp.track('Viewer Action', {
          type: 'action',
          name: 'zoom',
          source: 'object-double-click'
        })
      }
    },
    { state }
  )
}

export function useViewerSelectionEventHandler() {
  useCollectSelection()
  useSelectOrZoomOnSelection()
}
