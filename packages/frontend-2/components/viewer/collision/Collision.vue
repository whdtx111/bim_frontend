<template>
  <ViewerLayoutPanel @close="$emit('close')">
    <template #actions>
      <div class="clearfix">
        <span>碰撞检测</span>
      </div>
    </template>
    <div class="form-con">
      <div class="title">
        <el-icon :size="20" class="left">
          <Filter />
        </el-icon>
        <div>筛选</div>
      </div>
      <el-form style="max-width: 600px" label-width="auto" class="demo-ruleForm">
        <el-form-item label="模型选择" prop="model">
          <el-select
            multiple
            v-model="modeSelectedValue"
            placeholder="模型"
            @change="modelhandleChange"
          >
            <el-option
              v-for="item in modelSelects"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="类型筛选" prop="type">
          <el-select
            multiple
            v-model="typeSelectedValue"
            placeholder="Category"
            ref="selectRef"
            @change="typeHandleChange"
            @remove-tag="typeHandleRemove"
          >
            <el-option
              v-for="[ttname, ids] in name_objid"
              :key="ids"
              :label="ttname"
              :value="ttname"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="title">
        <el-icon :size="20" class="left">
          <List />
        </el-icon>
        <div>筛选</div>
      </div>
    </div>
    <div class="flex flex-col px-1">
      <el-table
        :data="tableData"
        style="width: 100%"
        empty-text="暂无数据"
        size="small"
        :show-overflow-tooltip="true"
        highlight-current-row
        @row-click="zoomToRow"
      >
        <!-- <el-table-column type="selection" width="55" /> -->
        <el-table-column prop="tid" label="targetID" show-overflow-tooltip />
        <el-table-column prop="cid" label="CollisionID" show-overflow-tooltip />
      </el-table>
    </div>
    <div class="collbutton">
      <el-button type="primary" @click="getCollision">开始检测</el-button>
    </div>
  </ViewerLayoutPanel>
</template>
<script setup lang="ts">
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
import { ProjectLatestModelsQuery } from '~~/lib/common/generated/gql/graphql'
import { useQuery } from '@vue/apollo-composable'
import { latestModelsQuery } from '~~/lib/projects/graphql/queries'
import { TreeNode } from '@speckle/viewer'
import { NodeRenderView } from '@speckle/viewer'
import { SpeckleType } from '@speckle/viewer'
import { MathUtils } from 'three'
import { ElSelect, ElOption } from 'element-plus'
const selectRef = ref<typeof ElSelect | null>(null)
const { instance } = useInjectedViewer()
const worldTree = instance.getWorldTree()
const renderTree = worldTree.getRenderTree()
const render = instance.getRenderer()
const meshNodes = worldTree.findAll((node: TreeNode) => {
  return node.model.renderView?.speckleType === SpeckleType.Mesh
})
const id_Material = new Map()
const id_rvs_collidee: Map<string, NodeRenderView[]> = new Map()
let id_rvs_target: Map<string, NodeRenderView[]> = new Map()
const materialData = {
  id: MathUtils.generateUUID(),
  color: 0x1f87e8,
  opacity: 1,
  roughness: 1,
  metalness: 0,
  vertexColors: false
}
for (const meshnode of meshNodes) {
  const rvs: NodeRenderView[] = renderTree.getRenderViewsForNode(meshnode)
  id_rvs_collidee.set(meshnode.model.id, rvs)
  const material = render.getMaterial(rvs[0])
  id_Material.set(meshnode.model.id, material)
  materialData.color = 0xdedede
  materialData.opacity = 0.2
  render.setMaterial(rvs, materialData)
}
instance.requestRender()

const rootNodes = worldTree.findAll((node: TreeNode) => {
  return node.model.id === 'ROOT'
})

const name_objid = new Map()
worldTree.walk((node: TreeNode) => {
  if (
    node.model.renderView?.speckleType === SpeckleType.Mesh &&
    node.model.raw?.renderMaterial?.name
  ) {
    const typeName = node.model.raw?.renderMaterial?.name
    if (name_objid.has(typeName)) {
      name_objid.get(typeName).push(node.model.id)
    } else {
      name_objid.set(typeName, [node.model.id])
    }
  }
  return node.model.raw?.renderMaterial?.name
})

const { project, resourceItems } = useInjectedViewerLoadedResources()

const latestModelsQueryVariables = computed(
  (): ProjectLatestModelsQuery => ({
    projectId: project.value?.id
  })
)
const { result: baseResult } = useQuery(
  latestModelsQuery,
  () => latestModelsQueryVariables.value
)
const currentRow = ref([])
const modelSelects = baseResult.value?.project.models.items
const typeSelectedValue = ref('')
const modeSelectedValue = ref('')

let isRemove = false
let typeSelectedRvs: NodeRenderView[] = []
const typeHandleChange = (value: any) => {
  if (!isRemove) {
    if (selectRef.value) {
      selectRef.value.blur()
    }
    typeSelectedRvs = []
    id_rvs_target.clear()
    console.log('选中的值:', value)
    for (const name of value) {
      const objids = name_objid.get(name)
      for (const objid of objids) {
        const rvs: NodeRenderView[] = renderTree.getRenderViewsForNodeId(objid)
        id_rvs_target.set(objid, rvs)
        typeSelectedRvs.push(...rvs)
      }
    }
    materialData.color = 0x1f87e8
    materialData.opacity = 1
    render.setMaterial(typeSelectedRvs, materialData)
    instance.requestRender()
  }
  isRemove = false
}
const typeHandleRemove = (value: any) => {
  isRemove = true
  const resetIds = name_objid.get(value)
  for (const objid of resetIds) {
    const targetRvs: NodeRenderView[] = renderTree.getRenderViewsForNodeId(objid)
    const materialObj = id_Material.get(objid)
    render.setMaterial(targetRvs, materialObj)
  }
  instance.requestRender()
}

const getCollision = () => {
  materialData.color = 0xdedede
  materialData.opacity = 0.2
  render.setMaterial(typeSelectedRvs, materialData)
  instance.requestRender()
  boxCheck(id_rvs_target, id_rvs_collidee)
}

const zoomToRow = (row: any) => {
  instance.zoom([row.tid, row.cid])
}

// const zoomToCell = (row: any, column: any) => {
//   instance.zoom([row.tid, row.cid])
// }

const boxCheck = (
  target: Map<string, NodeRenderView[]>,
  collidee: Map<string, NodeRenderView[]>
) => {
  tableData.value = []
  const t_Collided: Set<NodeRenderView> = new Set()
  const c_Collided: Set<NodeRenderView> = new Set()
  const tid_cid: Map<string, Set<string>> = new Map()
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
            if (tid_cid.has(t_rv._renderData.id)) {
              tid_cid.get(t_rv._renderData.id)?.add(c_rv._renderData.id)
            } else {
              let cset: Set<string> = new Set()
              cset.add(c_rv._renderData.id)
              tid_cid.set(t_rv._renderData.id, cset)
            }
          }
        }
      }
    }
  }
  const render = instance.getRenderer()
  materialData.color = 0xee0022
  materialData.opacity = 1
  render.setMaterial([...t_Collided], materialData)
  materialData.color = 0x4cb050
  materialData.opacity = 1
  render.setMaterial([...c_Collided], materialData)
  instance.requestRender()
  //id匹配id模式
  for (const [tid, cids] of tid_cid) {
    for (const cid of cids) {
      const obj = {
        tid: tid,
        cid: cid
      }
      tableData.value.push(obj)
    }
  }

  // id匹配类型模式
  // for (const rvs of t_Collided) {
  //   for (const [name, objids] of name_objid) {
  //     for (const rvid of objids) {
  //       if (rvs._renderData.id === rvid) {
  //         const obj = {
  //           oid: rvs._renderData.id,
  //           oname: name
  //         }
  //         tableData.value.push(obj)
  //       }
  //     }
  //   }
  // }
}

let tableData = ref([])

interface RuleForm {
  modle: any[] | undefined
  type: any[] | undefined
  modelName: string | undefined
}
const ruleForm = reactive<RuleForm>({
  modle: [],
  type: [],
  modelName: project.value?.name
})

const modelhandleChange = () => {}
</script>

<style scoped lang="scss">
@import '~~/assets/css/public.css';

:deep() {
  .cell {
    font-size: 10px;
  }
}
.form-con {
  padding: 15px 20px 0px;
}
.title {
  display: flex;
  align-items: center;
  font-size: 13px;
  .left {
    margin-right: 6px;
  }
  padding-bottom: 10px;
  margin-bottom: 15px;
  border-bottom: 1px solid var(--el-border-color);
}
.px-1 {
  padding-left: 15px;
  padding-right: 15px;
}
.collbutton {
  padding: 7px 16px 7px 197px;
}
</style>
