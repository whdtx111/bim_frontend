<template>
  <div class="ebs-content">
    <div class="header">
      <div class="back">
        <ElIcon style="font-size: 28px" @click="goBack"><Back /></ElIcon>
        <label class="label">{{ codeDetail.name }}</label>
      </div>
      <div class="ebs-detail">
        <div class="detail">
          <span v-for="item in detailKeys" style="margin-right: 24px">
            {{ `${item.label}：${codeDetail[item.key as keyof ClassifyCode] || '/'}` }}
          </span>
        </div>
        <div class="operation">
          <ElButton size="default" @click="stepConfigVisible = true">
            <template #default>
              <span class="icon iconfont icon-shezhi"></span>
              <span style="margin-left: 6px">配置</span>
            </template>
          </ElButton>
          <ElButton size="default" @click="uploadVisible = true">
            <template #default>
              <span class="icon iconfont icon-wenjian-daoru"></span>
              <span style="margin-left: 6px">上传</span>
            </template>
          </ElButton>
          <ElButton @click="downLoad" size="default">
            <template #default>
              <span class="icon iconfont icon-daoru"></span>
              <span style="margin-left: 6px">导出</span>
            </template>
          </ElButton>
          <ElButton icon="Position" @click="publishAll" type="primary" size="default">
            发布
          </ElButton>
          <ElButton @click="openMapping" size="default">
            <template #default>
              <span class="icon iconfont icon-dataflow-03"></span>
              <span style="margin-left: 6px">字段关系映射</span>
            </template>
          </ElButton>
        </div>
      </div>
      <ElAlert
        type="warning"
        v-if="codeStepConfigAlertVisible"
        style="width: 40%; margin-bottom: 12px"
      >
        <a @click="stepConfigVisible = true" style="cursor: pointer">
          请检查通用规则配置
        </a>
      </ElAlert>
    </div>
    <div class="body">
      <ElTabs
        v-model="activeTab"
        type="card"
        class="demo-tabs"
        v-if="(tabList || []).length > 0"
        addable
      >
        <template #add-icon>
          <ElIcon @click="openFormPage"><Plus /></ElIcon>
        </template>
        <template #default>
          <el-tab-pane
            v-for="item in tabList"
            :key="item.id"
            :label="item.name"
            :name="item.id"
            :closable="false"
          >
            <template #label>
              <div class="tab-pane-title">
                <span>{{ item.name }}</span>
                <ElIcon class="icon" @click.stop="updateTabInfo(item)"><Edit /></ElIcon>
              </div>
            </template>
            <template #default>
              <div class="tab-pane-body">
                <ElAutoResizer>
                  <template #default="{ height, width }">
                    <ClientOnly>
                      <ElTable
                        :data="tableData"
                        :width="width"
                        highlight-current-row
                        ref="tableRef"
                        size="default"
                        row-key="id"
                        :max-height="height"
                        default-expand-all
                        class="table-shadow"
                      >
                        <ElTableColumn label="编码" width="320">
                          <template #default="scope">
                            <ElInput
                              v-model="scope.row.code"
                              v-if="scope.row.editMode"
                              size="default"
                              style="width: 180px"
                              maxlength="30"
                            ></ElInput>
                            <span v-else>{{ scope.row.code }}</span>
                          </template>
                        </ElTableColumn>
                        <ElTableColumn label="名称" width="400">
                          <template #default="scope">
                            <ElInput
                              size="default"
                              v-if="scope.row.editMode"
                              v-model="scope.row.name"
                            ></ElInput>
                            <span v-else>{{ scope.row.name }}</span>
                          </template>
                        </ElTableColumn>
                        <ElTableColumn label="操作" width="200">
                          <template #default="scope">
                            <ElPopconfirm
                              width="220"
                              confirm-button-text="确认"
                              v-if="scope.row.editMode"
                              cancel-button-text="取消"
                              icon="InfoFilled"
                              icon-color="#626AEF"
                              title="是否确认删除？"
                              @confirm="deleteRule(scope.row)"
                            >
                              >
                              <template #reference>
                                <ElButton primary type="danger" icon="delete">
                                  删除
                                </ElButton>
                              </template>
                            </ElPopconfirm>
                            <ElButton
                              type="primary"
                              icon="check"
                              v-if="scope.row.editMode"
                              @click="updateOrCreateRow(scope.row)"
                            >
                              保存
                            </ElButton>
                            <ElPopover
                              placement="top"
                              trigger="hover"
                              effect="dark"
                              content="添加子项"
                              :width="100"
                              v-if="!scope.row.editMode"
                            >
                              <template #reference>
                                <span
                                  class="icon iconfont icon-plus-circle"
                                  @click="addChildrenItem(scope.row)"
                                ></span>
                              </template>
                            </ElPopover>
                            <ElPopover
                              placement="top"
                              trigger="hover"
                              effect="dark"
                              :width="80"
                              content="编辑"
                              v-if="!scope.row.editMode"
                            >
                              <template #reference="">
                                <span
                                  class="icon iconfont icon-bianji1"
                                  @click="editRule(scope.row)"
                                ></span>
                              </template>
                            </ElPopover>
                          </template>
                        </ElTableColumn>
                      </ElTable>
                      <div style="margin-top: 20px">
                        <ElButton
                          icon="CirclePlus"
                          size="default"
                          @click="newRow"
                          primary
                          style="margin-left: 12px"
                          v-if="(tableData || []).length === 0"
                        >
                          添加类
                        </ElButton>
                      </div>
                    </ClientOnly>
                  </template>
                </ElAutoResizer>
              </div>
            </template>
          </el-tab-pane>
        </template>
      </ElTabs>
      <template v-if="(tabList || []).length === 0">
        <ElEmpty detail="还没有分类子表单">
          <ElButton icon="CirclePlus" size="default" @click="openFormPage">
            手动创建
          </ElButton>
          <ElButton icon="Document" size="default" type="primary" @click="openUpload">
            导入Excel文件
          </ElButton>
        </ElEmpty>
      </template>
    </div>
    <ClientOnly>
      <ElDialog
        v-model="tabFormVisible"
        :title="targetTabDetail.id ? '编辑表单' : '创建新表单'"
        width="400"
      >
        <ElForm :model="targetTabDetail" size="default">
          <ElFormItem label="标题" prop="name">
            <ElInput v-model="targetTabDetail.name" />
          </ElFormItem>
          <ElFormItem label="版本" prop="version">
            <ElInput v-model="targetTabDetail.version" />
          </ElFormItem>
          <ElFormItem label="详情" prop="detail">
            <ElInput v-model="targetTabDetail.detail" type="textarea" />
          </ElFormItem>
        </ElForm>
        <template #footer>
          <ElButton type="primary" @click="submitTabDetail" size="default">
            提交
          </ElButton>
        </template>
      </ElDialog>
    </ClientOnly>
    <ClientOnly>
      <ElDialog
        v-model="uploadVisible"
        title="导入Excel文件"
        width="800"
        class="dialog"
      >
        <div class="upload-content">
          <label class="title">1.下载模板</label>
          <label class="tips">在本地文件中，按照模板提示完善模版数据信息</label>
          <br />
          <ElButton icon="Download" size="default">下载模板</ElButton>
          <br />
          <br />
          <label class="title">2.上传填写完的Excel模版</label>
          <br />
          <ElUpload
            class="upload-demo"
            ref="uploadRef"
            :auto-upload="false"
            drag
            :limit="1"
            accept=".xls, .xlsx,"
            :http-request="handleFilesChange"
          >
            <ElIcon class="el-icon--upload" size="64">
              <UploadFilled style="font-size: 64px; color: #499df2" />
            </ElIcon>
            <div class="el-upload__text title">
              点击
              <em style="font-size: 16px">上传</em>
              或拖拽文件到此区域上传
            </div>
            <span class="tips">支持XLS、XLSX格式，仅可上传 1 个文件</span>
          </ElUpload>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <ElButton @click="uploadVisible = false" size="default">取消</ElButton>
            <ElButton type="primary" @click="uploadExcel" size="default">导入</ElButton>
          </div>
        </template>
      </ElDialog>
    </ClientOnly>
    <ClientOnly>
      <ElDialog v-model="simanticVisible" title="补充语义字典" width="800">
        <ElAlert
          title="检测到部分编码不存在字典中，请补充语义字典说明，将存入语义字典"
          type="warning"
          show-icon
        />
        <ElTable :data="simanticConfig">
          <ElTableColumn label="编码" prop="code">
            <template #default="scope">
              <ElInput v-model="scope.row.code" />
            </template>
          </ElTableColumn>
          <ElTableColumn label="说明" prop="detail">
            <template #default="scope">
              <ElInput v-model="scope.row.detail" />
            </template>
          </ElTableColumn>
          <ElTableColumn label="所属项目" prop="projectId">
            <template #default="scope">
              <ElSelect v-model="scope.row.projectId" placeholder="请选择" clearable>
                <ElOption
                  v-for="project in projects"
                  :label="project.name"
                  :value="project.id"
                  :index="project.id"
                />
              </ElSelect>
            </template>
          </ElTableColumn>
        </ElTable>
        <template #footer>
          <ElButton type="primary" @click="submitSimatincConfig" size="default">
            创建
          </ElButton>
        </template>
      </ElDialog>
    </ClientOnly>
    <CodeMappingCatorogey :codeId="codeId" ref="mapping" />
    <ElDrawer
      v-model="stepConfigVisible"
      direction="rtl"
      title="分类编码配置"
      :modal="false"
    >
      <ElForm
        :model="codeStepConfig"
        label-width="auto"
        size="default"
        :rules="rules"
        ref="configForm"
      >
        <ElFormItem label="表单选择">
          <ElSelect v-model="currentTab" placeholder="请选择" clearable>
            <ElOption
              v-for="tab in tabList"
              :label="tab.name"
              :value="tab.id"
              :index="tab.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="总层级" prop="lv">
          <ElSelect v-model="codeStepConfig.lv" @change="levelChange">
            <ElOption v-for="num in levelArr" :value="num" :label="num"></ElOption>
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="层级字符" prop="lvCode">
          <ElSelect v-model="codeStepConfig.lvCode">
            <ElOption v-for="num in levelArr" :value="num" :label="num"></ElOption>
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="配置" prop="config">
          <ElTable :data="codeStepConfig.config">
            <ElTableColumn label="层级">
              <template #default="scope">{{ scope.$index + 1 }}</template>
            </ElTableColumn>
            <ElTableColumn label="起始字符">
              <template #default="scope">
                <ElInput
                  :maxLength="codeStepConfig.lvCode"
                  v-model="scope.row.headCharacter"
                />
              </template>
            </ElTableColumn>
            <ElTableColumn label="步进数字">
              <template #default="scope">
                <ElInput v-model="scope.row.stepCount" :disabled="scope.$index === 0" />
              </template>
            </ElTableColumn>
            <ElTableColumn label="连接符">
              <template #default="scope">
                <ElSelect v-model="scope.row.symbol">
                  <ElOption
                    v-for="s in symbolArr"
                    :value="s"
                    :label="s"
                    :key="s"
                  ></ElOption>
                </ElSelect>
              </template>
            </ElTableColumn>
          </ElTable>
        </ElFormItem>
      </ElForm>
      <label>{{ exampleCode }}</label>
      <template #footer>
        <div style="flex: auto">
          <el-button type="primary" @click="configSubmit" size="default">
            保存配置
          </el-button>
        </div>
      </template>
    </ElDrawer>
    <ElDialog
      v-model="targetFormVisible"
      width="400"
      :title="targetForm.id ? '编辑编码' : '新建编码'"
    >
      <ElForm :model="targetForm" :rules="targetFormRules" size="default">
        <ElFormItem label="编码" prop="code">
          <ElInput v-model="targetForm.code" />
        </ElFormItem>
        <ElFormItem label="名称" prop="name">
          <ElInput v-model="targetForm.name" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton size="default" type="primary" @click="newUpdateOrCreateRow">
          {{ targetForm.id ? '更新' : '创建' }}
        </ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script lang="ts" setup>
import type { ClassifyCode, rule } from '~~/lib/auth/services/codeSys'
import {
  ElPageHeader,
  ElDrawer,
  ElButton,
  ElTableColumn,
  ElTable,
  ElTag,
  ElPopover,
  ElEmpty,
  ElUpload,
  ElIcon,
  ElPopconfirm
} from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import '~/assets/css/common.scss'
import { TableInstance, UploadInstance } from 'element-plus'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'
import { Plus } from '@element-plus/icons-vue'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

import {
  getClassifyCodeDetailById,
  addEncodingParameters,
  getClassifyCodeConfigById,
  updateEncodingParameters,
  deleteEncodingParameters,
  updateLevelConfig,
  getCodeLevelConfigById,
  addLevelConfig
} from '~~/lib/auth/services/codeSys'
import { DbOrdinateDimension } from 'vjmap'
import Scope from '~~/components/viewer/Scope.vue'
import { getAllProjects, Project } from '~~/lib/auth/services/simatinc'
interface TabDetail {
  name: string
  version: string
  detail?: string
  id?: string
}
const { activeUser } = useActiveUser()
const router = useRouter()
const levelArr = [1, 2, 3, 4, 5, 6, 7]
const symbolArr = ['-', '.', '/', '_']
const stepConfigVisible = ref<boolean>(false)
const currentTab = ref<string>('')
const codeStepConfigAlertVisible = ref<boolean>(false)
const resetCodeStepConfig = () => {
  codeStepConfig.value = { ...defaultConfig }
}

watch(
  () => stepConfigVisible.value,
  (newVal) => {
    if (newVal === false) {
      if (currentTab.value) {
        loadLevelConfig()
      }
    }
  }
)

watch(
  () => currentTab.value,
  (newVal) => {
    resetCodeStepConfig()

    if (newVal) {
      loadLevelConfig()
    }
  }
)
interface levelConfig {
  headCharacter: string
  stepCount: string
  symbol: string
  [x: string]: any
}
interface Config {
  id?: string
  lv: number
  lvCode: number
  config: Array<levelConfig>
}
const defaultConfig = {
  lv: 1,
  lvCode: 2,
  config: [{ headCharacter: '', stepCount: '', symbol: '' }]
}
const codeStepConfig = ref<Config>({ ...defaultConfig })
const configValid = computed(() => Boolean(codeStepConfig.value.id))
const targetFormVisible = ref<boolean>(false)
interface TargetForm {
  id?: string
  name: string
  code: string
  [x: string]: any
}
const targetForm = ref<TargetForm>({
  id: '',
  code: '',
  name: ''
})
const resetTargetForm = () => {
  targetForm.value.id = ''
  targetForm.value.code = ''
  targetForm.value.name = ''
}
const openTargetFormDialog = () => {
  targetFormVisible.value = false
}
const closeTargetFormDialog = () => {
  targetFormVisible.value = false
}
const targetRow = ref()
const resetTargetRow = () => {
  targetRow.value = null
}
const targetFormRules = {
  code: [{ trigger: 'change', require: true }],
  name: [{ trigger: 'change', require: true }]
}
const submitTargetForm = () => {}
const rules = {
  config: [
    {
      validator: (rule: any, value: any, callback: any) => {
        const flag = codeStepConfig.value.config.every((item, index) => {
          return index === 0
            ? item.headCharacter && item.symbol
            : item.headCharacter && item.symbol && item.stepCount
        })
        return flag ? callback() : callback(new Error('请检查配置'))
      },
      trigger: 'submit'
    }
  ]
}
const configSubmit = () => {
  configForm.value?.validate(async (flag: boolean) => {
    if (flag) {
      const res = codeStepConfig.value.id
        ? await updateLevelConfig({
            encodingParametersId: currentTab.value,
            modifyUser: activeUser.value.name,
            ...codeStepConfig.value
          })
        : await addLevelConfig({
            encodingParametersId: currentTab.value,
            modifyUser: activeUser.value.name,
            ...codeStepConfig.value
          })
      stepConfigVisible.value = false
      loadLevelConfig()
    }
  })
}
const loadLevelConfig = async () => {
  const res = await getCodeLevelConfigById(currentTab.value)
  codeStepConfigAlertVisible.value = !res.id
  codeStepConfig.value = res.id ? res : { ...defaultConfig }
}
const detailKeys = [
  { label: '版本', key: 'version' },
  { label: '状态', key: 'status' },
  { label: '创建人', key: 'modifyUser' },
  { label: '备注', key: 'detail' }
]

const levelChange = () => {
  const newLevel = codeStepConfig.value.lv
  const count = newLevel - codeStepConfig.value.config.length
  if (count > 0) {
    for (let i = 0; i < count; i++) {
      codeStepConfig.value.config.push({ headCharacter: '', stepCount: '', symbol: '' })
    }
  } else if (count < 0) {
    codeStepConfig.value.config.splice(
      codeStepConfig.value.config.length + count,
      -count
    )
  }
}
const exampleCode = computed(() => {
  let str = ''
  for (const item of codeStepConfig.value.config) {
    str += item.headCharacter
    str += item.symbol
  }
  return str.slice(0, str.length - 1)
})
const mapping = ref()
const configForm = ref()
const uploadVisible = ref<boolean>(false)
const simanticVisible = ref<boolean>(false)
const uploadRef = ref<UploadInstance>()
const tableRef = ref<TableInstance>()
const activeTab = ref<string>('')
const uploadExcel = () => {
  uploadRef.value?.submit()
}
const tableData = ref<Array<rule> | undefined>([])
const route = useRoute()
const tabFormVisible = ref<boolean>(false)
const targetTabDetail = reactive<TabDetail>({
  name: '',
  version: '',
  detail: '',
  id: ''
})
const submitSimatincConfig = () => {}
interface Simantic {
  code?: string
  lv: number
  detail: string
  projectId: string
}
const unConfigRules = ref<Array<rule>>([])
const simanticConfig = ref<Array<Simantic>>([])
watch(
  () => unConfigRules.value,
  () => {
    simanticConfig.value = unConfigRules.value.map((item) => {
      const { name, lv, code } = item
      return {
        code,
        lv,
        detail: '',
        projectId: ''
      }
    })
  },
  { deep: true }
)
const updateTabInfo = async (tab: TabDetail) => {
  const { name, version, detail, id } = tab
  targetTabDetail.name = name
  targetTabDetail.version = version
  targetTabDetail.detail = detail
  targetTabDetail.id = id
  tabFormVisible.value = true
}

const resetTarrgetTabForm = () => {
  for (const key in targetTabDetail) {
    targetTabDetail[key] = ''
  }
}
const codeId = computed(() => route.params.id as string)
const currentRow = ref()
const openMapping = () => {
  mapping.value.open()
}
const tabList = ref<Array<TabDetail>>([])
const handleCurrentChange = (val: rule | undefined) => {
  setTimeout(() => {
    tableRef.value?.setCurrentRow(val)
    currentRow.value = val
  })
}
const resetTabDetail = () => {
  for (const key in targetTabDetail) {
    targetTabDetail[key] = ''
  }
}

const openUpload = () => {
  uploadVisible.value = true
}
const handleTabsEdit = () => {}
const projects = ref<Array<Project>>([])

const loadProjects = async () => {
  const res = await getAllProjects()
  projects.value = res
}
const newRow = () => {
  targetForm.value = {
    pid: activeTab.value,
    encodingId: codeId.value,
    name: '',
    code: configValid ? codeStepConfig.value.config[0].headCharacter : '',
    editMode: true,
    lv: 1,
    modifyUser: activeUser.value.name,
    children: [],
    id: '',
    detail: '',
    version: ''
  }
  targetRow.value = tableData.value
  targetFormVisible.value = true
}

const formatString = (m: number, n: string) => {
  // 将m转为字符串
  let mStr = m.toString()
  // 获取n的长度
  let nLength = n.length

  // 如果m的长度小于n的长度
  if (mStr.length < nLength) {
    // 计算要补0的个数
    let zerosNeeded = nLength - mStr.length
    // 返回由0和m组成的字符串
    return '0'.repeat(zerosNeeded) + mStr
  } else {
    // 如果m的长度大于或等于n的长度，直接返回m
    return mStr
  }
}

const addChildrenItem = async (row: rule) => {
  const { config } = await getCodeLevelConfigById(activeTab.value)
  const { lv } = row
  const level = Number(lv)
  if (Array.isArray(row.children)) {
    targetRow.value = row.children

    const matchRule = config[level - 1]
    const nextRule = config[level]
    const length = row.children?.length || 0
    let configCode = row.code || ''
    for (let i = 0; i < level + 1; i++) {
      if (i !== level) {
        // configCode += config[i].headCharacter
        // configCode += config[i].symbol
      } else {
        let count = 0
        count = Number(config[i].headCharacter) + Number(config[i].stepCount) * length
        const newCount = formatString(count, config[i].headCharacter)
        configCode += config[i - 1].symbol
        configCode += newCount
      }
    }

    if (matchRule && nextRule) {
      targetForm.value = {
        pid: row.id,
        encodingId: codeId.value,
        name: '',
        code: configValid ? configCode : '',
        editMode: true,
        lv: Number(row.lv) + 1,
        modifyUser: activeUser.value.name,
        children: [],
        id: ''
      }
    } else {
      targetForm.value = {
        pid: row.id,
        encodingId: codeId.value,
        name: '',
        code: '',
        editMode: true,
        lv: row.lv + 1,
        modifyUser: activeUser.value.name,
        children: [],
        id: ''
      }
    }
  }
}
const editRule = (row: rule) => {
  resetTargetForm()
  targetForm.value = row
  openTargetFormDialog()
  // row.editMode = true
}
const newUpdateOrCreateRow = async () => {
  const { code, name } = targetForm.value

  if (code?.trim().length === 0 || name?.trim().length === 0) {
    ElMessage({
      type: 'error',
      message: '请检查编码或名称'
    })
    return
  }
  const { pid, encodingId, lv, modifyUser, id, encodingStatus } = targetForm.value

  if (id) {
    const params = {
      pid,
      encodingId,
      code,
      name,
      lv,
      modifyUser,
      encodingStatus
    }
    const res = await updateEncodingParameters({ ...params, id })
    if (res.success) {
      targetRow.value.code = code
      targetRow.value.name = name
    }
  } else {
    const res = await addEncodingParameters(targetForm.value)
    if (res.success) {
      targetRow.value.push(targetForm.value)
    }
  }
  targetFormVisible.value = false
}
const updateOrCreateRow = async (row: rule) => {
  if (row.code?.trim().length === 0 || row.name?.trim().length === 0) {
    ElMessage({
      type: 'error',
      message: '请检查编码或名称'
    })
    return
  }
  const { pid, encodingId, code, name, lv, modifyUser, id, encodingStatus } = row
  const params = {
    pid,
    encodingId,
    code,
    name,
    lv,
    modifyUser,
    encodingStatus
  }
  const res = id
    ? await updateEncodingParameters({ ...params, id })
    : await addEncodingParameters(params)
  if (res.success) {
    row.editMode = false
    if (!id) {
      row.id = res.data
    }
  } else {
    // tableData.value
  }
}

const handleFilesChange = async (file: any) => {
  // 单独处理rvt文件
  const formData = new FormData()
  formData.append('file', file.file)
  formData.append('encodingId', codeId.value)
  fetch('/wbe/sp/encoding/uploadEncoding.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
      uploadVisible.value = false
      loadConfig()
    }
  })
}

const openFormPage = () => {
  tabFormVisible.value = true
}

const newTab = () => {}

const upload = () => {}

const downLoad = () => {}

const publishAll = () => {}

const submitTabDetail = async () => {
  const { id, name, version, detail } = targetTabDetail
  const params = id
    ? {
        id,
        name,
        version,
        detail
      }
    : {
        name,
        version,
        detail
      }
  const defaultParams = {
    pid: '',
    encodingId: codeId.value,
    code: '',
    name: '',
    lv: 0,
    encodingStatus: '',
    modifyUser: activeUser.value.name
  }
  const res = id
    ? await updateEncodingParameters(Object.assign({}, defaultParams, params))
    : await addEncodingParameters(Object.assign({}, defaultParams, params))
  if (res) {
    tabFormVisible.value = false
    loadConfig()
  }
}

const goBack = () => {
  router.replace('/resourceSpace/classify-code/code')
}
const deleteRule = async (row: rule) => {
  const { id } = row
  if (id) {
    const res = await deleteEncodingParameters(id)
    if (res) {
      ElMessage({
        type: 'success',
        message: '删除成功'
      })
    }
  }
  loadConfig()
}
const codeDetail = reactive<ClassifyCode>({
  name: '',
  id: '',
  version: '',
  modifyUser: '',
  auth: '',
  detail: '',
  status: '',
  user: '',
  isfinished: ''
})

const loadDetail = async () => {
  const res = await getClassifyCodeDetailById(codeId.value)
  const { auth, status, source, modifyUser, name, version } = res

  codeDetail.name = name
  codeDetail.version = version
  codeDetail.status = status === 0 ? '未发布' : '已发布'
  codeDetail.source = source === 1 ? 'sml' : '用户'
  codeDetail.modifyUser = modifyUser
  codeDetail.auth = auth === 'all' ? '所有人' : '仅自己'
}

const loadRulesSimatinc = () => {}

const loadRuleSimatinc = (row: rule) => {}

const loadConfig = async () => {
  const rules = await getClassifyCodeConfigById(codeId.value)
  const modifiedRules = listToTree(rules)
  tabList.value = rules
    .filter((item) => {
      const { lv, ...otherParam } = item
      return lv === '0'
    })
    .map((item) => {
      const { id, name, version, detail } = item
      return {
        id,
        name,
        version,
        detail
      }
    })
  nextTick(() => {
    if (tabList.value.length > 0) {
      const selectedTab = activeTab.value
        ? activeTab.value
        : (tabList.value[0].id as string)
      currentTab.value = selectedTab
      const newTableData = modifiedRules.find(
        (item) => item.id === selectedTab
      ).children
      activeTab.value = selectedTab
      tableData.value = newTableData
    } else {
      activeTab.value = ''
    }
  })
  loadRulesSimatinc()
}

watch(() => activeTab.value, loadConfig)
watch(
  () => tabFormVisible.value,
  (newVal) => {
    if (newVal === false) {
      resetTarrgetTabForm()
    }
  }
)
onMounted(() => {
  loadDetail()
  loadConfig()
  loadProjects()
  loadLevelConfig()
})
</script>
<style scoped lang="scss">
.ebs-content {
  width: 100%;
  height: 100%;
  padding: 12px;
  .header {
    .back {
      cursor: pointer;
      display: flex;
      line-height: 32px;
      align-items: center;
      margin: 12px 0;
      label {
        margin-left: 8px;
        font-size: 24px;
        font-weight: 500;
        color: #1d2129;
      }
    }
    .ebs-detail {
      display: flex;
      justify-content: space-between;
      margin: 12px 0;

      .detail {
        line-height: 22px;

        span {
          font-size: 14px;
          font-weight: 500;
          color: #4e5969;
        }
      }
    }
  }

  .body {
    height: calc(100% - 116px);
    box-shadow: 0px 0px 12px 0px #0000001f;

    .demo-tabs {
      width: 60%;
    }
    .el-tabs {
      height: 100%;

      .el-tabs__content {
        .el-tab-pane {
          height: 100%;
        }
      }
    }
    .tab-pane-body {
      height: calc(100% - 40px);

      .icon {
        cursor: pointer;
        margin-right: 8px;
      }
    }
    .tab-pane-title {
      display: flex;
      cursor: pointer;
      align-items: center;

      &:hover {
        .icon {
          opacity: 1;
        }
      }
      .icon {
        opacity: 0;
        color: #499df2;
      }
    }

    .operation {
      display: flex;
      padding: 12px 0 12px 12px;
      border-bottom: 1px solid var(---8, #d0d5dd);
      background: #fff;

      .el-button.is-link {
        color: var(---2, #101828);
      }

      .el-button.is-link.is-disabled {
        color: var(--el-button-disabled-text-color);
      }
    }
  }
}
</style>
