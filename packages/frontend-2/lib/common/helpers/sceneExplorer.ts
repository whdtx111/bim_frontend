// Note: minor typing hacks for less squiggly lines in the explorer.
// TODO: ask alex re viewer data tree types

export type ExplorerNode = {
  guid?: string
  data?: SpeckleObject
  raw?: SpeckleObject
  atomic?: boolean
  model?: Record<string, unknown>
  children: ExplorerNode[]
}

export type SpeckleReference = {
  referencedId: string
}

export interface SpeckleObject {
  id?: string
  elements?: SpeckleReference[]
  children?: SpeckleObject[] | SpeckleReference[]
  name?: string
  speckle_type?: string
  definition?: any
  [key: string]: unknown
}
export interface TreeNode {
  isRelation: boolean
  id: string
  parentId?: string
  level?: string
  label: string
  name: string
  objId?: string
  resourceId?: string
  children?: TreeNode[]
}
export interface DataNode {
  id: string
  parentId: string
  label: string
  name?: string
  objId?: string
  children?: DataNode[]
}

export interface TtreeItem {
  id: number
  data: {
    name: string
  }
}
