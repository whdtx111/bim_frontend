<template>
  <div class="wbs-content">
    <div class="header">
      <div class="back">
        <ElIcon style="font-size: 28px" @click="goBack"><Back /></ElIcon>
        <label>{{ `单位工程名称：${wbsItem.wbsName}` }}</label>
        <span
          class="icon iconfont icon-zhongmingming hover-edit"
          @click="editWbsItem"
        ></span>
      </div>
      <div class="wbs-detaill">
        <div class="detail">
          <span v-for="item in detailKeys" style="margin-right: 24px">
            {{ `${item.label}：${wbsItem[item.key as keyof WbsItem] || '/'}` }}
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
          <ElButton icon="Notification" @click="openLevel" size="default">
            层级配置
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
            v-if="hasEditAuth"
          >
            取消编辑
          </ElButton>
        </div>
        <div class="operation" v-else="editMode">
          <ElButton
            @click="() => (editMode = true)"
            size="default"
            icon="Edit"
            v-if="hasEditAuth"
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
        <ElButton @click="addItem" icon="CirclePlus" size="default" type="text">
          新增
        </ElButton>
        <ElButton
          @click="addChildrenItem"
          icon="CirclePlus"
          size="default"
          type="text"
          :disabled="!currentRow || !currentRow.id"
        >
          下级新增
        </ElButton>
        <ResourceBatchOperationButtons
          :disable-state="!currentRow || !currentRow.id"
          :copy-rows="copyRows?.children"
          :current-rows="currentRow"
          :initialCode="(currentRow || {}).wbsCode"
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
              expand-column-key="wbsCode"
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
    <ClientOnly>
      <ElDialog v-model="levelVisible" title="层级配置" width="600">
        <h4>根据项目配置层级结构，可编辑层级顺序，调整后请校对内容与层级匹配</h4>
        <!-- <draggable v-model="levelConfigList" item-key="level">
				<template #item="{ element }">
				<div class="drag-item">
					<label>{{ element.type }}</label>
				</div>
				</template>
			</draggable> -->
        <ElTable :data="levelConfigList">
          <ElTableColumn label="层级" prop="level"></ElTableColumn>
          <ElTableColumn label="层级" prop="type">
            <template #default="scope">
              <ElSelect v-model="scope.row.type" size="default">
                <ElOption
                  v-for="item in typeList"
                  :label="item.label"
                  :value="item.value"
                ></ElOption>
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作">
            <template #default="scope">
              <ElButton
                type="danger"
                link
                size="default"
                @click="deleteRow(scope.$index)"
              >
                <span class="icon iconfont icon-shanchu"></span>
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
        <ElButton
          type="text"
          @click="addRow"
          size="default"
          :disabled="levelConfigList.length >= 5"
          icon="CirclePlus"
        >
          新增
        </ElButton>
        <template #footer>
          <div class="dialog-footer">
            <ElButton @click="levelVisible = false" size="default">取消</ElButton>
            <ElButton type="primary" @click="updateLevelConfig" size="default">
              确认
            </ElButton>
          </div>
        </template>
      </ElDialog>
    </ClientOnly>
    <DictMappingCatogory :dictId="wbsId" type="wbs" ref="mappingRef" />
    <EbsWbsForm ref="wbsForm" @submit="updateWbsInfo" />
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
  getWbsDetail,
  addWbsRuleItem,
  updateWbsRuleItem,
  getWbsRules,
  deleteWbsRuleById,
  publishByWbsId,
  addWbsRuleItems,
  sortWbs,
  updateWbs
} from '~~/lib/auth/services/ebs'
import { getWbsDetails } from '~~/lib/auth/services/ai'
import type { EbsItem, WbsItem } from '~~/lib/auth/services/ebs'
import { EbsTypeList } from '~~/pages/resourceSpace/enum'
import { useActiveUser } from '~~/lib/auth/composables/activeUser'
import { listToTree, treeToList } from '~~/lib/core/helpers/tree'
import type { UploadInstance, TableInstance, RowClassNameGetter } from 'element-plus'
import { exportExcel } from '~~/components/Mine/excel'
import { Edit, InfoFilled } from '@element-plus/icons-vue'

const expandedRowKeys = ref<string[]>([])

function extractNumber(str: string) {
  const match = str.match(/[0-9]+$/) // 匹配字符串末尾的数字
  if (match) {
    return match[0] // 返回匹配到的数字作为字符串
  }
  return '' // 如果没有数字，返回空字符串
}
const hasEditAuth = ref<boolean>(false)

const columns = computed(() => {
  return editMode.value
    ? [
        {
          title: '编码',
          key: 'wbsCode',
          width: 500,
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElInput
                v-model={[rowData.wbsCode, ['lazy']]}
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
          key: 'wbsName',
          width: 500,
          dataKey: 'wbsName',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElInput
                v-model={rowData.wbsName}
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
          key: 'wbsLv',
          width: 150,
          dataKey: 'wbsLv',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.wbsLv}</span>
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
          key: 'wbsStatus',
          width: 150,
          dataKey: 'wbsStatus',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElTag type={rowData.wbsStatus === 1 ? 'primary' : 'info'}>
                {rowData.wbsStatus === '1' ? '已发布' : '未发布'}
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
                      <ElButton type="danger" link disabled={rowData.wbsLv === '0'}>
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
          key: 'wbsCode',
          width: 500,
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.wbsCode}</span>
          }
        },
        {
          title: '名称',
          key: 'wbsName',
          width: 500,
          dataKey: 'wbsName',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.wbsName}</span>
          }
        },
        {
          title: '层级',
          key: 'wbsLv',
          width: 150,
          dataKey: 'wbsLv',
          cellRenderer: ({ rowData }: any) => {
            return <span>{rowData.wbsLv}</span>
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
          key: 'wbsStatus',
          width: 150,
          dataKey: 'wbsStatus',
          cellRenderer: ({ rowData }: any) => {
            return (
              <ElTag type={rowData.wbsStatus === 1 ? 'primary' : 'info'}>
                {rowData.wbsStatus === '1' ? '已发布' : '未发布'}
              </ElTag>
            )
          }
        },
        {
          title: '操作',
          width: 200,
          key: 'operations',
          cellRenderer: ({ rowData }: any) => {
            return <template></template>
          }
        }
      ]
})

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
const aiLoading = ref<boolean>(false)
const uploadRef = ref<UploadInstance>()
const uploadExcel = () => {
  uploadRef.value?.submit()
}
const levelVisible = ref<boolean>(false)
const tableVisible = ref<boolean>(true)
interface levelConfig {
  level: number
  type: string
}
const levelConfigList = reactive<Array<levelConfig>>([
  { level: 1, type: 'segment' },
  { level: 2, type: 'subsegment' },
  { level: 3, type: 'subitem' },
  { level: 4, type: 'position' },
  { level: 5, type: 'process' }
])
const typeList = [
  { label: '分部', value: 'segment' },
  { label: '子分部', value: 'subsegment' },
  { label: '分项', value: 'subitem' },
  { label: '位置', value: 'position' },
  { label: '工序', value: 'process' }
]

const getWbsLevelText = (lv: string) => {
  if (Number(lv) === 0) {
    return ''
  }
  const matchConfig = levelConfigList.find((config) => config.level === Number(lv))
  if (matchConfig) {
    const matchType = matchConfig.type
    return typeList.find((type) => type.value === matchType)?.label
  }
  return '请检查层级配置'
}

const upper = (index: number) => {
  const matchItem = levelConfigList[index]

  const matchItemType = matchItem.type
  const preItem = levelConfigList[index - 1]
  const preItemType = preItem.type
  levelConfigList[index].type = preItemType
  levelConfigList[index - 1].type = matchItemType
}

const updateWbsInfo = async (formData: WbsItem) => {
  try {
    const res = await updateWbs(formData)
    if (res) {
      wbsDetail.value = formData
      const { auth, wbsCode, wbsName, wbsStatus, source, type, modifyUser } = formData
      wbsItem.auth = auth || wbsItem.auth
      wbsItem.wbsCode = wbsCode || wbsItem.wbsCode
      wbsItem.wbsName = wbsName || wbsItem.wbsName
      wbsItem.wbsStatus = wbsStatus === 0 ? '未发布' : '已发布'
      wbsItem.source = source || wbsItem.source
      wbsItem.type =
        EbsTypeList.find((typeItem) => typeItem.value === type)?.label || ''
      wbsItem.modifyUser = modifyUser || wbsItem.modifyUser
    }
  } catch (err) {}
}

const downer = (index: number) => {
  const matchItem = levelConfigList[index]
  const matchItemType = matchItem.type
  const nextItem = levelConfigList[index + 1]
  const nextItemType = nextItem.type
  levelConfigList[index].type = nextItemType
  levelConfigList[index + 1].type = matchItemType
}
const deleteRow = (index: number) => {
  levelConfigList.splice(index, 1)
  levelConfigList.forEach((item, index) => {
    item.level = index + 1
  })
}
const tableRef = ref<TableInstance>()

const addRow = () => {
  levelConfigList.push({ level: levelConfigList.length + 1, type: '' })
}
const openLevel = () => {
  levelVisible.value = true
}
const getDetail = async (row?: rule) => {
  if (row) {
    if (
      (row.wbsName || '').trim().length === 0 ||
      (row.wbsCode || '').trim().length === 0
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
        (item.wbsName || '').trim().length > 0 &&
        (item.wbsCode || '').trim().length > 0
      )
    })
    .map((item) => {
      return {
        id: item.id,
        name: item.wbsName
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
interface rule {
  pid: string
  wbsId: string
  wbsCode: string
  wbsName: string
  wbsLv: number | string
  detail: string
  wbsStatus: 0 | 1
  children?: Array<rule>
  id?: string
  catogory?: Array<string>
  loading?: boolean
}
const { activeUser } = useActiveUser()
const mappingRef = ref()

function clearTableCurrent() {
  tableRef.value?.setCurrentRow(null)
  currentRow.value = undefined
}

const route = useRoute()
const router = useRouter()
let currentRow = ref()
const editMode = ref<boolean>(false)
const tableData = ref<Array<rule>>([])
const wbsId = computed(() => route.params.id as string)
const wbsItem = reactive<WbsItem>({
  wbsName: '',
  wbsCode: '',
  type: '',
  auth: '',
  wbsStatus: 0,
  source: '',
  modifyUser: '',
  detail: ''
})
const wbsForm = ref()

const wbsDetail = ref<WbsItem>({
  wbsName: '',
  wbsCode: '',
  type: '',
  auth: '',
  wbsStatus: 0,
  source: '',
  modifyUser: '',
  detail: ''
})
const copyRows = ref<rule>({ children: [] })
const editWbsItem = () => {
  wbsForm?.value?.open(wbsDetail.value)
}
const goBack = () => {
  router.replace('/resourceSpace/ebsDict/wbs')
}

const updateLevelConfig = () => {
  // tableVisible.value = false
  levelVisible.value = false
  // nextTick(() => {
  //   tableVisible.value = true
  // })
}
const uploadVisible = ref<boolean>(false)
const mapping = () => {
  mappingRef.value.open()
}
const handleCurrentChange = (params) => {
  const { rowData } = params
  setTimeout(() => {
    if (rowData.wbsName && rowData.wbsCode && rowData.id) {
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

const rowExpand = (params) => {
  event.stopPropagation()
}

const bindTableEvent = () => {
  // window.addEventListener('click', clearTableCurrent)
}

const publish = async () => {
  const res = await publishByWbsId(wbsId.value)
  if (res) {
    loadTableData()
  }
}
const detailKeys = [
  { label: '编码', key: 'wbsCode' },
  { label: '状态', key: 'wbsStatus' },
  { label: '分类', key: 'type' },
  { label: '创建人', key: 'modifyUser' },
  { label: '备注', key: 'detail' }
]

const addItem = () => {
  const wbsCode = tableData.value.length === 0 ? wbsItem.wbsCode : ''
  tableData.value.push({
    wbsCode,
    wbsName: '',
    wbsLv: 0,
    detail: '',
    wbsStatus: 0,
    pid: '0',
    wbsId: ''
  })
}

const handleFilesChange = async (file: any) => {
  // 单独处理rvt文件
  const formData = new FormData()
  formData.append('file', file.file)
  formData.append('wbsId', wbsId.value)
  fetch('/wbe/sp/backend/uploadWbs2.do', {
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

const publishOrUpdateRow = async (row: rule) => {
  const flag = hasDuplicateNamesExcludingItem(tableData.value, row)
  if (flag) {
    ElMessage({
      type: 'error',
      message: 'WBS编码重复'
    })
    return
  }
  const { wbsCode, detail, wbsLv, wbsName, wbsStatus } = row
  if (wbsCode.trim().length === 0 || wbsName.trim().length === 0) {
    return
  }
  const params = {
    pid: row.pid || '0',
    wbsId: wbsId.value,
    wbsCode: wbsCode,
    wbsName: wbsName,
    wbsLv: wbsLv,
    detail: detail,
    modifyUser: activeUser.value.name
  }
  const res = row.id
    ? await updateWbsRuleItem({ ...params, id: row.id })
    : await addWbsRuleItem(params)
  if (!row.id) {
    row.id = res
  }
}

function hasDuplicateNamesExcludingItem(arr: Array<rule>, item: rule) {
  const listData = (treeToList(arr) as Array<rule>).map((item) => item.wbsCode)
  const matchArr = listData.filter((code) => code === item.wbsCode)
  return matchArr.length > 1
}

const addChildrenItem = () => {
  if (currentRow.value?.children) {
    currentRow.value.children.push({
      wbsCode: '',
      wbsName: '',
      wbsLv: Number(currentRow.value.wbsLv) + 1,
      detail: '',
      wbsStatus: 0,
      pid: currentRow.value.id
    })
  } else {
    ;(currentRow.value as rule).children = [
      {
        wbsCode: '',
        wbsName: '',
        wbsLv: Number(currentRow.value.wbsLv) + 1,
        detail: '',
        wbsStatus: 0,
        pid: currentRow.value.id,
        wbsId: ''
      }
    ]
  }
}
const checkDuplicate = (val: string) => {
  if (val.trim().length === 0) {
  }
}
onMounted(async () => {
  // const { isEdit } = route.query
  // editMode.value = isEdit === 'true'
  if (wbsId.value) {
    const res = (await getWbsDetail(wbsId.value)) as WbsItem
    wbsDetail.value = res
    const { auth, wbsCode, wbsName, wbsStatus, source, type, modifyUser } = res
    wbsItem.auth = auth || wbsItem.auth
    wbsItem.wbsCode = wbsCode || wbsItem.wbsCode
    wbsItem.wbsName = wbsName || wbsItem.wbsName
    wbsItem.wbsStatus = wbsStatus === 0 ? '未发布' : '已发布'
    wbsItem.source = source || wbsItem.source
    wbsItem.type = EbsTypeList.find((typeItem) => typeItem.value === type)?.label || ''
    wbsItem.modifyUser = modifyUser || wbsItem.modifyUser
    hasEditAuth.value =
      source === 'SMARTLINK' || auth === 'all' || modifyUser === activeUser?.value?.name
    editMode.value = hasEditAuth.value
    loadTableData(true)
    bindTableEvent()
  }
})

const loadTableData = async (isInit?: boolean) => {
  const rules = await getWbsRules(wbsId.value)
  const modifiedRules = listToTree(rules)
  expandedRowKeys.value = rules.map((item) => item.id)

  tableData.value = modifiedRules
  nextTick(async () => {
    if (rules.length === 0 && isInit && editMode) {
      const params = {
        pid: '0',
        wbsId: wbsId.value,
        wbsCode: wbsItem.wbsCode,
        wbsName: wbsItem.wbsName,
        wbsLv: '0',
        detail: '',
        modifyUser: activeUser.value.name
      }
      await addWbsRuleItem(params)
      loadTableData()
    }
  })
}
const openUpload = () => {
  uploadVisible.value = true
}

const tableHeight = computed(() => {
  const contentH = window.innerHeight
  const h = editMode.value ? 240 : 184
  const pageH = contentH - h
  return `${pageH}`
})

const exportRules = async () => {
  const columns = [
    { header: 'WBS分解编码', key: 'wbsCode' },
    { header: '层级', key: 'wbsLv' },
    { header: '名称', key: 'wbsName' },
    { header: '描述', key: 'detail' }
  ]
  const file = await exportExcel(columns, treeToList(tableData.value))
  const url = URL.createObjectURL(new Blob([file]))

  const aLink = document.createElement('a')
  aLink.setAttribute('download', wbsItem.wbsName + '.xlsx')
  aLink.setAttribute('href', url)
  document.body.appendChild(aLink)
  aLink.click()
  document.body.removeChild(aLink)
  URL.revokeObjectURL(url)
}

const deleteRule = async (row: rule) => {
  const ids = treeToList([row]).map((item: rule) => item.id)
  const res = await deleteWbsRuleById(ids)
  if (res) {
    const parentNode = findParentNode(tableData.value, row)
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
      (item) => item.wbsName && item.wbsCode
    )
    const code = copyRows.value?.wbsCode as string
    const targetRowCode = currentRow.value.wbsCode
    const params = []
    for (const item of rows) {
      if (item.wbsCode.startsWith(code)) {
        const [p, subFix] = item.wbsCode.split(code)
        const param = {
          detail: '',
          wbsCode: targetRowCode + subFix,
          wbsId: wbsId.value,
          wbsLv: Number(currentRow.value.wbsLv) + 1,
          wbsName: item.wbsName,
          modifyUser: activeUser?.value?.name,
          pid: currentRow.value.id
        }
        params.push(param)
      }
    }
    console.log(params)
    const res = await addWbsRuleItems(params)
    if (res) {
      for (const param of params) {
        currentRow.value.children.push(param)
      }
    }
  }
}

const reorder = async () => {
  const res = await sortWbs(wbsId.value)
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
    const wbsCode = preFix + countStr
    currentRow.value.children.push({
      wbsCode,
      wbsName: '',
      wbsLv: Number(currentRow.value.wbsLv) + 1,
      detail: '',
      wbsStatus: 0,
      pid: currentRow.value.id,
      wbsId: ''
    })
  }
}

const batchAddItem = (formData) => {
  const { count, step } = formData
  if (currentRow.value?.id) {
    const code = currentRow.value.wbsCode
    const endCodeNum = extractNumber(code)
    const len = endCodeNum.length
    const preFix = len ? code.slice(0, code.length - len) : code
    const targetNode = findParentNode(tableData.value, currentRow.value)
    for (let i = 0; i < count; i++) {
      const countStr = endCodeNum.length
        ? formatString(Number(endCodeNum) + (i + 1) * step, endCodeNum)
        : `${(i + 1) * step}`
      const wbsCode = preFix + countStr
      targetNode.children.push({
        wbsCode,
        wbsName: '',
        wbsLv: currentRow.value.wbsLv,
        detail: '',
        wbsStatus: 0,
        pid: targetNode.id,
        wbsId: ''
      })
    }
  } else {
    const code = tableData.value[tableData.value.length - 1]?.wbsCode
    const endCodeNum = extractNumber(code)
    const preFix = endCodeNum.length ? code.split(endCodeNum)[0] : code
    for (let i = 0; i < count; i++) {
      const countStr = endCodeNum.length
        ? formatString(Number(endCodeNum) + (i + 1) * step, endCodeNum)
        : `${(i + 1) * step}`
      const wbsCode = preFix + countStr
      tableData.value.push({
        wbsCode,
        wbsName: '',
        wbsLv: 0,
        detail: '',
        wbsStatus: 0,
        pid: '0',
        wbsId: ''
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.wbs-content {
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
    .wbs-detaill {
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
