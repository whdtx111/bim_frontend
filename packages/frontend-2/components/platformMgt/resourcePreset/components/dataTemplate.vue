<template>
  <div class="data-mgt">
    <el-tabs
      tab-position="left"
      style="width: 100%"
      class="demo-tabs"
      v-model="activeTab"
    >
      <el-tab-pane label="BOM基础模板" name="bom">
        <div class="bom-content content">
          <el-alert
            title="为数据模板下此类型表单预置模板"
            type="primary"
            style="width: 100%"
            :closable="false"
            show-icon
          />
          <div class="order-title">
            <div class="order">1</div>
            <div class="title">生产制造BOM模板</div>
          </div>
          <el-upload
            v-model:file-list="bomFile1List"
            class="upload-demo"
            accept=".xls, .xlsx,"
            :limit="1"
            action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
          >
            <el-button size="default">
              <el-icon class="el-icon--right"><Upload /></el-icon>
              上传Excel数据模板
            </el-button>
            <template #tip>
              <div class="el-upload__tip text-red">支持XLS、XLSX格式，仅可上传</div>
            </template>
            <template #file="{ file, index }">
              <div
                class="flex"
                style="
                  align-items: center;
                  justify-content: space-between;
                  width: 440px;
                "
              >
                <span style="display: flex; align-items: center">
                  <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
                    <use xlink:href="#icon-file-xls"></use>
                  </svg>
                  {{ file.name }}
                </span>
                <ElIcon><Delete /></ElIcon>
              </div>
            </template>
          </el-upload>
          <div class="order-title" style="margin-top: 65px">
            <div class="order">2</div>
            <div class="title">现场安装BOM模板</div>
          </div>
          <el-upload
            v-model:file-list="bomFile2List"
            class="upload-demo"
            accept=".xls, .xlsx,"
            :limit="1"
            action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
          >
            <el-button size="default">
              <el-icon class="el-icon--right"><Upload /></el-icon>
              上传Excel数据模板
            </el-button>
            <template #tip>
              <div class="el-upload__tip text-red">支持XLS、XLSX格式，仅可上传</div>
            </template>
            <template #file="{ file, index }">
              <div
                class="flex"
                style="
                  align-items: center;
                  justify-content: space-between;
                  width: 440px;
                "
              >
                <span style="display: flex; align-items: center">
                  <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
                    <use xlink:href="#icon-file-xls"></use>
                  </svg>
                  {{ file.name }}
                </span>
                <ElIcon><Delete /></ElIcon>
              </div>
            </template>
          </el-upload>
        </div>
      </el-tab-pane>
      <el-tab-pane label="通用项目模板" name="general">
        <div class="content">
          <el-alert
            title="【通用项目模板】为数据模板下所有用户可以看到和使用的预置模板"
            type="primary"
            style="width: 100%"
            :closable="false"
            show-icon
          />
          <div class="tree-content" @contextmenu="onContextMenu($event)">
            <ElTree
              :ref="generalTreeRef"
              :data="generalTemplates"
              default-expand-all
              node-key="id"
              highlight-current
              draggable
              :expand-on-click-node="false"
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
                <el-dropdown size="default">
                  <div class="extra">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </div>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>重命名</el-dropdown-item>
                      <el-dropdown-item>删除</el-dropdown-item>
                      <el-dropdown-item v-if="scope.data.type === 'folder'">
                        添加子节点
                      </el-dropdown-item>
                      <el-dropdown-item v-if="scope.data.type === 'folder'">
                        添加BOM模板
                      </el-dropdown-item>
                      <el-dropdown-item v-if="scope.data.type === 'folder'">
                        添加自定义模板
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
                <!-- <div class="extra">
                  <el-icon @click.stop="(e) => handleExtraClick(scope, e)">
                    <MoreFilled />
                  </el-icon>
                </div> -->
              </template>
            </ElTree>
          </div>

          <el-dropdown placement="bottom" size="default">
            <el-button
              icon="CirclePlus"
              type="primary"
              size="default"
              style="margin: 16px 0"
            >
              新增模板
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>工程实体分解模板(WBS)</el-dropdown-item>
                <el-dropdown-item @click="openTemplate('BOM')">
                  物料清单模板(BOM)
                </el-dropdown-item>
                <el-dropdown-item @click="openTemplate('Custom')">
                  自定义模板
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-tab-pane>
      <el-tab-pane label="指定项目模板" name="appoint">
        <div class="project-content">
          <el-alert
            title="【指定项目模板】为数据模板下指定项目用户可以使用的模板"
            type="primary"
            style="width: 100%"
            :closable="false"
            show-icon
          />
          <el-button
            icon="CirclePlus"
            size="default"
            style="margin: 12px 0"
            @click="createAppointTemplate"
          >
            创建分组
          </el-button>
          <el-collapse v-model="activeNames" expand-icon-position="left">
            <el-collapse-item
              v-for="item in appointProjectTemplate"
              :key="item.id"
              :name="item.id"
            >
              <template #title>
                <div class="title-content flex justify-between">
                  <div class="title">{{ getItemplateLabel(item) }}</div>
                  <ElIcon @click.stop="deleteTemplate(item)"><Delete /></ElIcon>
                </div>
              </template>
              <ElFormItem label="指定项目" size="default">
                <ElSelect
                  v-model="item.projects"
                  size="default"
                  style="width: 400px"
                  multiple
                >
                  <ElOption
                    v-for="item in projects"
                    :key="item.id"
                    :label="item.label"
                    :value="item.id"
                  />
                </ElSelect>
              </ElFormItem>
              <ElDivider style="margin: 16px 0" />
              <div class="tree-content">
                <ElTree
                  :data="item.templates"
                  default-expand-all
                  node-key="id"
                  highlight-current
                  :expand-on-click-node="false"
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
                    <div class="extra">
                      <el-icon @click.stop="(e) => handleExtraClick(scope, e)">
                        <MoreFilled />
                      </el-icon>
                    </div>
                  </template>
                </ElTree>
                <el-dropdown placement="bottom" size="default">
                  <el-button
                    icon="CirclePlus"
                    type="primary"
                    size="default"
                    style="margin: 16px 0"
                  >
                    新增模板
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item disabled>
                        工程实体分解模板(WBS)
                      </el-dropdown-item>
                      <el-dropdown-item @click="openTemplate('BOM')">
                        物料清单模板(BOM)
                      </el-dropdown-item>
                      <el-dropdown-item @click="openTemplate('Custom')">
                        自定义模板
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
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
  <ElDialog
    v-model="templateVisible"
    title="新增模板"
    class="data-template-dialog-content"
    style="width: 1000px"
  >
    <div class="new-material-template">
      <div class="step-box">
        <ElSteps :active="templateStep" size="default" align-center>
          <el-step title="模板信息" />
          <el-step title="定义元数据" />
        </ElSteps>
      </div>
      <ElForm
        :model="templateForm"
        size="default"
        :rules="templateRules"
        label-width="auto"
        ref="templateFormRef"
        v-if="templateStep === 1"
      >
        <ElFormItem label="模板名称" prop="name">
          <ElInput
            style="width: 300px"
            v-model="templateForm.name"
            placeholder="请输入模板名称"
          />
        </ElFormItem>
        <ElFormItem label="模板位置" prop="location">
          <ElCascader
            v-model="templateForm.location"
            :options="folderTree"
            style="width: 300px"
            placeholder="请选择模板位置"
            :props="{ value: 'id' }"
          />
        </ElFormItem>
        <ElFormItem label="BOM类型" prop="BOMType" v-if="templateForm.type === 'BOM'">
          <ElRadioGroup v-model="templateForm.BOMType">
            <ElRadio label="Production">生产制造BOM</ElRadio>
            <ElRadio label="Installation">现场安装BOM</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem
          label="上传模板"
          prop="template"
          v-if="templateForm.type === 'Custom'"
        >
          <ElUpload
            ref="templateUpload"
            :file-list="templateForm.template"
            class="upload-demo"
            accept=".xls,.xlsx,"
            :limit="1"
          >
            <el-button size="default">
              <el-icon class="el-icon--right"><Upload /></el-icon>
              上传Excel数据模板
            </el-button>
            <template #tip>
              <div class="el-upload__tip text-red">
                点击
                <a @click="downloadTemplate" style="color: #0069c2; cursor: pointer">
                  下载示例模板
                </a>
                ，根据示例模板规范数据格式
              </div>
            </template>
          </ElUpload>
        </ElFormItem>
        <ElFormItem label="模板描述" prop="description">
          <ElInput
            style="width: 300px"
            v-model="templateForm.description"
            placeholder="请输入模板描述"
            type="textarea"
            :rows="3"
          />
        </ElFormItem>
        <ElFormItem label="模板创建人" prop="creator">
          <ElInput
            style="width: 300px"
            v-model="templateForm.creator"
            placeholder="请输入模板创建人"
          />
        </ElFormItem>
      </ElForm>
      <DataTemplateMixComponentsCreateTemplateMetaInfo
        v-if="templateStep === 2"
        ref="metaInfoRef"
      ></DataTemplateMixComponentsCreateTemplateMetaInfo>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <ElButton size="default" @click="templateVisible = false">取消</ElButton>
        <ElButton
          size="default"
          type="primary"
          @click="newTemplate"
          v-if="templateStep === 2"
        >
          确定
        </ElButton>
        <ElButton
          size="default"
          type="primary"
          @click="preStep"
          v-if="templateStep === 2"
        >
          上一步
        </ElButton>
        <ElButton
          size="default"
          type="primary"
          @click="nextStep"
          v-if="templateStep === 1"
        >
          下一步
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { FormRules, UploadInstance, UploadUserFile } from 'element-plus'
import ContextMenu from '@imengyu/vue3-context-menu'
import { cloneDeep } from 'lodash-es'
interface Tab {
  label: string
  value: string
}
type Action = 'add' | 'rename' | 'delete'

interface TemplateNode {
  id?: string
  label: string
  type: 'template' | 'folder'
  children?: TemplateNode[]
}

interface AppointTemplate {
  label: string
  projects: Array<string>
  id?: string
  templates: Array<TemplateNode>
}

interface Project {
  label: string
  id: string
}

interface NewMaterialTempltateForm {
  name: string
  location: string
  type: 'BOM' | 'Custom'
  BOMType?: 'Production' | 'Installation'
  description?: string
  creator: string
  template?: Array<File>
}

const actionTitle = {
  add: '新增',
  rename: '重命名',
  delete: '删除'
}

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
const templateFormRef = ref()
const metaInfoRef = ref()
const templateRules = reactive<FormRules<NewMaterialTempltateForm>>({
  name: [{ message: '请输入模板名称', trigger: 'blur', required: true }],
  location: [{ required: true, message: '请选择模板位置', trigger: 'change' }],
  BOMType: [{ required: true, message: '请选择BOM类型', trigger: 'change' }],
  creator: [{ required: true, message: '请输入模板创建人', trigger: 'blur' }],
  template: [{ required: true, message: '请上传模板文件', trigger: 'change' }]
})
const parentNode = ref<string>('')
const currentNode = ref<TemplateNode>()
const visible = ref<boolean>(false)
const handleDialogClose = () => {}
const uploadVisible = ref<boolean>(false)
const activeTab = ref<string>('bom')
const bomFile1List = ref<UploadUserFile[]>([])
const bomFile2List = ref<UploadUserFile[]>([])
const bomUploadRef1 = ref<UploadInstance>()
const bomUploadRef2 = ref<UploadInstance>()
const generalTemplates = ref<TemplateNode[]>([
  {
    id: '1',
    label: '一级节点',
    type: 'folder',
    children: [
      {
        id: '1-1',
        label: '二级节点',
        type: 'folder',
        children: [{ id: '1-1-1', label: '三级节点', type: 'template' }]
      }
    ]
  },
  {
    id: '2',
    label: '一级节点',
    type: 'folder',
    children: [
      {
        id: '2-1',
        label: '二级节点',
        type: 'folder',
        children: [{ id: '2-1-1', label: '三级节点', type: 'template' }]
      }
    ]
  },
  {
    id: '3',
    label: '一级节点',
    type: 'folder',
    children: [
      {
        id: '3-1',
        label: '二级节点',
        type: 'folder',
        children: [{ id: '3-1-1', label: '三级节点', type: 'template' }]
      }
    ]
  }
])
const downloadTemplate = () => {}
const openTemplate = (type: 'BOM' | 'Custom') => {
  templateVisible.value = true
  templateForm.type = type
}
const templateVisible = ref<boolean>(false)
const templateForm = ref<NewMaterialTempltateForm>({
  name: '',
  location: '',
  type: 'BOM',
  BOMType: 'Production',
  description: '',
  creator: '',
  template: undefined
})
const templateStep = ref<1 | 2>(1)
const folderTree = computed(() => {
  const filterNodes = (nodes: Array<TemplateNode>) => {
    return nodes.filter((node) => {
      if ((node.children || []).length > 0) {
        node.children = filterNodes(node.children || [])
      }
      return node.type === 'folder'
    })
  }
  return filterNodes(cloneDeep(generalTemplates.value))
})
const appointProjectTemplate = ref<Array<AppointTemplate>>([
  {
    label: '沙特雅德利VL1',
    id: '1',
    projects: ['1'],
    templates: [
      {
        id: '1',
        label: 'MES系统对接数据表',
        type: 'folder',
        children: [
          {
            id: '1-1',
            label: 'P01_项目需求设计信息',
            type: 'template'
          },
          {
            id: '1-2',
            label: 'P02_项目生产设计信息',
            type: 'template'
          }
        ]
      },
      {
        id: '2',
        label: '工程BOM清单',
        type: 'folder'
      }
    ]
  }
])
const activeNames = ref([])
const generalTreeRef = ref()
const projects = ref<Array<Project>>([
  {
    label: '沙特利雅得VL1',
    id: '1'
  },
  {
    label: '沙特利雅得总体项目',
    id: '2'
  }
])
const loadProjects = () => {}
// const icons = {
//   folder: '#icon-wenjianjia-moren',
//   node: '#icon-biaoqian101'
// }

const getItemplateLabel = (item: AppointTemplate) => {
  const itemProjects = item.projects.map((id) => {
    return projects.value.find((project) => project.id === id)
  })
  return itemProjects.length
    ? `指定项目：${itemProjects
        .map((project) => {
          return `【${project?.label}】`
        })
        .join(' ')}`
    : item.label
}
const icons = [
  '#icon-wenjianjia-moren',
  '#icon-wenjianjia-moren',
  '#icon-biaoqian101',
  '#icon-biaoqian101'
]
const getGeneralTemplates = () => {}
const action = ref<Action>('rename')
let checkedNode: any = ref(null)

const ruleForm = ref({
  name: ''
})
const addGeneralRootNode = () => {
  action.value = 'add'
  visible.value = true
}
const newTemplate = () => {
  const description = metaInfoRef.value.form
  console.log(JSON.stringify(description))
}
const nextStep = () => {
  templateFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      templateStep.value = 2
    }
  })
}
const preStep = () => {
  templateStep.value = 1
}
const handleConfirm = {
  async add() {
    // await refreshTree()
    ruleForm.value.name = ''
    visible.value = false
  },
  async rename() {
    const name = ruleForm.value.name
    const id = checkedNode.value.id
    // await editTemplate({ name, id, modifyUser: activeUser.value.name })
    // await refreshTree()
    visible.value = false
  },
  async delete() {
    // const ids = getChildrenIds(checkedNode.value)
    // for (const id of ids) {
    //   await delTemplate({ id })
    // }
    // await refreshTree()
    // visible.value = false
  }
}

const onContextMenu = (e: MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()
  ContextMenu.showContextMenu({
    items: [
      {
        label: '添加根节点',
        onClick: () => {
          addGeneralRootNode()
        }
      }
    ],
    direction: 'r',
    zIndex: 3,
    minWidth: 230,
    x: e.x,
    y: e.y
  })
}

const handleExtraClick = (scope: any, ev: MouseEvent) => {
  ev.preventDefault()
  ev.stopPropagation()
  const menus =
    scope.data.type === 'template'
      ? [
          {
            label: '重命名',
            onClick: () => {
              action.value = 'rename'
              ruleForm.value.name = scope.node.label
              visible.value = true
            }
          },
          {
            label: '删除',
            onClick: () => {
              action.value = 'delete'
              visible.value = true
            }
          }
        ]
      : [
          {
            label: '添加子节点',
            onClick: () => {
              action.value = 'add'
              visible.value = true
            }
          },
          {
            label: '添加模板',
            children: [
              {
                label: 'BOM模板',
                onClick: () => {
                  openTemplate('BOM')
                }
              },
              {
                label: '自定义模板',
                onClick: () => {
                  openTemplate('Custom')
                }
              }
            ]
          },
          {
            label: '重命名',
            onClick: () => {
              action.value = 'rename'
              ruleForm.value.name = scope.node.label
              visible.value = true
            }
          },
          {
            label: '删除',
            onClick: () => {
              action.value = 'delete'
              visible.value = true
            }
          },
          {
            label: '添加模板',
            onClick: () => {
              action.value = 'add'
              visible.value = true
            }
          }
        ]
  ContextMenu.showContextMenu({
    x: ev.x - 10,
    y: ev.y + 20,
    items: menus
  })
}

const handleBom1FilesChange = async (file: any) => {
  const formData = new FormData()
  formData.append('file', file.file)
  fetch('/wbe/sp/backend/uploadWbs.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
    }
  })
}

const createAppointTemplate = () => {
  appointProjectTemplate.value.push({
    label: '',
    id: '',
    projects: [],
    templates: []
  })
}

const deleteTemplate = (item: AppointTemplate) => {
  ElMessageBox.confirm('确认删除该模板吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(({ value }) => {
      ElMessage({
        type: 'success',
        message: `已删除`
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消删除'
      })
    })
}

const resetTemplateDialog = () => {
  metaInfoRef.value.handleSetMetaForm()
  templateStep.value = 1
  templateForm.value = {
    name: '',
    location: '',
    type: 'BOM',
    BOMType: 'Production',
    description: '',
    creator: '',
    template: undefined
  }
}

watch(
  () => templateVisible.value,
  () => {
    resetTemplateDialog()
  }
)

onMounted(() => {
  loadProjects()
  getGeneralTemplates()
})
</script>

<style lang="scss">
.data-mgt {
  height: 100%;
  display: flex;

  .demo-tabs {
    .el-tabs__content {
      padding: 32px;
      color: #6b778c;
      font-size: 32px;
      font-weight: 600;
      flex: 1;
    }

    .is-left {
      white-space: nowrap;
    }

    .content {
      height: 100%;
      width: 100%;
      padding: 20px;
    }

    .bom-content {
      height: 100%;
      width: 100%;
      padding: 20px;

      .order-title {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        margin: 25px 0;

        .order {
          display: flex;
          width: 32px;
          height: 32px;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 10px;
          border: 2px solid var(---gray-4, #d0d5dd);
          background: var(---gray-2, #f2f4f7);
          font-size: 14px;
          font-weight: 700;
        }

        .title {
          margin-left: 8px;
          color: var(---gray-10, #0c111d);
          font-family: 'Source Han Sans CN';
          font-size: 14px;
          font-style: normal;
          font-weight: 500;
          line-height: 22px; /* 157.143% */
        }
      }
    }
  }

  .el-tabs--right .el-tabs__content,
  .el-tabs--left .el-tabs__content {
    height: 100%;
  }

  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;

    .operation-area {
      display: flex;
      justify-content: flex-start;
      margin-bottom: 10px;
      padding-top: 12px;
    }

    .table {
      height: calc(100% - 48px);
    }
  }

  .tree-content {
    .el-tree {
      &-node {
        &__content {
          &:hover {
            .extra {
              display: block;
              cursor: pointer;
            }
          }

          .extra {
            display: none;
            left: 20px;
            position: relative;
          }
        }
      }
    }
  }
}

.data-template-dialog-content {
  .el-dialog__body {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .new-material-template {
    display: flex;
    flex-direction: column;
    width: 640px;
    align-items: center;

    .step-box {
      width: 100%;
      margin-bottom: 40px;
    }
  }
}

.title-content {
  align-items: center;
}
</style>
