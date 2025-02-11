<template>
  <div class="ebs-content">
    <div class="header">
      <div class="back">
        <ElIcon style="font-size: 28px" @click="goBack"><Back /></ElIcon>
        <label class="label">{{ `单位工程名称：${ebsItem.ebsName}` }}</label>
        <span
          class="icon iconfont icon-zhongmingming hover-edit"
          @click="editEbsItem"
        ></span>
      </div>
      <div class="ebs-detail">
        <div class="detail">
          <span v-for="item in detailKeys" style="margin-right: 24px">
            {{ `${item.label}：${ebsItem[item.key as keyof EbsItem] || '/'}` }}
          </span>
        </div>
        <div class="operation" v-if="editMode">
          <ElButton @click="exportRules" size="default">
            <template #default>
              <span class="icon iconfont icon-daoru"></span>
              <span style="margin-left: 6px">导出</span>
            </template>
          </ElButton>
          <ElButton @click="mapping" size="default">
            <template #default>
              <span class="icon iconfont icon-dataflow-03"></span>
              <span style="margin-left: 6px">字段关系映射</span>
            </template>
          </ElButton>
          <ElButton @click="getDetail()" size="default" :loading="aiLoading">
            <span class="icon iconfont icon-AI" style="color: #4080ff"></span>
            <span style="margin-left: 6px">智能匹配描述</span>
          </ElButton>
          <ElButton icon="Position" @click="publish" type="primary" size="default">
            发布
          </ElButton>
          <ElButton
            @click="() => (editMode = false)"
            size="default"
            icon="Edit"
            v-if="!isSmartLink && hasEditAuth"
          >
            取消编辑
          </ElButton>
        </div>
        <div class="operation" v-else="editMode">
          <ElButton
            @click="() => (editMode = true)"
            size="default"
            icon="Edit"
            v-if="!isSmartLink && hasEditAuth"
          >
            编辑
          </ElButton>
        </div>
      </div>
    </div>
    <div class="body">
      <div class="operation" v-if="editMode">
        <label>编辑工具</label>
        <ElDivider direction="vertical"></ElDivider>
        <ElButton
          @click="addItem"
          icon="CirclePlus"
          size="default"
          type="text"
          :disabled="tableData.length > 0"
        >
          新增
        </ElButton>
        <ElButton
          @click="addChildrenItem"
          icon="CirclePlus"
          size="default"
          :disabled="!currentRow || !currentRow.id"
          type="text"
        >
          下级新增
        </ElButton>
        <ResourceBatchOperationButtons
          :disable-state="!currentRow || !currentRow.id"
          :copy-rows="copyRows?.children"
          :current-rows="currentRow"
          :initialCode="(currentRow || {}).ebsCode"
          @copy="setCopyRows"
          @paste="pasterCurrentRowChildren"
          @reorder="reorder"
          @moveup="moveCurrentRowUp"
          @movedown="moveCurrentRowDown"
          @create="batchAddItem"
          @create:children="batchAddChildrenItem"
        />
      </div>
      <div class="table-content">
        <ElAutoResizer>
          <template #default="{ height, width }">
            <ElTableV2
              :columns="columns"
              v-model:expanded-row-keys="expandedRowKeys"
              expand-column-key="ebsCode"
              :data="tableData"
              :width="width"
              :height="height"
              :row-class="rowClass"
              row-key="id"
              :rowEventHandlers="{ onClick: handleCurrentChange }"
              @row-expand="rowExpand"
            >
              <template #empty>
                <div
                  :style="{
                    'margin-top': `${height / 2 - 26}px`,
                    'padding-left': `${width / 2 - 40}px`
                  }"
                >
                  <ElButton
                    icon="CirclePlus"
                    size="default"
                    @click="addItem"
                    primary
                    style="margin-left: 12px"
                    v-if="editMode"
                  >
                    手动创建
                  </ElButton>
                </div>
              </template>
            </ElTableV2>
          </template>
        </ElAutoResizer>
      </div>
    </div>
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
              <UploadFilled style="font-size: 64px; color: #4080ff" />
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
    <DictMappingCatogory :dictId="ebsId" type="ebs" ref="mappingRef" />
    <EbsForm @submit="updateEbsInfo" ref="ebsForm" />
  </div>
</template>
<script setup lang="tsx">
import {
  ElPageHeader,
  ElButton,
  ElTableColumn,
  ElTable,
  ElTag,
  ElDivider,
  ElEmpty,
  ElUpload,
  ElIcon,
  ElPopconfirm,
  ElInput
} from 'element-plus'
import {
  getEbsDetail,
  addEbsRuleItem,
  updateEbsRuleItem,
  getEbsRules,
  deleteEbsRuleById,
  publishByEbsId,
  addEbsRuleItems,
  sortEbs,
  updateEbs
} from '~~/lib/auth/services/ebs'
import { getWbsDetails } from '~~/lib/auth/services/ai'

import type { EbsItem } from '~~/lib/auth/services/ebs'
import { exportExcel } from '~~/components/Mine/excel'

import { EbsTypeList } from '~~/pages/resourceSpace/enum'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'
import type { UploadInstance, TableInstance, RowClassNameGetter } from 'element-plus'
import { Edit, InfoFilled } from '@element-plus/icons-vue'

const uploadRef = ref<UploadInstance>()
const tableRef = ref<TableInstance>()
const uploadExcel = () => {
  uploadRef.value?.submit()
}
interface rule {
  pid: string
  ebsId: string
  ebsCode: string
  ebsName: string
  ebsLv: number | string
  detail: string
  ebsStatus: 0 | 1
  children?: Array<rule>
  id?: string
  catogory?: Array<string>
  loading?: boolean
}
const aiLoading = ref<boolean>(false)
const ebsForm = ref()

const { activeUser } = useActiveUser()
const mappingRef = ref()
const copyRows = ref<rule>({ children: [] })
const route = useRoute()
const router = useRouter()
let currentRow = ref()
const editMode = ref<boolean>(true)
const tableData = ref<Array<rule>>([])
const ebsId = computed(() => route.params.id as string)
const expandedRowKeys = ref<string[]>([])
const columns = computed(() => {
  return editMode.value
    ? [
        {
          title: '编码',
          key: 'ebsCode',
          width: 500,
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElInput
                v-model={[rowData.ebsCode, ['lazy']]}
                size="default"
                style="width: 180px"
                maxlength="30"
                onBlur={($e) => publishOrUpdateRow(rowData)}
              ></ElInput>
            )
          }
        },
        {
          title: '名称',
          key: 'ebsName',
          width: 500,
          dataKey: 'ebsName',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElInput
                v-model={rowData.ebsName}
                size="default"
                style="width: 180px"
                maxlength="30"
                onBlur={($e) => publishOrUpdateRow(rowData)}
              ></ElInput>
            )
          }
        },
        {
          title: '层级',
          key: 'ebsLv',
          width: 150,
          dataKey: 'ebsLv',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.ebsLv}</span>
          }
        },
        {
          title: '描述',
          key: 'detail',
          width: 400,
          dataKey: 'detail',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElInput
                v-model={rowData.detail}
                size="default"
                style="width: 180px"
                maxlength="30"
                onBlur={($e) => publishOrUpdateRow(rowData)}
              ></ElInput>
            )
          }
        },
        {
          title: '状态',
          key: 'ebsStatus',
          width: 150,
          dataKey: 'ebsStatus',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElTag type={rowData.ebsStatus === 1 ? 'primary' : 'info'}>
                {rowData.ebsStatus === '1' ? '已发布' : '未发布'}
              </ElTag>
            )
          }
        },
        {
          title: '操作',
          width: 200,
          key: 'operations',
          cellRenderer: ({ rowData }: any) => {
            return (
              <>
                <ElPopconfirm
                  width={220}
                  confirm-button-text="确认"
                  cancel-button-text="取消"
                  icon={<InfoFilled />}
                  icon-color="#626AEF"
                  title="是否确认删除？"
                  onConfirm={($event) => deleteRule(rowData)}
                >
                  {{
                    reference: () => (
                      <ElButton type="danger" link disabled={rowData.ebsLv === '0'}>
                        删除
                      </ElButton>
                    )
                  }}
                </ElPopconfirm>
                <ElButton
                  type="primary"
                  link
                  onClick={($event) => getDetail(rowData)}
                  loading={rowData.loading}
                >
                  智能匹配描述
                </ElButton>
              </>
            )
          }
        }
      ]
    : [
        {
          title: '编码',
          key: 'ebsCode',
          width: 500,
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.ebsCode}</span>
          }
        },
        {
          title: '名称',
          key: 'ebsName',
          width: 500,
          dataKey: 'ebsName',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.ebsName}</span>
          }
        },
        {
          title: '层级',
          key: 'ebsLv',
          width: 150,
          dataKey: 'ebsLv',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.ebsLv}</span>
          }
        },
        {
          title: '描述',
          key: 'detail',
          width: 400,
          dataKey: 'detail',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.detail}</span>
          }
        },
        {
          title: '状态',
          key: 'ebsStatus',
          width: 150,
          dataKey: 'ebsStatus',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElTag type={rowData.ebsStatus === 1 ? 'primary' : 'info'}>
                {rowData.ebsStatus === '1' ? '已发布' : '未发布'}
              </ElTag>
            )
          }
        },
        {
          title: '操作',
          width: 200,
          key: 'operations',
          cellRenderer: ({ rowData }: any) => {
            return <div></div>
          }
        }
      ]
})

const hasEditAuth = ref<boolean>(false)

const ebsItem = reactive<EbsItem>({
  ebsName: '',
  ebsCode: '',
  type: '',
  auth: '',
  ebsStatus: 0,
  source: '',
  modifyUser: '',
  detail: ''
})
const ebsDetail = ref<EbsItem>({
  ebsName: '',
  ebsCode: '',
  type: '',
  auth: '',
  ebsStatus: 0,
  source: '',
  modifyUser: '',
  detail: ''
})
const isSmartLink = computed(() => {
  return ebsItem.source === 'SMARTLINK'
})
const goBack = () => {
  router.replace('/resourceSpace/ebsDict/ebs')
}
const uploadVisible = ref<boolean>(false)
const exportRules = async () => {
  const columns = [
    { header: 'EBS分解编码', key: 'ebsCode' },
    { header: '层级', key: 'ebsLv' },
    { header: '名称', key: 'ebsName' },
    { header: '描述', key: 'detail' }
  ]
  const file = await exportExcel(columns, treeToList(tableData.value))
  const url = URL.createObjectURL(new Blob([file]))
  const aLink = document.createElement('a')
  aLink.setAttribute('download', ebsItem.ebsName + '.xlsx')
  aLink.setAttribute('href', url)
  document.body.appendChild(aLink)
  aLink.click()
  document.body.removeChild(aLink)
  URL.revokeObjectURL(url)
}
const mapping = () => {
  mappingRef.value.open()
}
const editEbsItem = () => {
  ebsForm?.value?.open(ebsDetail.value)
}
const handleCurrentChange = (params) => {
  const { rowData } = params
  setTimeout(() => {
    if (rowData.ebsName && rowData.ebsCode && rowData.id) {
      currentRow.value = rowData
    }
  })
}

const rowClass = ({
  rowIndex,
  rowData,
  columns
}: Parameters<RowClassNameGetter<any>>[0]) => {
  if (rowData.id === (currentRow.value || {}).id) {
    return 'bg-blue-100'
  }
}
const publish = async () => {
  const res = await publishByEbsId(ebsId.value)
  if (res) {
    loadTableData()
  }
}
const detailKeys = [
  { label: '编码', key: 'ebsCode' },
  { label: '状态', key: 'ebsStatus' },
  { label: '分类', key: 'type' },
  { label: '创建人', key: 'modifyUser' },
  { label: '备注', key: 'detail' }
]

interface Obj {
  [x: string]: any
  children: Array<Obj>
}

function findParentNode(treeData: any, item: any) {
  // 遍历树形结构
  for (let node of treeData) {
    if (node.id === item.pid) {
      return node
    }
    // 如果当前节点的 children 中包含 item，返回当前节点
    if (node.children && node.children.some((child) => child.id === item.pid)) {
      return node.children.find((child) => child.id === item.pid) // 找到父节点并返回
    }

    // 如果当前节点的 children 中有子节点，递归搜索
    if (node.children) {
      const parent = findParentNode(node.children, item)
      if (parent) {
        return parent // 如果递归找到父节点，返回父节点
      }
    }
  }

  return null // 如果没有找到，返回 null
}

function extractNumber(str: string) {
  const match = str.match(/[0-9]+$/) // 匹配字符串末尾的数字
  if (match) {
    return match[0] // 返回匹配到的数字作为字符串
  }
  return '' // 如果没有数字，返回空字符串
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

const rowExpand = (params) => {
  event.stopPropagation()
}

const addItem = () => {
  const ebsCode = tableData.value.length === 0 ? ebsItem.ebsCode : ''
  if (tableData.value.length === 0) {
    tableData.value.push({
      ebsCode,
      ebsName: ebsCode,
      ebsLv: 0,
      detail: '',
      ebsStatus: 0,
      pid: '0',
      ebsId: ''
    })
  }
}

const handleFilesChange = async (file: any) => {
  // 单独处理rvt文件
  const formData = new FormData()
  formData.append('file', file.file)
  formData.append('ebsId', ebsId.value)
  fetch('/wbe/sp/backend/uploadEbs2.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
      uploadVisible.value = false
      loadTableData()
    }
  })
}

const updateEbsInfo = async (formData: EbsItem) => {
  try {
    const res = await updateEbs(formData)
    if (res) {
      ebsDetail.value = formData
      const { auth, ebsCode, ebsName, ebsStatus, source, type, modifyUser } = formData
      ebsItem.auth = auth || ebsItem.auth
      ebsItem.ebsCode = ebsCode || ebsItem.ebsCode
      ebsItem.ebsName = ebsName || ebsItem.ebsName
      ebsItem.ebsStatus = ebsStatus === 0 ? '未发布' : '已发布'
      ebsItem.source = source || ebsItem.source
      ebsItem.type =
        EbsTypeList.find((typeItem) => typeItem.value === type)?.label || ''
      ebsItem.modifyUser = modifyUser || ebsItem.modifyUser
    }
  } catch (err) {}
}

const publishOrUpdateRow = async (row: rule) => {
  const flag = hasDuplicateNamesExcludingItem(tableData.value, row)
  if (flag) {
    ElMessage({
      type: 'error',
      message: 'EBS编码重复'
    })
    return
  }
  const { ebsCode, detail, ebsLv, ebsName, ebsStatus } = row
  if (ebsCode.trim().length === 0 || ebsName.trim().length === 0) {
    return
  }
  const params = {
    pid: row.pid || '0',
    ebsId: ebsId.value,
    ebsCode: ebsCode,
    ebsName: ebsName,
    ebsLv: ebsLv,
    detail: detail,
    modifyUser: activeUser.value.name
  }
  const res = row.id ? await updateEbsRuleItem(params) : await addEbsRuleItem(params)
  if (!row.id) {
    row.id = res
  }
}

function hasDuplicateNamesExcludingItem(arr: Array<rule>, item: rule) {
  const listData = (treeToList(arr) as Array<rule>).map((item) => item.ebsCode)
  const matchArr = listData.filter((code) => code === item.ebsCode)
  return matchArr.length > 1
}

const addChildrenItem = () => {
  if (currentRow.value?.children) {
    currentRow.value.children.push({
      ebsCode: '',
      ebsName: '',
      ebsLv: Number(currentRow.value.ebsLv) + 1,
      detail: '',
      ebsStatus: 0,
      pid: currentRow.value.id
    })
  } else {
    ;(currentRow.value as rule).children = [
      {
        ebsCode: '',
        ebsName: '',
        ebsLv: Number(currentRow.value.ebsLv) + 1,
        detail: '',
        ebsStatus: 0,
        pid: currentRow.value.id,
        ebsId: ''
      }
    ]
  }
}
const getDetail = async (row?: rule) => {
  if (row) {
    if (
      (row.ebsCode || '').trim().length === 0 ||
      (row.ebsName || '').trim().length === 0
    ) {
      ElMessage({
        type: 'error',
        message: '请检查编码和名称'
      })
    }
  }
  const treeList = treeToList(tableData.value)
  const arr = row ? [row] : treeList
  const wbsArr = arr
    .filter((item) => {
      return (
        (item.detail || '').trim().length === 0 &&
        (item.ebsName || '').trim().length > 0 &&
        (item.ebsCode || '').trim().length > 0
      )
    })
    .map((item) => {
      return {
        id: item.id,
        name: item.ebsName
      }
    })
  if (row) {
    row.loading = true
  } else {
    aiLoading.value = true
  }
  try {
    const res = await getWbsDetails(wbsArr)
    res.forEach((item) => {
      treeList.find((el) => el.id === item.id).detail = item.value
    })
  } catch (err) {
    if (row) {
      row.loading = false
    } else {
      aiLoading.value = false
    }
  }
  if (row) {
    row.loading = false
  } else {
    aiLoading.value = false
  }
}
const checkDuplicate = (val: string) => {
  if (val.trim().length === 0) {
  }
}
onMounted(async () => {
  // const { isEdit } = route.query
  // editMode.value = isEdit === 'true'
  if (ebsId.value) {
    const res = (await getEbsDetail(ebsId.value)) as EbsItem
    const { auth, ebsCode, ebsName, ebsStatus, source, type, modifyUser } = res
    ebsDetail.value = res
    ebsItem.auth = auth || ebsItem.auth
    ebsItem.ebsCode = ebsCode || ebsItem.ebsCode
    ebsItem.ebsName = ebsName || ebsItem.ebsName
    ebsItem.ebsStatus = ebsStatus === 0 ? '未发布' : '已发布'
    ebsItem.source = source || ebsItem.source
    ebsItem.type = EbsTypeList.find((typeItem) => typeItem.value === type)?.label || ''
    ebsItem.modifyUser = modifyUser || ebsItem.modifyUser
    hasEditAuth.value =
      source === 'SMARTLINK' || auth === 'all' || modifyUser === activeUser?.value?.name
    editMode.value = hasEditAuth.value
    loadTableData(true)
    bindTableEvent()
  }
})

function clearTableCurrent() {
  tableRef.value?.setCurrentRow(null)
  currentRow.value = undefined
}

const bindTableEvent = () => {
  // window.addEventListener('click', clearTableCurrent)
}

const loadTableData = async (isInit?: boolean) => {
  const rules = await getEbsRules(ebsId.value)
  expandedRowKeys.value = rules.map((item) => item.id)
  const modifiedRules = listToTree(rules)
  tableData.value = modifiedRules
  nextTick(async () => {
    if (rules.length === 0 && isInit && editMode.value) {
      const params = {
        pid: '0',
        ebsId: ebsId.value,
        ebsCode: ebsItem.ebsCode,
        ebsName: ebsItem.ebsName,
        ebsLv: 0,
        detail: '',
        modifyUser: activeUser?.value?.name
      }
      await addEbsRuleItem(params)
      loadTableData()
    }
  })
}

const tableHeight = computed(() => {
  const contentH = window.innerHeight
  const h = editMode.value ? 240 : 184
  const pageH = contentH - h
  return `${pageH}`
})

const deleteRule = async (row: rule) => {
  const ids = treeToList([row]).map((item: rule) => item.id)
  const res = await deleteEbsRuleById(ids)
  if (res) {
    console.log(tableData.value, 'tableData.value')
    console.log(row, 'row')
    debugger
    const parentNode = findParentNode(tableData.value, row)
    console.log(parentNode, 'parentNode')

    const index = parentNode.children.findIndex((item) => item.id === row.id)
    parentNode.children.splice(index, 1)
  }
}

const setCopyRows = () => {
  const targetRows = currentRow.value.children
  if (targetRows.length === 0) {
    ElMessage({
      type: 'error',
      message: '当前选中行没有下级数据,请重新选择'
    })
    return
  } else {
    copyRows.value = Object.assign({}, currentRow.value)
  }
}

const pasterCurrentRowChildren = async () => {
  if (currentRow.value.id && currentRow.value.id === (copyRows.value || {}).id) {
    ElMessage({
      type: 'error',
      message: '无法在当前行执行此操作'
    })
    return
  } else {
    const rows = (copyRows.value?.children || []).filter(
      (item) => item.ebsName && item.ebsCode
    )
    const code = copyRows.value?.ebsCode as string
    const targetRowCode = currentRow.value.ebsCode
    const params = []
    for (const item of rows) {
      if (item.ebsCode.startsWith(code)) {
        const [p, subFix] = item.ebsCode.split(code)
        const param = {
          detail: '',
          ebsCode: targetRowCode + subFix,
          ebsId: ebsId.value,
          ebsLv: Number(currentRow.value.ebsLv) + 1,
          ebsName: item.ebsName,
          modifyUser: activeUser?.value?.name,
          pid: currentRow.value.id
        }
        params.push(param)
      }
    }
    const res = await addEbsRuleItems(params)
    if (!currentRow.value.children) {
      currentRow.value.children = []
    }
    const ids = res.split(',')
    params.forEach((param, index) => {
      currentRow.value.children.push({ ...param, id: ids[index] })
    })
  }
}

const reorder = async () => {
  const res = await sortEbs(ebsId.value)
  tableData.value = listToTree(res)
}

const moveCurrentRowUp = () => {
  const targetNode = findParentNode(tableData.value, currentRow.value)
  const children = targetNode.children
  if (children && children.length) {
    const index = children.findIndex((item) => item.id === currentRow.value.id)
    if (index > 0) {
      const preItem = children[index - 1]
      const temp = preItem
      children[index - 1] = currentRow.value
      children[index] = temp
    }
  }
}

const moveCurrentRowDown = () => {
  const targetNode = findParentNode(tableData.value, currentRow.value)
  const children = targetNode.children
  if (children && children.length) {
    const index = children.findIndex((item) => item.id === currentRow.value.id)
    if (index < children.length - 1) {
      const subItem = children[index + 1]
      const temp = subItem
      children[index + 1] = currentRow.value
      children[index] = temp
    }
  }
}

const batchAddChildrenItem = (formData) => {
  const { count, step } = formData
  const defaultCode = formData.code
  const endCodeNum = extractNumber(defaultCode)
  const len = endCodeNum.length
  const preFix = len ? defaultCode.slice(0, defaultCode.length - len) : defaultCode
  if (!currentRow.value.children) {
    currentRow.value.children = []
  }
  for (let i = 0; i < count; i++) {
    const countStr = endCodeNum.length
      ? formatString(Number(endCodeNum) + i * step, endCodeNum)
      : `${i * step}`
    const ebsCode = preFix + countStr
    currentRow.value.children.push({
      ebsCode,
      ebsName: '',
      ebsLv: Number(currentRow.value.ebsLv) + 1,
      detail: '',
      ebsStatus: 0,
      pid: currentRow.value.id,
      ebsId: ''
    })
  }
}

const batchAddItem = (formData) => {
  const { count, step } = formData
  if (currentRow.value?.id) {
    const code = currentRow.value.ebsCode
    const endCodeNum = extractNumber(code)
    const len = endCodeNum.length
    const preFix = len ? code.slice(0, code.length - len) : code
    const targetNode = findParentNode(tableData.value, currentRow.value)
    for (let i = 0; i < count; i++) {
      const countStr = endCodeNum.length
        ? formatString(Number(endCodeNum) + (i + 1) * step, endCodeNum)
        : `${(i + 1) * step}`
      const ebsCode = preFix + countStr
      targetNode.children.push({
        ebsCode,
        ebsName: '',
        ebsLv: currentRow.value.ebsLv,
        detail: '',
        ebsStatus: 0,
        pid: targetNode.id,
        ebsId: ''
      })
    }
  } else {
    const code = tableData.value[tableData.value.length - 1]?.ebsCode
    const endCodeNum = extractNumber(code)
    const preFix = endCodeNum.length ? code.split(endCodeNum)[0] : code
    for (let i = 0; i < count; i++) {
      const countStr = endCodeNum.length
        ? formatString(Number(endCodeNum) + (i + 1) * step, endCodeNum)
        : `${(i + 1) * step}`
      const ebsCode = preFix + countStr
      tableData.value.push({
        ebsCode,
        ebsName: '',
        ebsLv: 0,
        detail: '',
        ebsStatus: 0,
        pid: '0',
        ebsId: ''
      })
    }
  }
}

onBeforeUnmount(() => {
  // window.removeEventListener('click', clearTableCurrent)
})
</script>
<style lang="scss" scoped>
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

      &:hover {
        .hover-edit {
          opacity: 1;
        }
      }
      .hover-edit {
        opacity: 0;
        margin-left: 20px;
        width: 30px;
        height: 28px;
      }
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
        display: flex;
        align-items: center;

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
    .operation {
      display: flex;
      padding: 12px 0 12px 12px;
      border-bottom: 1px solid var(---8, #d0d5dd);
      background: #fff;
      align-items: center;

      .el-button.is-link {
        color: var(---2, #101828);
      }

      .el-button.is-link.is-disabled {
        color: var(--el-button-disabled-text-color);
      }
    }

    .table-content {
      height: calc(100% - 42px);
    }
  }
}

:deep(.el-table-v2__header) {
  .el-table-v2__header-cell {
    background-color: #f5f7fa !important;
    color: #909399;
    font-family: Inter;
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 22px; /* 157.143% */
    padding: 9px;
    .cell {
      padding: 0 12px;
      line-height: 22px;
      display: flex;
      align-items: center;
    }
  }
}

:deep(.dialog) {
  label {
    display: block;
  }
  .upload-content {
    .title {
      line-height: 22px;
      font-size: 16px;
      font-weight: 600;
      color: #4e5969;
    }

    .tips {
      font-family: PingFang SC;
      font-size: 14px;
      font-weight: 400;
      line-height: 22px;
      text-align: left;
      color: #86909c;
    }

    .el-upload-dragger {
      background: #f7f8fa;
    }
  }
}
</style>
