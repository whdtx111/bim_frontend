import { MathUtils } from 'three'
import { useAppStore } from '~/lib/core/helpers/pinia'
const appStore = useAppStore()

interface TreeHelperConfig {
  id: string
  children: string
  pid: string
}

// 默认配置
const DEFAULT_CONFIG: TreeHelperConfig = {
  id: 'id',
  children: 'children',
  pid: 'pid'
}

// 获取配置。  Object.assign 从一个或多个源对象复制到目标对象
const getConfig = (config: Partial<TreeHelperConfig>) =>
  Object.assign({}, DEFAULT_CONFIG, config)

export function listToTreeChangeLevelElement<T = any>(
  list: any[],
  config: Partial<TreeHelperConfig> = {}
): T[] {
  const conf = getConfig(config) as TreeHelperConfig
  const nodeMap = new Map()
  const result: T[] = []
  const { id, children, pid } = conf
  for (const node of list) {
    node[children] = node[children] || []
    nodeMap.set(node[id], node)
  }
  for (const node of list) {
    const parent = nodeMap.get(node[pid])
    ;(parent ? parent[children] : result).push(node)
  }
  return result
}

export function listToTreeWithPushElementIdToChild<T = any>(
  list: any[],
  config: Partial<TreeHelperConfig> = {}
): T[] {
  const conf = getConfig(config) as TreeHelperConfig
  const nodeMap = new Map()
  const result: T[] = []
  const { id, children, pid } = conf
  const wbsAllRelatedElementIdList = appStore.wbsAllRelated.reduce(
    (acc: any, cur: any) => {
      acc.push(...cur.elementId)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    },
    []
  )
  const allElementIdList = Object.values(appStore.elementList)?.map(
    (item: any) => item.label
  )
  const unRelatedElementIdList = allElementIdList.filter(
    (id: string) => !wbsAllRelatedElementIdList.includes(id)
  )
  const generateUnRelatedElementIdToList = () => {
    const uuid = MathUtils.generateUUID()
    return {
      id: uuid,
      pid: list.find((item: any) => item.wbsLv === '0')?.id,
      wbsCode: uuid,
      wbsName: '未关联',
      wbsLv: '1',
      defaultColor: '#808080',
      elementId: unRelatedElementIdList
    }
  }
  const unRelatedTree = generateUnRelatedElementIdToList()
  //加入到 list 末级
  list.push(unRelatedTree)

  for (const node of list) {
    if (node.elementId?.length) {
      node.children = [
        ...node.elementId.map((elementId: string) => {
          const uuid = MathUtils.generateUUID()
          return {
            id: uuid,
            pid: node.id,
            wbsCode: uuid,
            wbsName: elementId,
            isElementId: true
          }
        })
      ]
    }
    node[children] = node[children] || []
    nodeMap.set(node[id], node)
  }
  for (const node of list) {
    const parent = nodeMap.get(node[pid])
    if (parent) {
      parent[children].push(node)
    } else {
      result.push(node)
    }
  }
  return { tree: result, unRelatedTree }
}

export function listToTree<T>(
  list: any[],
  config: Partial<TreeHelperConfig> = {}
): T[] {
  const conf = getConfig(config) as TreeHelperConfig
  const nodeMap = new Map()
  const result: T[] = []
  const { id, children, pid } = conf

  for (const node of list) {
    node[children] = node[children] || []
    nodeMap.set(node[id], node)
  }
  for (const node of list) {
    const parent = nodeMap.get(node[pid])
    ;(parent ? parent[children] : result).push(node)
  }
  return result
}

export function treeToList<T = any>(
  tree: any,
  config: Partial<TreeHelperConfig> = {}
): T {
  config = getConfig(config)
  const { children } = config
  const result: any = [...tree]
  for (let i = 0; i < result.length; i++) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    if (!result[i][children!]) continue
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    result.splice(i + 1, 0, ...result[i][children!])
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return result
}

export function findNode<T = any>(
  tree: any,
  func: (arg: any) => any,
  config: Partial<TreeHelperConfig> = {}
): T | null {
  config = getConfig(config)
  const { children } = config
  const list = [...tree]
  for (const node of list) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    if (func(node)) return node
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion,@typescript-eslint/no-unsafe-argument
    node[children!] && list.push(...node[children!])
  }
  return null
}

export function findNodeAll<T = any>(
  tree: any,
  func: (arg: any) => any,
  config: Partial<TreeHelperConfig> = {}
): T[] {
  config = getConfig(config)
  const { children } = config
  const list = [...tree]
  const result: T[] = []
  for (const node of list) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    func(node) && result.push(node)
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion,@typescript-eslint/no-unsafe-argument
    node[children!] && list.push(...node[children!])
  }
  return result
}

/**
 * @description: Extract tree specified structure
 * @description: 提取树指定结构
 */
export function treeMap<T = any>(
  treeData: T[],
  opt: { children?: string; conversion: any }
): T[] {
  return treeData.map((item) => treeMapEach(item, opt))
}

/**
 * @description: Extract tree specified structure
 * @description: 提取树指定结构
 */
export function treeMapEach(
  data: any,
  { children = 'children', conversion }: { children?: string; conversion: any }
) {
  const haveChildren = Array.isArray(data[children]) && data[children].length > 0
  const conversionData = conversion(data) || {}
  if (haveChildren) {
    return {
      ...conversionData,
      [children]: data[children].map((i: number) =>
        treeMapEach(i, {
          children,
          conversion
        })
      )
    }
  } else {
    return {
      ...conversionData
    }
  }
}

/**
 * 递归遍历树结构
 * @param treeDatas 树
 * @param callBack 回调
 * @param parentNode 父节点
 */
export function eachTree(treeDatas: any[], callBack: any, parentNode = {}) {
  treeDatas.forEach((element) => {
    const newNode = callBack(element, parentNode) || element
    if (element.children) {
      eachTree(element.children, callBack, newNode)
    }
  })
}

/**
 * 根据节点ID查找所有父级节点
 * @param {Array} tree 树形数据
 * @param {string|number} targetId 目标节点ID
 * @param {string} [childrenKey='children'] 子节点字段名
 * @returns {Array} 父级节点数组（从根到父级，不包含目标节点本身）
 */
export function findParentNodes(
  tree: any,
  targetId: any,
  targetKey = 'id',
  childrenKey = 'children'
) {
  const path: any = [] // 存储遍历路径

  const traverse = (node: any, parentPath: any) => {
    const currentPath = [...parentPath, node] // 记录当前路径

    if (node[targetKey] === targetId) {
      // 找到目标节点，将路径保存到外部变量
      path.push(...currentPath.slice(0, -1)) // 排除目标节点自身
      return true
    }

    if (node[childrenKey]) {
      for (const child of node[childrenKey]) {
        if (traverse(child, currentPath)) return true // 提前终止遍历
      }
    }
    return false
  }

  for (const node of tree) {
    if (traverse(node, [])) break
  }

  return path
}
