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
            :before-upload="(file) => beforeUpload('2')"
            :http-request="(file) => handleBomFilesChange(file, '2')"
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
                <span
                  style="display: flex; align-items: center; cursor: pointer"
                  @click="downloadBlobWithUrl(file.url)"
                >
                  <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
                    <use xlink:href="#icon-file-xls"></use>
                  </svg>
                  {{ file.name }}
                </span>
                <ElIcon style="cursor: pointer" @click="deleteBomFile(file.id, '2')">
                  <Delete />
                </ElIcon>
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
            :before-upload="(file) => beforeUpload('3')"
            :http-request="(file) => handleBomFilesChange(file, '3')"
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
                <span
                  @click="downloadBlobWithUrl(file.url)"
                  style="display: flex; align-items: center; cursor: pointer"
                >
                  <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
                    <use xlink:href="#icon-file-xls"></use>
                  </svg>
                  {{ file.name }}
                </span>
                <ElIcon style="cursor: pointer" @click="deleteBomFile(file.id, '3')">
                  <Delete />
                </ElIcon>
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
                <div style="width: 100%; display: flex; justify-content: space-between">
                  <div :class="['text-black']">
                    <svg
                      v-if="
                        scope.data.type === '0' &&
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
                        scope.data.type === '0' &&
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
                        scope.data.type === '0' &&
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
                        scope.data.type === '0' &&
                        scope.node.level >= 2 &&
                        !scope.node.expanded
                      "
                      class="icon inline-block text-base"
                      aria-hidden="true"
                    >
                      <use :xlink:href="icons[3]"></use>
                    </svg>
                    <svg
                      v-if="scope.data.type !== '0'"
                      class="icon inline-block text-base"
                      aria-hidden="true"
                    >
                      <use xlink:href="#icon-document-color-copy"></use>
                    </svg>
                    <span class="pl-1">{{ scope.data.name }}</span>
                  </div>
                  <DataTemplateMixComponentsContextMenu
                    ref="contextMenuRef"
                    trigger="click"
                    :dropdown-items="handleGetDropdownItems(scope.data, scope.node)"
                    @tree-action="handleTemplateAction"
                  >
                    <svg class="icon svg-icon more pr-2 text-2xl" aria-hidden="true">
                      <use xlink:href="#icon-more"></use>
                    </svg>
                  </DataTemplateMixComponentsContextMenu>
                </div>
              </template>
            </ElTree>
          </div>

          <el-dropdown placement="bottom" size="default">
            <el-button
              icon="CirclePlus"
              type="primary"
              size="default"
              style="margin: 16px 0"
              :disabled="folderOptions.length === 0"
            >
              新增模板
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>工程实体分解模板(WBS)</el-dropdown-item>
                <el-dropdown-item
                  @click="openTemplate('2')"
                  :disabled="folderOptions.length === 0"
                >
                  物料清单模板(BOM)
                </el-dropdown-item>
                <el-dropdown-item
                  @click="openTemplate('4')"
                  :disabled="folderOptions.length === 0"
                >
                  自定义模板
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <DataTemplateMixComponentsContextMenu
            ref="contextMenuRef"
            @tree-action="handleTemplateAction"
          />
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
                  <ElIcon @click.stop="deleteTemplatesGroup(item.id)">
                    <Delete />
                  </ElIcon>
                </div>
              </template>
              <ElFormItem label="指定项目" size="default">
                <ElSelect
                  v-model="item.streamIds"
                  size="default"
                  style="width: 400px"
                  multiple
                  @change="addOrUpdateGroup(item)"
                  filterable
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
              <div class="tree-content" @contextmenu="onContextMenu($event, item.id)">
                <ElTree
                  :data="item.templates"
                  default-expand-all
                  node-key="id"
                  highlight-current
                  :expand-on-click-node="false"
                >
                  <template #default="scope">
                    <div
                      style="width: 100%; display: flex; justify-content: space-between"
                    >
                      <div :class="['text-black']">
                        <svg
                          v-if="
                            scope.data.type === '0' &&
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
                            scope.data.type === '0' &&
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
                            scope.data.type === '0' &&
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
                            scope.data.type === '0' &&
                            scope.node.level >= 2 &&
                            !scope.node.expanded
                          "
                          class="icon inline-block text-base"
                          aria-hidden="true"
                        >
                          <use :xlink:href="icons[3]"></use>
                        </svg>
                        <svg
                          v-if="scope.data.type !== '0'"
                          class="icon inline-block text-base"
                          aria-hidden="true"
                        >
                          <use xlink:href="#icon-document-color-copy"></use>
                        </svg>
                        <span class="pl-1">{{ scope.data.name }}</span>
                      </div>

                      <DataTemplateMixComponentsContextMenu
                        ref="contextMenuRef"
                        trigger="click"
                        :dropdown-items="
                          handleGetDropdownItems(scope.data, scope.node, item)
                        "
                        @tree-action="handleTemplateAction"
                      >
                        <svg
                          class="icon svg-icon more pr-2 text-2xl"
                          aria-hidden="true"
                        >
                          <use xlink:href="#icon-more"></use>
                        </svg>
                      </DataTemplateMixComponentsContextMenu>
                    </div>
                  </template>
                </ElTree>
                <el-dropdown placement="bottom" size="default">
                  <el-button
                    icon="CirclePlus"
                    type="primary"
                    size="default"
                    style="margin: 16px 0"
                    :disabled="getFolderOptions(item.templates).length === 0"
                  >
                    新增模板
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item disabled>
                        工程实体分解模板(WBS)
                      </el-dropdown-item>
                      <el-dropdown-item
                        @click="
                          openTemplate('2', getFolderOptions(item.templates), item.id)
                        "
                        :disabled="getFolderOptions(item.templates).length === 0"
                      >
                        物料清单模板(BOM)
                      </el-dropdown-item>
                      <el-dropdown-item
                        @click="
                          openTemplate('4', getFolderOptions(item.templates), item.id)
                        "
                        :disabled="getFolderOptions(item.templates).length === 0"
                      >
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
      {{
        currentNode?.type === '0'
          ? `是否删除节点【${currentNode.name}】及其所有子节点`
          : `是否删除节点【${currentNode.name}】`
      }}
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
    style="width: 800px"
  >
    <div class="new-material-template">
      <!-- <div class="step-box step">
        <ElSteps
          :active="templateStep"
          size="default"
          align-center
          class="page-dialog-template-step"
        >
          <el-step title="模板信息" />
          <el-step title="定义元数据" />
        </ElSteps>
      </div> -->
      <section class="step flex justify-center mb-7">
        <DataTemplateMixComponentsCreateTemplateSteps
          :active="templateStep"
          :stepList="[
            { title: '模板信息', name: 1 },
            { title: '定义元数据', name: 2 }
          ]"
        />
      </section>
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
        <ElFormItem label="模板位置" prop="pid">
          <ElSelect
            v-model="templateForm.pid"
            style="width: 300px"
            placeholder="请选择模板位置"
          >
            <ElOption
              v-for="item in currentFolderOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem
          label="BOM类型"
          prop="type"
          v-if="templateForm.type === '2' || templateForm.type === '3'"
        >
          <ElRadioGroup v-model="templateForm.type">
            <ElRadio
              v-for="item in bomOptions"
              :label="item.value"
              :disabled="item.disabled"
            >
              {{ item.label }}
            </ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="上传模板" prop="fileId" v-if="templateForm.type === '4'">
          <ElUpload
            ref="templateUpload"
            :file-list="customFileList"
            class="upload-demo"
            accept=".xls,.xlsx,"
            :limit="1"
            :http-request="(file) => handleBomFilesChange(file, '4')"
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
        <ElButton size="default" @click="preStep" v-if="templateStep === 2">
          上一步
        </ElButton>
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
import { listToTree } from '~/lib/core/helpers/tree'
import { FetchService } from '~~/lib/server/fetch/service'
import {
  addTemplate,
  getBomUploadedFiles,
  deleteBomFileById,
  getTemplateList,
  getDefultTemplates,
  deleteTemplateById,
  updateTemplateById,
  getAllGroups,
  addTemplateGroup,
  updateTemplateGroup,
  deleteTemplateGroup
} from '../service/template'
import type { BomFile } from '../service/template'
import { useUserStore } from '~~/store/user'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
interface Tab {
  label: string
  value: string
}
type Action = 'add' | 'rename' | 'delete'
type templateType = '0' | '2' | '3' | '4'
interface TemplateNode {
  id?: string
  name: string
  type: templateType
  children?: TemplateNode[]
}

interface AppointTemplate {
  label?: string
  streamIds: Array<string>
  id?: string
  templates: Array<TemplateNode>
}

interface Project {
  label: string
  id: string
}

interface NewMaterialTempltateForm {
  name: string
  pid: string
  type: templateType
  description?: string
  creator: string
  fileId?: string
}

const actionTitle = {
  add: '新增',
  rename: '重命名',
  delete: '删除'
}
const { activeUser } = useActiveUser()
const fetchService = new FetchService()
const activeGroupId = ref('')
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
const contextMenuRef = ref()

const templateRules = reactive<FormRules<NewMaterialTempltateForm>>({
  name: [{ message: '请输入模板名称', trigger: 'blur', required: true }],
  pid: [{ required: true, message: '请选择模板位置', trigger: 'change' }],
  type: [{ required: true, message: '请选择BOM类型', trigger: 'change' }],
  creator: [{ required: true, message: '请输入模板创建人', trigger: 'blur' }],
  fileId: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback, source, options) {
        if (customFileList.value.length === 0) {
          callback(new Error('请上传模板文件'))
        } else {
          callback()
        }
      }
    }
  ]
})
const parentNode = ref<string>('')
const currentNode = ref<TemplateNode>()
const visible = ref<boolean>(false)
const handleDialogClose = async () => {
  if (action.value === 'add') {
    const params = {
      name: ruleForm.value.name,
      pid: '',
      type: '0',
      modifyUser: activeUser.value.name
    }
    const res = await addTemplate(params)
    if (res.code === 200) {
      ruleForm.value.name = ''
      visible.value = false
      getGeneralTemplates()
    }
  }
}
const uploadVisible = ref<boolean>(false)
const activeTab = ref<string>('bom')
const bomFile1List = ref<BomFile[]>([])
const bomFile2List = ref<BomFile[]>([])
const customFileList = ref<BomFile[]>([])
const bomUploadRef1 = ref<UploadInstance>()
const bomUploadRef2 = ref<UploadInstance>()
const generalTemplates = ref<TemplateNode[]>([])
const downloadTemplate = () => {
  downloadBlobWithUrl('/wbe/sp/newTemplate/downloadTemplate.do')
}
const currentFolderOptions = ref<Array<{ label: string; value: string }>>([])
const currentStreamListId = ref<Null | string>(null)
const openTemplate = (
  type: templateType,
  options?: Array<{ label: string; value: string }> = [],
  streamListId?: string
) => {
  resetTemplateDialog()
  templateVisible.value = true
  templateForm.value.type = type
  if (options.length) {
    currentFolderOptions.value = options
  } else {
    currentFolderOptions.value = folderOptions.value
  }
  if (streamListId) {
    currentStreamListId.value = streamListId
  } else {
    currentStreamListId.value = null
  }
}

const handleGetDropdownItems = (data, node, item?: any) => {
  if (data.type !== '0') {
    return [
      { command: 'rename', label: '重命名', node, scopeData: item },
      { command: 'delete', label: '删除', node, scopeData: item }
    ]
  } else {
    return [
      { command: 'bom', label: '添加物料清单模板(BOM)', node, scopeData: item },
      { command: 'custom', label: '添加自定义模板', node, scopeData: item },
      { command: 'rename', label: '重命名', node, scopeData: item },
      { command: 'delete', label: '删除', node, scopeData: item }
    ]
  }
}

const handleTemplateAction = ({ command, node, scopeData = {} }) => {
  if (command === 'bom') {
    openTemplate('2', getFolderOptions(scopeData.templates), scopeData.id)
    currentNode.value = node.data
    templateForm.value.pid = node.data.id
  } else if (command === 'custom') {
    openTemplate('4', getFolderOptions(scopeData.templates), scopeData.id)
    currentNode.value = node.data
    templateForm.value.pid = node.data.id
  } else if (command === 'rename') {
    visible.value = true
    action.value = 'rename'
    currentNode.value = node.data
    ruleForm.value.name = node.data.name
  } else if (command === 'delete') {
    visible.value = true
    action.value = 'delete'
    currentNode.value = node.data
  }
}

const templateVisible = ref<boolean>(false)
const templateForm = ref<NewMaterialTempltateForm>({
  name: '',
  pid: '',
  type: '0',
  description: '',
  creator: '',
  fileId: undefined
})
const templateStep = ref<1 | 2>(1)
const folderOptions = computed(() => {
  return generalTemplates.value.map((node) => {
    return {
      label: node.name,
      value: node.id
    }
  })
})

const getFolderOptions = (item: TemplateNode[] = []) => {
  return item.map((node) => {
    return {
      label: node.name,
      value: node.id
    }
  })
}

const bomOptions = computed(() => {
  const productionId = bomFile1List.value.length ? bomFile1List.value[0].id : ''
  const installationId = bomFile2List.value.length ? bomFile2List.value[0].id : ''
  return [
    {
      label: '生产制造BOM',
      value: '2',
      disabled: !productionId
    },
    {
      label: '现场安装BOM',
      value: '3',
      disabled: !installationId
    }
  ]
})

const folderTree = computed(() => {
  const filterNodes = (nodes: Array<TemplateNode>) => {
    return nodes.filter((node) => {
      if ((node.children || []).length > 0) {
        node.children = filterNodes(node.children || [])
      }
      return node.type === '0'
    })
  }
  return filterNodes(cloneDeep(generalTemplates.value))
})
const appointProjectTemplate = ref<Array<AppointTemplate>>([])
const activeNames = ref([])
const generalTreeRef = ref()
const projects = ref<Array<Project>>([])
const loadProjects = async () => {
  const { code, data } = (await fetchService.get('/bff/psql/ai/projects')) as any
  if (code === 200) {
    projects.value = data?.map((item: any) => {
      return {
        label: item.streamName,
        id: item.streamId
      }
    })
  }
}
// const icons = {
//   folder: '#icon-wenjianjia-moren',
//   node: '#icon-biaoqian101'
// }

const getItemplateLabel = (item: AppointTemplate) => {
  const itemProjects = item.streamIds.map((id) => {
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
const getGeneralTemplates = async () => {
  // const params = {
  //   source: 'back',
  //   streamId: null,
  //   streamListId: null
  // }
  const res = await getDefultTemplates()
  generalTemplates.value = listToTree(res)
}

const getAllGroupTemplates = async () => {
  const res = await getAllGroups()
  appointProjectTemplate.value = res.map((item) => {
    return {
      streamIds: item.streamIds,
      id: item.streamListId,
      templates: listToTree(item.newTemplateList)
    }
  })
}
const action = ref<Action>('rename')
let checkedNode: any = ref(null)

const ruleForm = ref({
  name: ''
})
const addGeneralRootNode = (groupId?: string) => {
  action.value = 'add'
  visible.value = true
  activeGroupId.value = groupId ? groupId : ''
}
const newTemplate = async () => {
  const description = metaInfoRef.value.form
  let templateId
  if (templateForm.value.type === '2') {
    templateId = bomFile1List.value[0].id
  } else if (templateForm.value.type === '3') {
    templateId = bomFile2List.value[0].id
  }
  const params = {
    name: templateForm.value.name,
    pid: templateForm.value.pid,
    type: templateForm.value.type,
    templateId,
    fileId: templateForm.value.fileId,
    description: templateForm.value.description,
    modifyUser: templateForm.value.creator,
    source: 'back',
    detail: JSON.stringify(description),
    streamListId: currentStreamListId.value
  }

  const res = await addTemplate(params)
  if (res.code === 200) {
    templateVisible.value = false
    if (currentStreamListId.value) {
      getAllGroupTemplates()
    } else {
      getGeneralTemplates()
    }
  }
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

watch(
  () => templateVisible.value,
  () => {
    customFileList.value = []
  }
)
const handleConfirm = {
  async add() {
    const params = {
      name: ruleForm.value.name,
      pid: '',
      type: '0',
      modifyUser: activeUser?.value.name
    } as any
    if (activeGroupId.value) {
      params.streamListId = activeGroupId.value
    }

    const res = await addTemplate(params)
    if (res.code === 200) {
      ruleForm.value.name = ''
      visible.value = false
      if (activeGroupId.value) {
        getAllGroupTemplates()
      } else {
        getGeneralTemplates()
      }
    }
    visible.value = false
  },
  async rename() {
    const name = ruleForm.value.name
    const id = currentNode.value.id
    const res = await updateTemplateById({ name, id })
    if (res) {
      visible.value = false
      getGeneralTemplates()
    }
    visible.value = false
  },
  async delete() {
    const id = currentNode.value.id
    const res = await deleteTemplateById(id)
    if (res) {
      visible.value = false
      getGeneralTemplates()
      getAllGroupTemplates()
    }
  }
}

const onContextMenu = (e: MouseEvent, groupId?: string) => {
  e.preventDefault()
  e.stopPropagation()
  ContextMenu.showContextMenu({
    items: [
      {
        label: '添加根节点',
        onClick: () => {
          addGeneralRootNode(groupId)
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

const beforeUpload = (type) => {
  if (
    (type === '2' && bomFile1List.value.length > 0) ||
    (type === '3' && bomFile2List.value.length > 0)
  ) {
    ElMessage.warning('请先删除已上传的文件')
    return false
  }
  return true
}
const handleBomFilesChange = async (file: any, type) => {
  const userStore = useUserStore()
  const Authorization = `${userStore.token}`
  const formData = new FormData()
  formData.append('file', file.file)
  formData.append('type', type)
  const res = (await fetchService.upload(
    '/sp/newTemplate/uploadTemplateFile.do',
    formData
  )) as any

  if (res.success) {
    ElMessage({
      type: 'success',
      message: '文件上传成功'
    })
    if (type === '2') {
      bomFile1List.value = [res.data]
    } else if (type === '3') {
      bomFile2List.value = [res.data]
    } else if (type === '4') {
      customFileList.value = [res.data]
      templateForm.value.fileId = res.data.id
    }
  }
}

const getBomFiles = async () => {
  const res = await getBomUploadedFiles()
  const files = res
  const file1 = files.filter((file) => file.type === '2')
  const file2 = files.filter((file) => file.type === '3')
  bomFile1List.value = file1
  bomFile2List.value = file2
}

const downloadBlobWithUrl = (url: string) => {
  const link = document.createElement('a')
  link.href = url
  link.download = ''
  link.click()
  URL.revokeObjectURL(url)
}

const deleteBomFile = async (id: string, type) => {
  ElMessageBox.confirm('确定要删除该模板吗?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default',
    customClass: 'message-box'
  }).then(async () => {
    const res = await deleteBomFileById(id)
    if (res) {
      if (type === '2') {
        bomFile1List.value = []
      } else if (type === '3') {
        bomFile2List.value = []
      }
    }
  })
}

const createAppointTemplate = () => {
  appointProjectTemplate.value.push({
    label: '',
    id: '',
    streamIds: [],
    templates: []
  })
}

const deleteTemplatesGroup = async (item: string) => {
  ElMessageBox.confirm('确认删除该分组及所属模板吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async ({ value }) => {
      const res = await deleteTemplateGroup(item)
      if (res) {
        appointProjectTemplate.value = appointProjectTemplate.value.filter(
          (p) => p.id !== item
        )
      }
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
  metaInfoRef.value?.handleSetMetaForm()
  templateStep.value = 1
  templateForm.value = {
    name: '',
    pid: '',
    type: '0',
    description: '',
    creator: '',
    fileId: ''
  }
}

const addOrUpdateGroup = async (item: AppointTemplate) => {
  if (!item.id) {
    const res = await addTemplateGroup(item.streamIds)
    if (res) {
      item.id = res
    }
  } else {
    const params = {
      id: item.id,
      streamIds: item.streamIds
    }
    const res = await updateTemplateGroup(params)
  }
}

onMounted(() => {
  loadProjects()
  getBomFiles()
  getGeneralTemplates()
  getAllGroupTemplates()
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
    overflow-y: auto;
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
