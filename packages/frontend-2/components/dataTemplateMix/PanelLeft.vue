<template>
  <div class="panel-left">
    <section class="header-tree" :style="treeStyle">
      <div class="header">
        <div class="back" @click="handleRouteBack">
          <i class="iconfont icon-arrow-narrow-left"></i>
          <span class="back-label">数据模版</span>
        </div>
        <div
          v-if="model"
          class="model"
          :class="model?.previewUrl ? 'with-model' : 'no-model'"
        >
          <i class="iconfont icon-moxingchakan"></i>
          <span class="pl-1 truncate">{{ model?.name }}</span>
        </div>
      </div>
      <div class="tree" @contextmenu="handleDropdownVisible">
        <ElScrollbar v-if="!isEmpty(templateTree.data)">
          <ElTree
            ref="treeRef"
            node-key="id"
            :data="templateTree.data"
            :props="templateTree.props"
            highlight-current
            default-expand-all
            :expand-on-click-node="false"
            @node-click="handleNodeClick"
          >
            <template #default="{ node, data }">
              <div class="node-item" :class="{ 'is-leaf': node.isLeaf }">
                <span class="flex-1 flex items-center gap-1">
                  <svg
                    v-if="node.isLeaf && !['0'].includes(String(data.type))"
                    class="icon svg-icon"
                    aria-hidden="true"
                  >
                    <use xlink:href="#icon-document-color-copy"></use>
                  </svg>
                  <svg v-else class="icon svg-icon" aria-hidden="true">
                    <use xlink:href="#icon-wenjianjia-moren"></use>
                  </svg>
                  <span>{{ node.label }}</span>
                </span>
                <DataTemplateMixComponentsContextMenu
                  :key="data.id"
                  trigger="click"
                  :dropdown-items="handleGetDropdownItems(node)"
                  @tree-action="handleTemplateAction"
                >
                  <svg class="icon svg-icon more pr-2" aria-hidden="true">
                    <use xlink:href="#icon-more"></use>
                  </svg>
                </DataTemplateMixComponentsContextMenu>
              </div>
            </template>
          </ElTree>
        </ElScrollbar>
        <ElEmpty v-else description="还没有根节点" class="h-full">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" class="!w-[120px]" />
          </template>
          <ElButton
            size="default"
            icon="CirclePlus"
            @click="handleTemplateAction({ command: 'createFolder', node: {} })"
          >
            新建文件夹
          </ElButton>
        </ElEmpty>
        <div v-if="!isEmpty(templateTree.data)" class="py-2">
          <DataTemplateMixComponentsDropdownTemplateType
            @command="handleCreateTemplate"
          >
            <ElButton icon="CirclePlus" size="default">新建模板</ElButton>
          </DataTemplateMixComponentsDropdownTemplateType>
        </div>
        <DataTemplateMixComponentsContextMenu
          ref="contextMenuRef"
          @tree-action="handleTemplateAction"
        />
      </div>
    </section>
    <section ref="templateInfoRef" class="template-info">
      <div class="title">模板信息</div>
      <div class="template-info-item">
        <span class="label">模板名称</span>
        <span class="value">{{ currentTreeNodeData.name }}</span>
      </div>
      <div class="template-info-item">
        <span class="label">模板类型</span>
        <span class="value">{{ getTemplateNameByType(currentTreeNodeData.type) }}</span>
      </div>
      <div class="template-info-item">
        <span class="label">版本</span>
        <span v-if="currentTreeNodeData.version">
          <ElTag color="primary">{{ currentTreeNodeData.version }}</ElTag>
        </span>
      </div>
      <div class="template-info-item">
        <span class="label">创建人</span>
        <span class="value">{{ currentTreeNodeData.modifyUser }}</span>
      </div>
      <div class="title">其他编辑</div>
      <div
        v-for="{ label, name, disabled = false } in editItems"
        :key="name"
        class="template-info-item"
      >
        <span class="label">{{ label }}</span>
        <span class="value">
          <ElButton
            type="primary"
            class="w-[100px]"
            :disabled="disabled"
            @click="handleEdit(name)"
          >
            编辑
          </ElButton>
        </span>
      </div>
    </section>
    <CreateTemplate
      ref="createTemplateRef"
      :template-type="createTemplate.templateType"
      @set-tree-current="handleSetTreeCurrent"
    />
    <MetaInfoEdit ref="metaInfoEditRef" />
    <ModelTreeEdit ref="modelTreeEditRef" />
    <TemplateTreeEdit ref="templateTreeEditRef" :data="dropdownItem" />
  </div>
</template>

<script lang="ts" setup>
import CreateTemplate from './components/CreateTemplate.vue'
import MetaInfoEdit from './components/MetaInfoEdit.vue'
import ModelTreeEdit from './components/ModelTreeEdit.vue'
import TemplateTreeEdit from './components/TemplateTreeEdit.vue'
import { isEmpty } from 'lodash-es'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { useElementSize } from '@vueuse/core'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

defineProps({
  model: {
    type: Object
  }
})

const treeRef = ref()
const templateInfoRef = ref()
const metaInfoEditRef = ref()
const modelTreeEditRef = ref()
const templateTreeEditRef = ref()

const contextMenuRef = ref()

const { height: templateInfoNodeHeight } = useElementSize(templateInfoRef)
const dataTemplateMixStore = useDataTemplateMixStore()

const { templateTree } = storeToRefs(dataTemplateMixStore)

const router = useRouter()

const createTemplateRef = ref()

const editItems: any = ref([])

const dropdownItem: any = ref({})

const createTemplate = ref({
  templateType: ''
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
const currentTreeNodeData = computed(() => templateTree.value?.currentNode.data ?? {})

const treeStyle = computed(() => {
  return {
    height: `calc(100% - 60px - ${templateInfoNodeHeight.value}px)`
  }
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value,
  (data) => {
    if (templateTree.value.typeMap[data.type] === '1') {
      //wbs类型
      editItems.value = [
        { label: '属性字段对应', name: 'propFieldsMap' },
        { label: '模板元数据定义', name: 'metaData' },
        { label: '工程分解结构关联', name: 'elementWbsRelate' }
      ]
    }
    if (templateTree.value.typeMap[data.type] === '2') {
      //bom类型 => 生产制造bom
      editItems.value = [
        { label: '构件关联', name: 'elementRelate' },
        { label: '模板元数据定义', name: 'metaData' }
      ]
    }
    if (templateTree.value.typeMap[data.type] === '3') {
      //bom类型 => 现场安装bom
      editItems.value = [
        { label: '构件关联', name: 'elementRelate' },
        { label: '模板元数据定义', name: 'metaData' }
      ]
    }
    if (templateTree.value.typeMap[data.type] === '4') {
      //自定义模板
      editItems.value = [
        { label: '构件关联', name: 'elementRelate' },
        { label: '模板属性管理', name: 'propertyRelate', disabled: true },
        { label: '模板元数据定义', name: 'metaData' }
      ]
    }
  }
)

const handleDropdownVisible = (event) => {
  contextMenuRef.value.showDropdown(event)
}

const handleGetDropdownItems = (node) => {
  if (node.isLeaf && !['0'].includes(String(node.data.type))) {
    return [
      { command: 'rename', label: '重命名', icon: '', node },
      { command: 'delete', label: '删除', icon: '', node }
    ]
  } else {
    return [
      { command: 'bom', label: '添加物料清单模板(BOM)', icon: '', node },
      { command: 'custom', label: '添加自定义模板', icon: '', node },
      { command: 'renameFolder', label: '重命名', icon: '', node },
      { command: 'delete', label: '删除', icon: '', node }
    ]
  }
}

const handleTemplateAction = ({ command, node }) => {
  dropdownItem.value = { command, node }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (['rename', 'renameFolder', 'createFolder'].includes(command)) {
    templateTreeEditRef.value.handleOpen()
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (['bom', 'custom'].includes(command)) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    handleCreateTemplate(command, node)
  }
  if ('delete' === command) {
    handleDeleteNode(node)
  }
}

const handleSetTreeCurrent = (nodeId: string) => {
  treeRef.value.setCurrentKey(nodeId)
}

const handleDeleteNode = (node: any) => {
  ElMessageBox({
    title: '删除',
    message: h('p', null, [
      h('span', null, '是否确认删除'),
      h(
        'span',
        {
          style: {
            color: 'red',
            padding: '0 4px'
          }
        },
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        node.data.name
      ),
      h('span', null, '?')
    ]),
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
    buttonSize: 'default',
    draggable: true
  }).then(async () => {
    const params = {
      id: node.data.id
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/newTemplate/deleteTemplate.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
      if (currentTreeNodeData.value.id === node.data.id) {
        templateTree.value.currentNode = {}
      }
      await dataTemplateMixStore.getTemplateTree()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const getTemplateNameByType = (templateType: string) => {
  const { typeNameList, typeMap } = unref(templateTree)
  if (templateType) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return typeNameList.find((item: any) => item.type === typeMap?.[templateType])?.name
  }
}

const handleCreateTemplate = (templateType: string, node: any) => {
  createTemplate.value = {
    ...unref(createTemplate),
    templateType
  }
  createTemplateRef.value.handleOpen(node)
}

const handleEdit = (name: string) => {
  if (name === 'metaData') {
    metaInfoEditRef.value.handleOpen()
  }
  if (name === 'elementRelate') {
    modelTreeEditRef.value.handleOpen()
  }
}

const handleRouteBack = () => {
  templateTree.value.currentNode = {}
  router.go(-1)
}

const handleNodeClick = (_, node) => {
  if (node.isLeaf && node.data.type?.toString() !== '0') {
    templateTree.value.currentNode = node
  }
}

onMounted(() => {
  dataTemplateMixStore.getTemplateTree()
})
</script>

<style scoped lang="scss">
.panel-left {
  display: flex;
  flex-direction: column;
  height: 100%;
  .header-tree {
    flex-grow: 1;
    > .header {
      display: flex;
      align-items: center;
      height: 60px;
      padding: 0 12px;
      position: relative;
      &:after {
        content: '';
        position: absolute;
        height: 1px;
        background-color: #eaecf0;
        bottom: 0;
        width: calc(100% - 24px);
        left: 12px;
      }
      .back {
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        .iconfont {
          color: #000000;
          font-size: 24px;
        }
        &-label {
          font-size: 20px;
          font-weight: 700;
        }
      }
      .model {
        display: flex;
        align-items: center;
        background-color: #f2f4f7;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        margin-left: 16px;
        &.with-model {
          background: rgb(232, 243, 255);
          color: rgb(64, 128, 255);
        }
        &.no-model {
          background: rgba(242, 244, 247, 1);
          color: rgba(71, 84, 103, 1);
        }
      }
    }
    > .tree {
      padding: 12px;
      height: calc(100% - 60px - 40px);
      .node-item {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 2px;
        color: #101828;
        font-weight: 600;
        font-size: 14px;
        &.is-leaf {
          font-weight: 500;
        }
        .more {
          display: none;
          font-size: 24px;
        }
        &:hover {
          .more {
            display: block;
          }
        }
      }
      :deep .el-empty {
        &__image {
          display: flex;
          justify-content: center;
        }
      }
    }
  }
  .template-info {
    padding: 12px;
    > .title {
      background-color: #f2f4f7;
      color: #182230;
      font-weight: 600;
      font-size: 14px;
      padding: 3px 12px;
      margin-bottom: 4px;
    }
    &-item {
      height: 38px;
      padding-left: 12px;
      font-size: 14px;
      font-weight: 400;
      display: flex;
      justify-content: space-between;
      align-items: center;
      &:not(:last-child) {
        border-bottom: 1px solid #eaecf0;
      }
      .label {
        color: #344054;
      }
      .value {
        color: #101828;
      }
    }
  }
}
</style>
