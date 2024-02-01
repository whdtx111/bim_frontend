import { RichTextEditor, SpeckleViewer } from '@speckle/shared'
import { sortBy } from 'lodash-es'
import { graphql } from '~~/lib/common/generated/gql'
import {
  CommentContentInput,
  LinkableCommentFragment
} from '~~/lib/common/generated/gql/graphql'
import { modelRoute } from '~~/lib/common/helpers/route'
import { CommentEditorValue } from '~~/lib/viewer/composables/commentManagement'
import { ViewerHashStateKeys } from '~~/lib/viewer/composables/setup/urlHashState'

export function convertCommentEditorValueToInput(
  value: CommentEditorValue
): CommentContentInput {
  return {
    doc: value.doc || null,
    blobIds: value.attachments?.map((a) => a.result.blobId) || []
  }
}

export function isValidCommentEditorValue(val: CommentEditorValue) {
  const input = convertCommentEditorValueToInput(val)
  return isValidCommentContentInput(input)
}

export function isValidCommentContentInput(input: CommentContentInput) {
  if (!input.doc && !(input.blobIds || []).length) return false
  if (input.doc && RichTextEditor.isDocEmpty(input.doc)) return false

  return true
}

graphql(`
  fragment LinkableComment on Comment {
    id
    viewerResources {
      modelId
      versionId
      objectId
    }
  }
`)

export function getLinkToThread(projectId: string, thread: LinkableCommentFragment) {
  if (!thread.viewerResources.length) return undefined
  const sortedResources = sortBy(thread.viewerResources, (r) => {
    if (r.versionId) return 1
    if (r.modelId) return 2
    if (r.objectId) return 3
  })

  const resource = sortedResources[0]
  const resourceUrlBuilder = SpeckleViewer.ViewerRoute.resourceBuilder()
  if (resource.modelId) {
    resourceUrlBuilder.addModel(resource.modelId, resource.versionId || undefined)
  } else {
    resourceUrlBuilder.addObject(resource.objectId)
  }

  return modelRoute(projectId, resourceUrlBuilder.toString(), {
    [ViewerHashStateKeys.FocusedThreadId]: thread.id
  })
}

// 返回随机颜色
export function getRandomColor() {
  var letters = '0123456789ABCDEF'
  var color = '#'
  for (var i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)]
  }
  return color
}

// 返回json 里面对呀key的数组合集
export function getAllIds(obj: any[], keyID: string = 'id'): any[] {
  let ids: any[] = []

  // 检查对象是否是数组
  if (Array.isArray(obj)) {
    obj.forEach((item) => {
      // 递归调用函数，处理数组中的每个对象
      ids = ids.concat(getAllIds(item, keyID))
    })
  } else if (typeof obj === 'object') {
    // 对象不是数组，则遍历其属性
    for (let key in obj) {
      // 如果属性是 "id"，则添加到数组中
      if (key === keyID) {
        ids.push(obj[key])
      } else if (typeof obj[key] === 'object') {
        // 如果属性是对象，则递归处理
        ids = ids.concat(getAllIds(obj[key], keyID))
      }
    }
  }
  // 使用 Set 去重
  let uniqueArray = [...new Set(ids)]

  // 使用 filter 去除空数据
  let filteredArray = uniqueArray.filter(
    (item) =>
      item !== null && item !== undefined && item !== '' && item !== false && item !== 0
  )

  return filteredArray
}

//通过一个DataNode对象, 获取他的children以及他的children的children(如果有)的所有objId
export function getNodeAllObjId(node: any): string[] {
  const objIds: string[] = []
  if (node.objId) {
    objIds.push(node.objId)
  }
  if (node.children) {
    for (const child of node.children) {
      objIds.push(...getNodeAllObjId(child))
    }
  }
  return objIds
}

// 从16进制色值 获取颜色和透明度
export function hexToAlpha(hexColor: any) {
  if (hexColor.length < 9) {
    return {
      color: hexColor,
      opacity: 1
    }
  }
  // 使用正则表达式提取最后一个字符作为透明度值
  var alpha = hexColor.slice(-2)
  var color = hexColor.slice(0, -2)
  console.log(alpha)
  // 将透明度值转换为十进制
  var alphaDecimal = parseInt(alpha, 16)

  // 返回透明度值（0-1之间的小数）
  const opacity = alphaDecimal / 255
  return {
    color,
    opacity
  }
}
