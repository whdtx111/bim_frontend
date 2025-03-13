<template>
  <div class="select-none page-mine-tree">
    <slot name="header"></slot>
    <ElTree
      v-if="treeData?.length"
      ref="treeRef"
      v-bind="$attrs"
      :data="treeData"
      draggable
      default-expand-all
      node-key="id"
      highlight-current
      :expand-on-click-node="false"
      @node-drag-end="handleDrop"
      @node-click="handleClick"
    >
      <template #default="scope">
        <div :class="['text-black']">
          <svg
            v-if="
              scope.data.type === 'folder' &&
              scope.node.level === 1 &&
              !scope.node.expanded
            "
            class="icon inline-block text-base"
            aria-hidden="true"
          >
            <use :xlink:href="icons[0]"></use>
          </svg>
          <svg
            v-if="
              scope.data.type === 'folder' &&
              scope.node.level === 1 &&
              scope.node.expanded
            "
            class="icon inline-block text-base"
            aria-hidden="true"
          >
            <use :xlink:href="icons[1]"></use>
          </svg>
          <svg
            v-if="
              scope.data.type === 'folder' &&
              scope.node.level >= 2 &&
              scope.node.expanded
            "
            class="icon inline-block text-base"
            aria-hidden="true"
          >
            <use :xlink:href="icons[2]"></use>
          </svg>
          <svg
            v-if="
              scope.data.type === 'folder' &&
              scope.node.level >= 2 &&
              !scope.node.expanded
            "
            class="icon inline-block text-base"
            aria-hidden="true"
          >
            <use :xlink:href="icons[3]"></use>
          </svg>
          <svg
            v-if="scope.data.type === 'template'"
            class="icon inline-block text-base"
            aria-hidden="true"
          >
            <use xlink:href="#icon-document-color-copy"></use>
          </svg>
          <span class="pl-1">{{ scope.node.label }}</span>
        </div>
        <div class="extra" v-if="userStore.hasPermission(['dataTemplate:2'])">
          <el-icon @click.stop="(e) => handleExtraClick(scope, e)">
            <MoreFilled />
          </el-icon>
        </div>
      </template>
    </ElTree>
    <template v-else>
      <el-empty description="还没有根节点" class="mt-0 !py-0">
        <template #image>
          <img src="~~/assets/images/empty-box.png" alt="" class="!w-[100px]" />
        </template>
        <el-button
          size="default"
          icon="CirclePlus"
          @click="handleAction.addRoot"
          v-if="userStore.hasPermission(['dataTemplate:2'])"
        >
          创建根节点
        </el-button>
      </el-empty>
    </template>
    <ClientOnly>
      <ContextMenu
        v-model:show="settingShow"
        :options="optionsComponent"
        v-if="userStore?.hasPermission(['dataTemplate:2'])"
      >
        <ContextMenuItem
          v-for="(item, index) in treeList"
          v-if="isRightClickNode"
          class="hover:opacity-90"
          @click="item.cb"
        >
          <div :key="index" class="text-center">
            {{ item.title }}
          </div>
        </ContextMenuItem>
        <ContextMenuItem
          v-for="(item, index) in noNodeTreeList"
          v-if="!isRightClickNode"
          class="hover:opacity-90"
          @click="item.cb"
        >
          <div :key="index" class="text-center">
            {{ item.title }}
          </div>
        </ContextMenuItem>
      </ContextMenu>

      <ElDialog
        v-model="visible"
        class="dialog"
        :title="actionTitle[action]"
        destroy-on-close
        width="480px"
        draggable
        @close="handleDialogClose"
      >
        <div v-if="action === 'add'">
          <ElForm
            ref="form"
            :model="ruleForm"
            label-width="auto"
            :rules="rules"
            size="default"
          >
            <ElFormItem label="节点名称" prop="name">
              <ElInput v-model="ruleForm.name" placeholder="请输入新建节点名称" />
            </ElFormItem>
          </ElForm>
        </div>
        <div v-if="action === 'rename'">
          <ElForm
            ref="form"
            :model="ruleForm"
            label-width="auto"
            :rules="rules"
            size="default"
          >
            <ElFormItem label="节点名称" prop="name">
              <ElInput v-model="ruleForm.name" placeholder="请输入新的名称" />
            </ElFormItem>
          </ElForm>
        </div>
        <div v-if="action === 'move'">
          <ElForm
            ref="form"
            :model="ruleForm"
            label-width="auto"
            :rules="rules"
            size="default"
          >
            <ElFormItem label="请选择要移动的位置" prop="name">
              <ElSelect v-model="parentNode" placeholder="">
                <ElOption
                  v-for="item in parentNodes"
                  :key="item.key"
                  :label="item.label"
                  :value="item.label"
                />
              </ElSelect>
            </ElFormItem>
          </ElForm>
        </div>
        <div v-if="action === 'delete'">
          是否删除节点【{{ checkedNode?.label }}】以及它的所有子节点
        </div>
        <template #footer>
          <div class="dialog-footer">
            <ElButton size="default" @click="visible = false">取消</ElButton>
            <ElButton size="default" type="primary" @click="handleConfirm[action]">
              确定
            </ElButton>
          </div>
        </template>
      </ElDialog>
    </ClientOnly>
  </div>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules, valueEquals } from 'element-plus'
import { MoreFilled } from '@element-plus/icons-vue'
import {
  addTemplate,
  editTemplate,
  getTemplateList,
  delTemplate,
  elementsData
} from '~~/lib/auth/services/template'
import type { DragEvents } from 'element-plus/es/components/tree/src/model/useDragNode'
import type { NodeDropType } from 'element-plus/es/components/tree/src/tree.type'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { ElTree } from 'element-plus'
const { activeUser } = useActiveUser()
import { useAppStore } from '~~/lib/core/helpers/pinia'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'
import { useUserStore } from '~/store/user'

const store = useAppStore()
const userStore = useUserStore()
const route = useRoute()
const isCreate = computed(() => store.templateSelect.type !== 'template')
const currentSelectTemplate = computed(() => {
  if (store.templateSelect) {
    return [store.templateSelect.id]
  }
  return []
})

const isRightClickNode = ref(true)
const props = defineProps<{ data: Tree[]; icons: string[] }>()
const emits = defineEmits<{
  (e: 'selectNode', val: any): void
}>()

interface Tree {
  label: string
  children: Tree[]
  id: number
}

type Action = 'add' | 'rename' | 'move' | 'delete'

const treeData = ref<Tree[]>([])
const form = ref<FormInstance>()
const treeRef = ref<InstanceType<typeof ElTree>>()

const actionTitle = {
  add: '新增',
  rename: '重命名',
  move: '移动到',
  delete: '删除'
}

const action = ref<Action>('rename')
const settingShow = ref<boolean>(false)
const visible = ref<boolean>(false)
const optionsComponent = ref({
  iconFontClass: 'iconfont',
  customClass: 'mx-context-menu-opacity',
  zIndex: 13,
  minWidth: 230,
  x: 500,
  y: 200
})

const ruleForm = ref({
  name: ''
})

const parentNode = ref<string>('')

// 树形节点的id
let node_id = 0
// 鼠标右键单击某个树节点时，需要将树节点保存
let checkedNode: any = ref(null)
// 存放所有非叶子节点
const parentNodes = ref<any>([])
// 存放初始化数据
let originData: Tree[] = []

watch(
  () => store.templateSelect,
  (newVal, oldVal) => {
    if (newVal?.id !== oldVal?.id) {
      emit.emit(MessageType.REFRESH_TEMPLATE_TABLE)
    }
  }
)

const handleClick = (node: any) => {
  store.templateSelect = node
  console.log('node :', node)
  //如果 node 的 type 是 template 则赋值 store.templateId
  if (node.type === 'template') {
    store.templateId = node.id
    store.wbsGroup = node.wbsGroup
    store.getWbsById(node.wbsGroup)
  }
  emit.emit('template-change')
}
// 初始化树组件的数据
const initTree = (tree: Tree[]) => {
  const res: Tree[] = []
  if (Array.isArray(tree)) {
    for (const node of tree) {
      ++node_id
      const data = { ...node }
      data.id = node_id
      data.children = initTree(node.children || ([] as Tree[]))
      res.push(data)
    }
  }
  return res
}

emit.on(MessageType.REFRESH_TEMPLATE_TREE, async () => {
  await refreshTree()
})

const checkNewName = (rule: any, value: any, callback: any) => {
  if (value.replace(/\s/g, '').length === 0) {
    callback(new Error('新名称不能为空'))
  } else {
    callback()
  }
}

const rules = reactive<FormRules<typeof ruleForm>>({
  name: [{ validator: checkNewName, trigger: 'blur' }]
})

const handleExtraClick = (scope: any, ev: any) => {
  showContextMenu({
    showMenu: true,
    ev: {
      x: ev.x - 10,
      y: ev.y + 20
    },
    object: scope.data
  })
}

// 显示右键菜单
const showContextMenu = (obj: any) => {
  const { showMenu, ev, object } = obj

  isRightClickNode.value = !!object
  settingShow.value = showMenu
  optionsComponent.value.x = ev.x
  optionsComponent.value.y = ev.y
  checkedNode.value = object
}

const handleDrop = async (
  draggingNode: Node,
  dropNode: Node,
  dropType: NodeDropType,
  ev: DragEvents
) => {
  let pid = '0'
  let ranknum = 0
  const parentNode = findParentNodeById(treeData.value, draggingNode.data.id, 0)
  console.log('parentNode', parentNode)
  if (parentNode === 0) {
    ranknum = processNode(treeData.value, draggingNode.data)
  } else {
    ranknum = processNode(parentNode.children, draggingNode.data)
  }

  switch (dropType) {
    case 'after':
    case 'before':
      pid = String(dropNode.data.pid)
      break
    case 'inner':
      pid = String(dropNode.data.id)
      break
    default:
      break
  }
  await editTemplate({
    id: draggingNode.data.id,
    ranknum,
    pid,
    modifyUser: activeUser.value.name
  })
  await refreshTree()
}

const handleAction = {
  // 添加树节点
  add() {
    action.value = 'add'
    visible.value = true
  },
  addRoot() {
    action.value = 'add'
    isRightClickNode.value = false
    visible.value = true
  },
  //新建模板
  addTemplate() {
    if (isCreate.value) {
      emit.emit(MessageType.SHOW_TEMPLATE_DIALOG_0)
    }
  },
  // 重命名树节点
  rename() {
    action.value = 'rename'
    ruleForm.value.name = checkedNode.value.name
    visible.value = true
  },
  // 移动树节点
  move() {
    action.value = 'move'
    visible.value = true
  },
  // 删除树节点
  delete() {
    action.value = 'delete'
    visible.value = true
  }
}

const handleConfirm = {
  async add() {
    if (isRightClickNode.value) {
      const name = ruleForm.value.name
      const pid = checkedNode.value.id
      const branchId = route.params.modelId
      const streamId = route.params.id
      //ranknum 数值应该为 当前节点 children 最末尾值 +10
      const ranknum =
        checkedNode.value.children.length > 0
          ? checkedNode.value.children[checkedNode.value.children.length - 1].ranknum +
            10
          : 10
      await addTemplate({
        name,
        pid,
        ranknum,
        type: 'folder',
        detail: '',
        modifyUser: activeUser.value.name,
        branchId,
        streamId
      })
    } else {
      const name = ruleForm.value.name
      const branchId = route.params.modelId
      const streamId = route.params.id
      //ranknum 应该为 treeData 最末尾值 +10
      const ranknum =
        treeData.value.length > 0
          ? treeData.value[treeData.value.length - 1].ranknum + 10
          : 10
      await addTemplate({
        name,
        pid: '0',
        type: 'folder',
        detail: '',
        ranknum,
        modifyUser: activeUser.value.name,
        branchId,
        streamId
      })
    }
    await refreshTree()
    ruleForm.value.name = ''
    visible.value = false
  },
  async rename() {
    const name = ruleForm.value.name
    const id = checkedNode.value.id
    await editTemplate({ name, id, modifyUser: activeUser.value.name })
    await refreshTree()
    visible.value = false
  },
  async delete() {
    const ids = getChildrenIds(checkedNode.value)
    for (const id of ids) {
      await delTemplate({ id })
    }
    await refreshTree()
    visible.value = false
  }
}

const handleDialogClose = () => {
  ruleForm.value.name = ''
  parentNode.value = ''
}

const treeList = computed(() => {
  if (checkedNode.value?.pid === '0') {
    return [
      { title: '新增根节点', cb: handleAction.addRoot },
      { title: '新增子节点', cb: handleAction.add },
      { title: '新增模板', cb: handleAction.addTemplate },
      { title: '重命名', cb: handleAction.rename },
      { title: '移动', cb: handleAction.move },
      { title: '删除', cb: handleAction.delete }
    ]
  } else {
    return [
      { title: '新增子节点', cb: handleAction.add },
      { title: '重命名', cb: handleAction.rename },
      { title: '移动', cb: handleAction.move },
      { title: '删除', cb: handleAction.delete }
    ]
  }
})

const noNodeTreeList = [{ title: '新增根节点', cb: handleAction.addRoot }]

const buildTree = (data: any, parentId = '0') => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data
    .filter((item: any) => item.pid === parentId)
    .map((item: any) => ({
      ...item,
      id: item.id,
      label: item.name,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      children: buildTree(data, item.id)
    }))
}
const refreshTree = async () => {
  const res = await getTemplateList({
    branchId: route.params.modelId,
    streamId: route.params.id
  })
  if (res.code === 200) {
    originData = res.data
    const tree = buildTree(res.data)
    sortTreeByRankNum(tree)
    treeData.value = tree
    handleSetTemplateState(originData, tree)
  }
}

const handleSetTemplateState = (originData: any, tree: any) => {
  const {
    templateSelect: { id }
  } = store as any
  store.templateTreeList = originData
  store.templateTree = tree
  if (id) {
    store.templateSelect = originData.find((item: any) => item.id === id) ?? {}
    nextTick(() => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      treeRef.value?.setCurrentKey(id)
    })
  }
}

onMounted(async () => {
  await refreshTree()
})

/*
1. 如果 队列中只有 node 一个元素 输出 10
2. 如果 node 在队列最后一位 输出 node 前一个元素的 ranknum+10
3. 如果 node 在队列中第一位 输出 node 后一个元素的 ranknum-10
4. 这种情况 node 在前后都有元素 输出 前后元素 ranknum 之和除以二
*/
const processNode = (nodeList, node) => {
  const index = nodeList.findIndex((x) => x.id === node.id)
  if (index === -1) {
    return 0
  }
  if (nodeList.length === 1) {
    return 10
  }
  if (index === nodeList.length - 1) {
    return nodeList[index - 1].ranknum + 10
  }
  if (index === 0) {
    return nodeList[index + 1].ranknum - 10
  }
  return (nodeList[index - 1].ranknum + nodeList[index + 1].ranknum) / 2
}

//入参 一个 nodeid  计算 treeData.value中这个 node 自己和所有递归children元素的 id
const getChildrenIds = (node) => {
  const ids = [node.id]
  if (node.children && node.children.length > 0) {
    for (const child of node.children) {
      ids.push(...getChildrenIds(child))
    }
  }
  return ids
}

const findParentNodeById = (tree, childId, parent = null) => {
  for (const node of tree) {
    // 查看当前节点是否有子节点
    if (node.children && node.children.length > 0) {
      // 遍历子节点
      for (const child of node.children) {
        if (child.id === childId) {
          return node // 如果找到目标子节点，返回其父节点
        }
      }
      // 如果当前子节点不是目标，递归调用，在子节点的子树中查找
      const foundParent = findParentNodeById(node.children, childId, node)
      if (foundParent) {
        return foundParent
      }
    }
  }
  return 0
}

function sortTreeByRankNum(tree: any) {
  if (tree.length > 0) {
    tree.sort((a: any, b: any) => parseFloat(a.ranknum) - parseFloat(b.ranknum))
  }
  // 对树的每个节点的 children 进行排序
  tree.forEach((node: any) => {
    if (node.children && node.children.length > 0) {
      // 递归排序子节点
      sortTreeByRankNum(node.children)
    }
  })
}

defineExpose({
  showContextMenu
})
</script>
<style scoped lang="scss">
:deep .el-tree {
  &-node {
    &__content {
      &:hover {
        .extra {
          display: block;
          cursor: pointer;
        }
      }
      .extra {
        position: absolute;
        right: 20px;
        display: none;
      }
    }
  }
}

:deep .el-empty {
  &__image {
    display: flex;
    justify-content: center;
  }
}
</style>
