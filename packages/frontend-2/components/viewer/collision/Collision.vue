<!-- eslint-disable vuejs-accessibility/click-events-have-key-events -->
<template>
  <ViewerLayoutPanel @close="reset">
    <template #actions>
      <div class="clearfix">
        <span>碰撞检测</span>
      </div>
    </template>

    <ElTabs
      v-show="!createIssueDialogVisible"
      v-model="activeName"
      class="my-tabs"
      type="card"
      @tab-click="tabClick"
    >
      <ElTabPane label="碰撞检测" name="first">
        <div class="tab-content">
          <div class="form-con">
            <div class="title">
              <ElIcon :size="20" class="left">
                <Filter />
              </ElIcon>
              <div>结果列表</div>
            </div>
            <ElForm style="max-width: 600px" label-width="auto" class="demo-ruleForm">
              <ElFormItem label="模型选择">
                <ElSelect v-model="modeSelectedValue" multiple placeholder="模型">
                  <ElOption
                    v-for="item in modelSelects"
                    :key="item.model.id"
                    :label="item.model.name"
                    :value="item.model.id"
                  />
                </ElSelect>
              </ElFormItem>
              <ElFormItem label="碰撞类别">
                <ElSelect
                  ref="selectRef"
                  v-model="typeSelectedValue"
                  multiple
                  placeholder="Category"
                >
                  <ElOption
                    v-for="(item, index) in categoryList"
                    :key="index"
                    :label="item.label"
                    :value="item.label"
                  />
                </ElSelect>
              </ElFormItem>
              <ElFormItem label="被碰撞类别">
                <ElSelect
                  ref="selectRef"
                  v-model="typeCollidedValue"
                  multiple
                  placeholder="Category"
                >
                  <ElOption
                    v-for="(item, index) in categoryList"
                    :key="index"
                    :label="item.label"
                    :value="item.label"
                  />
                </ElSelect>
              </ElFormItem>
            </ElForm>
            <div class="title" style="padding-bottom: 0">
              <ElIcon :size="20" class="left">
                <List />
              </ElIcon>
              <div>碰撞结果</div>
            </div>
          </div>
        </div>

        <div class="table-container">
          <div
            class="flex flex-row justify-start items-center"
            style="
              width: 100%;
              height: 34px;
              background-color: #f5f7fa;
              border-bottom: 1px solid #ebeef5;
            "
          >
            <span style="margin-left: 12px; font-size: 14px">
              {{ `${resultList.size ?? '0'}个碰撞` }}
            </span>
            <span style="margin-left: 12px; font-size: 14px; color: #909399">
              {{ `(总计${totalResultLength})` }}
            </span>
          </div>

          <ElScrollbar style="height: 250px">
            <div
              v-for="(item, index) in resultList"
              :key="index"
              @click="resultItemClick(item, index)"
              class="flex justify-start items-center flex-row cursor-pointer"
              style="height: 53px; border-bottom: 1px solid #ebeef5"
              :style="{ background: collisionSelectedIndex === index ? '#F1F7FF' : '' }"
            >
              <div
                class="flex justify-center"
                style="width: 55px; height: 39px; margin: 0 12px"
              >
                <img v-show="imgUrl" style="width: 100%" :src="imgUrl" alt="" />
              </div>
              <div>
                <div
                  style="
                    font: 14px;
                    width: 160px;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                  "
                >
                  {{ item[0].name }}
                </div>
                <div>
                  <span style="font-size: 12px; color: #a8abb2">
                    {{ [...item[1]].length }}个碰撞
                  </span>
                  <span
                    style="
                      font-size: 12px;
                      color: #a8abb2;
                      width: 130px;
                      overflow: hidden;
                      white-space: nowrap;
                      text-overflow: ellipsis;
                    "
                  >
                    {{ ` ${item[0].category}和${[...item[1]][0].category}碰撞` }}
                  </span>
                </div>
              </div>
            </div>
          </ElScrollbar>
        </div>
        <div style="gap: 8px" class="collbutton">
          <ElButton @click="recordCollision">生成问题</ElButton>
          <ElButton type="primary" @click="getCollision">开始检测</ElButton>
        </div>
      </ElTabPane>

      <ElTabPane label="问题记录" name="second">
        <ViewerCollisionIssueList
          ref="issueListRef"
          :edit-issue="editOneIssue"
          :stream-id="projectId"
          :commit-id="commitId"
        />
      </ElTabPane>
    </ElTabs>
    <ViewerCollisionCreateIssueDialog
      v-show="createIssueDialogVisible"
      ref="issueEditRef"
      :on-cancel="handleIssueCancel"
      :on-create="handleCreate"
      :is-add="isAdd"
      :stream-id="projectId"
      :commit-id="commitId"
      :result="collisionSelectedItem"
      :screen-shot="itemScreenShot"
    />
  </ViewerLayoutPanel>
</template>
<script setup lang="ts">
import {
  useInjectedViewerState,
  useInjectedViewer
} from '~~/lib/viewer/composables/setup'
import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
import { TreeNode } from '@speckle/viewer'
import { NodeRenderView } from '@speckle/viewer'
import { SpeckleType } from '@speckle/viewer'
import { MathUtils } from 'three'
import { ElSelect, ElOption, ElMessage } from 'element-plus'
import html2canvas from 'html2canvas'

const {
  resources: {
    response: { resourceItems }
  },
  ui: { treeData, revitData }
} = useInjectedViewerState()

let categoryList: any[] = []
treeData.value.forEach((item) => {
  categoryList = [...item.children, ...categoryList]
})

const isAdd = ref(false)
const activeName = ref<string>('first')
const { modelsAndVersionIds } = useInjectedViewerLoadedResources()
const modelSelects = ref(modelsAndVersionIds.value)
const createIssueDialogVisible = ref(false)
const route = useRoute()
const projectId = computed(() => route.params.id)
//TODO: 这里先只处理不合模的情况
const commitId = computed(() => resourceItems.value[0].versionId as string)
const selectRef = ref<typeof ElSelect | null>(null)
const { instance } = useInjectedViewer()
const worldTree = instance.getWorldTree()
const renderTree = worldTree.getRenderTree()
const render = instance.getRenderer()
const issueListRef = ref()
const issueEditRef = ref()
const meshNodes = worldTree.findAll((node: TreeNode) => {
  return node.model.renderView?.speckleType === SpeckleType.Mesh
})

const collisionSelectedIndex = ref(-1)
const collisionSelectedItem = ref()
const id_Material = new Map()
const id_rvs_collidee: Map<string, NodeRenderView[]> = new Map()
const id_rvs_target: Map<string, NodeRenderView[]> = new Map()
const materialData = {
  id: MathUtils.generateUUID(),
  color: 0x1f87e8,
  opacity: 1,
  roughness: 1,
  metalness: 0,
  vertexColors: false
}
//打开碰撞检测面板  设置默认材质
const setDefaultMaterial = () => {
  for (const meshnode of meshNodes) {
    const rvs: NodeRenderView[] = renderTree.getRenderViewsForNode(meshnode)
    //   if (!meshnode.model.id.includes('~')) id_rvs_collidee.set(meshnode.model.id, rvs)
    for (const rv of rvs) {
      const material = render.getMaterial(rv)
      id_Material.set(rv.batchId, material)
    }
    materialData.color = 0xdedede
    materialData.opacity = 0.2
    render.setMaterial(rvs, materialData)
  }
  instance.requestRender()
}
setDefaultMaterial()

// 方法

//键值对 category对应objectids
const name_objid = new Map()

categoryList.forEach((category: any) => {
  category.children.forEach((family: any) => {
    family.children.forEach((type: any) => {
      type.children.forEach((object: any) => {
        const typeName = category.label
        if (name_objid.has(typeName)) {
          name_objid.get(typeName).push({
            id: object.objId,
            name: type.name,
            category: category.name
          })
        } else {
          name_objid.set(typeName, [
            {
              id: object.objId,
              name: type.name,
              category: category.name
            }
          ])
        }
      })
    })
  })
})

const typeSelectedValue = ref([])
const typeCollidedValue = ref([])
const modeSelectedValue = ref<any>([])
if (modelSelects.value.length === 1) modeSelectedValue.value = modelSelects.value[0]

let typeSelectedRvs: NodeRenderView[] = []

const getCollision = () => {
  id_rvs_target.clear()
  id_rvs_collidee.clear()
  for (const name of typeSelectedValue.value) {
    const objids = name_objid.get(name)
    for (const objid of objids) {
      const rvs: NodeRenderView[] = renderTree.getRenderViewsForNodeId(objid.id)
      id_rvs_target.set(objid, rvs)
      typeSelectedRvs.push(...rvs)
    }
  }
  for (const name of typeCollidedValue.value) {
    const objids = name_objid.get(name)
    for (const objid of objids) {
      const rvs: NodeRenderView[] = renderTree.getRenderViewsForNodeId(objid.id)
      id_rvs_collidee.set(objid, rvs)
    }
  }

  materialData.color = 0xdedede
  materialData.opacity = 0.2
  render.setMaterial(typeSelectedRvs, materialData)
  instance.requestRender()
  boxCheck(id_rvs_target, id_rvs_collidee)
}

const reset = () => {
  render.resetMaterials()
  instance.requestRender()
}

const resultList = ref<any>([])
const totalResultLength = ref(0)
const imgUrl = ref()

const boxCheck = async (
  target: Map<string, NodeRenderView[]>,
  allIds: Map<string, NodeRenderView[]>
) => {
  //   tableData.value = []
  const t_Collided: Set<NodeRenderView> = new Set()
  const c_Collided: Set<NodeRenderView> = new Set()
  const tid_cid: Map<string, Set<string>> = new Map()
  for (const [t_id, t_rvs] of target) {
    for (const t_rv of t_rvs) {
      for (const [c_id, c_rvs] of allIds) {
        if (t_id === c_id) {
          break
        }
        for (const c_rv of c_rvs) {
          const c_batch = instance.getRenderer().getObject(c_rv)
          const t_batch = instance.getRenderer().getObject(t_rv)
          if (
            t_batch.aabb.intersectsBox(c_batch.aabb) &&
            !t_batch.aabb.containsBox(c_batch.aabb) &&
            !c_batch.aabb.containsBox(t_batch.aabb)
          ) {
            t_Collided.add(t_rv)
            c_Collided.add(c_rv)
            if (tid_cid.has(t_id)) {
              tid_cid.get(t_id)?.add(c_id)
            } else {
              const cset: Set<string> = new Set()
              cset.add(c_id)
              tid_cid.set(t_id, cset)
            }
          }
        }
      }
    }
  }
  resultList.value = tid_cid
  totalResultLength.value = 0
  for (const item of tid_cid) {
    totalResultLength.value += [...item[1]].length
  }

  const render = instance.getRenderer()
  materialData.color = 0xee0022
  materialData.opacity = 1
  render.setMaterial([...t_Collided], materialData)
  materialData.color = 0x4cb050
  materialData.opacity = 1
  render.setMaterial([...c_Collided], materialData)
  instance.requestRender()
  console.log(tid_cid)
  imgUrl.value = await getScreenShot()
}

const getScreenShot = async () => {
  const element = document.querySelector('#renderer') as HTMLElement
  const itsCanvas = await html2canvas(element, {
    allowTaint: true,
    useCORS: true,
    scrollY: 0,
    scrollX: 0,
    height: element.clientHeight,
    width: element.clientWidth
  })
  const url = downloadQRImg(itsCanvas)
  return url
}
const base64ToFile = (base64: any) => {
  const byteCharacters = atob(base64.split(',')[1])
  const byteArrays = []
  for (let i = 0; i < byteCharacters.length; i++) {
    byteArrays.push(byteCharacters.charCodeAt(i))
  }
  const blob = new Blob([new Uint8Array(byteArrays)], { type: 'image/jpeg' })
  const file = new File([blob], '三维场景快照', { type: blob.type })
  return file
}
const downloadQRImg = (canvas: any) => {
  /** 新Image对象，可以理解为DOM */
  const image = new Image()
  /** 解决跨域 Canvas 污染问题 */
  image.setAttribute('crossOrigin', 'anonymous')
  /** canvas.toDataURL 返回的是一串Base64编码的URL,指定格式 PNG */
  const imgUrl = canvas.toDataURL('image/png')
  image.src = imgUrl
  return imgUrl
}

const itemScreenShot = ref()
const resultItemClick = (data: any, index: number) => {
  collisionSelectedIndex.value = index
  collisionSelectedItem.value = data
  render.resetMaterials()
  setDefaultMaterial()

  const targetRvs = renderTree.getRenderViewsForNodeId(data[0].id)
  let collisionRvs = []
  Array.from(data[1]).forEach((item) => {
    const rvs = renderTree.getRenderViewsForNodeId(item.id)
    collisionRvs = [...collisionRvs, ...rvs]
  })

  console.log(targetRvs, collisionRvs)

  materialData.color = 0xf76560
  materialData.opacity = 1
  render.setMaterial(targetRvs, materialData)
  materialData.color = 0x7eb712
  materialData.opacity = 1
  render.setMaterial(collisionRvs, materialData)
  instance.requestRender()

  instance.zoom([data[0].id])
}

const tabClick = (tab: any) => {
  if (tab.paneName === 'second') {
    issueListRef.value.reFresh()
  } else {
    getCollision()
  }
}

const editOneIssue = (item: any) => {
  isAdd.value = false
  issueEditRef.value.beOpen(item)
  createIssueDialogVisible.value = true
}

const recordCollision = async () => {
  if (collisionSelectedIndex.value < 0)
    return ElMessage({
      type: 'warning',
      message: '请选择碰撞结果'
    })
  itemScreenShot.value = base64ToFile(await getScreenShot())
  isAdd.value = true
  issueEditRef.value.beOpen()
  createIssueDialogVisible.value = true
}

const handleIssueCancel = () => {
  createIssueDialogVisible.value = false
}
const handleCreate = () => {
  createIssueDialogVisible.value = false
  issueListRef.value.reFresh()
}
</script>

<style scoped lang="scss">
@import '~~/assets/css/public.css';

:deep() {
  .cell {
    font-size: 10px;
  }
}

.form-con {
  padding: 0 15px 5px;
  flex-shrink: 0;
  /* 防止表单内容被压缩 */
}

.title {
  display: flex;
  align-items: center;
  font-size: 13px;

  .left {
    margin-right: 6px;
  }

  padding-bottom: 10px;
}

.px-1 {
  padding-left: 15px;
  padding-right: 15px;
}

.my-tabs > .el-tabs__header {
  padding: 12px;
}

.collision-detection-tab {
  height: 100%;
  /* 确保标签页占满整个高度 */
}

.tab-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.table-container {
  flex-grow: 1;
  padding: 0px 5px 0 15px;
  overflow-y: auto;
  min-height: 100px;
  /* 设置最小高度以确保表格始终可见 */
}

.collbutton {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding: 10px 20px;
  flex-shrink: 0;
  /* 防止按钮被压缩 */
}
</style>
