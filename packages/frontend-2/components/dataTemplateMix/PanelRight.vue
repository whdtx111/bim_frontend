<template>
  <div class="panel-right">
    <section class="header">
      <div class="header-left">
        <div class="template-info">
          <svg class="icon svg-icon pr-2" aria-hidden="true">
            <use xlink:href="#icon-shujubiao"></use>
          </svg>
          <span class="name">{{ currentTreeNodeData.name }}</span>
          <ElTag color="primary">{{ currentTreeNodeData.version }}</ElTag>
        </div>
        <div v-if="tabs.active" class="template-type">
          <ElDivider direction="vertical" />
          <ElTabs v-model="tabs.active">
            <ElTabPane
              v-for="{ name, label } in tabs.list"
              :key="name"
              :name="name"
              :label="label"
            ></ElTabPane>
          </ElTabs>
        </div>
      </div>
      <div class="header-right">
        <div class="toolbar">
          <span class="icon-title" @click="handleSync">
            <i class="iconfont icon-tongbu icon"></i>
            <span class="pl-1 title">同步至模型</span>
          </span>
          <span class="icon-title" @click="handleImport">
            <i class="iconfont icon-wenjian-daoru icon"></i>
            <span class="pl-1 title">导入</span>
          </span>
          <span class="icon-title" @click="handleDownload">
            <i class="iconfont icon-download-cloud icon"></i>
            <span class="pl-1 title">下载</span>
          </span>
          <span class="icon-title" @click="handleViewHistory">
            <ElIcon class="icon">
              <Clock />
            </ElIcon>
            <span class="pl-1 title">版本历史</span>
          </span>
          <span class="icon-title" @click="handleCopyUrl">
            <i class="iconfont icon-fenxiang-m icon"></i>
            <span class="pl-1 title">分享</span>
          </span>
        </div>
        <div class="operate">
          <ElDivider direction="vertical"></ElDivider>
          <!--          :disabled="isEmpty(getTableUpdateRecords)"-->
          <ElButton
            size="default"
            :loading="loading.save"
            :disabled="isEmpty(getTableUpdateRecords)"
            @click="handleSave('')"
          >
            {{ loading.save ? '保存中...' : '保存版本' }}
          </ElButton>
          <ElButton
            type="primary"
            size="default"
            :loading="loading.publish"
            @click="handlePublish"
          >
            {{ loading.publish ? '发布中...' : '发布' }}
          </ElButton>
        </div>
      </div>
    </section>
    <section class="content history-container">
      <!--bom类型-->
      <template v-if="isBomType">
        <!--数据交换模板-->
        <template v-if="['template', ''].includes(tabs.active)">
          <DataTemplateMixComponentsBomTemplateInfo
            @cell-area-paste="handleCellAreaPaste"
          />
        </template>
        <!--楼栋楼层结构-->
        <template v-else-if="['floor'].includes(tabs.active)">
          <DataTemplateMixComponentsBomInfo
            :tree-title="getTreeTitle"
            v-bind="$attrs"
          />
        </template>
      </template>
      <!--自定义模板-->
      <template v-else-if="isCustomType">
        <DataTemplateMixComponentsCustomInfo />
      </template>
      <DataTemplateMixComponentsVersionHistory ref="versionHistoryRef" />
    </section>
    <DataTemplateMixComponentsSyncDataToRevit ref="syncDataToRevitRef" />
    <DataTemplateMixComponentsImportDataToRevit ref="importDataToRevitRef" />
  </div>
</template>

<script lang="ts" setup>
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { ElNotification } from 'element-plus'
import { Clock } from '@element-plus/icons-vue'
import { useClipboard } from '@vueuse/core'
import { emit } from '~/lib/common/helpers/emitter'
import { intersectionBy, isEmpty, omit } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const fetchService = new FetchService()

const dataTemplateMixStore = useDataTemplateMixStore()

const {
  templateTree,
  bomTable,
  isBomType,
  isCustomType,
  customTable,
  currentTableData,
  currentTableColumn,
  currentTreeNodeData
} = storeToRefs(dataTemplateMixStore)

const syncDataToRevitRef = ref()
const importDataToRevitRef = ref()
const versionHistoryRef = ref()

const loading = ref({
  save: false,
  publish: false
})

const tabs: any = ref({
  active: '',
  list: []
})

// eslint-disable-next-line @typescript-eslint/no-unsafe-return
watch(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  () => currentTreeNodeData.value,
  (data) => {
    const { typeMap } = unref(templateTree)
    if (typeMap?.[data.type] === '1') {
      //wbs类型
      tabs.value = {
        active: 'template',
        list: [
          { label: '数据交换模板', name: 'template' },
          { label: '工程分解结构', name: 'wbs' }
        ]
      }
    }
    if (typeMap[data.type] === '2') {
      //bom类型 => 生产制造bom
      tabs.value = {
        active: 'template',
        list: [
          { label: '数据交换模板', name: 'template' },
          { label: '楼栋楼层结构', name: 'floor' }
        ]
      }
    }
    if (typeMap[data.type] === '3') {
      //bom类型 => 现场安装bom
      tabs.value = {
        active: 'template',
        list: [{ label: '数据交换模板', name: 'template' }]
      }
    }
    if (typeMap[data.type] === '4') {
      //自定义模板
      tabs.value = {
        active: '',
        list: []
      }
    }
  },
  { immediate: true }
)

const getTableUpdateRecords = computed(() => {
  const bomTableRef = bomTable.value.ref
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return bomTableRef?.getUpdateRecords?.() ?? []
})

const getTreeTitle = computed(() => {
  const { active, list } = unref(tabs)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return list.find((item: any) => item.name === active)?.label
})

const handleSync = () => {
  syncDataToRevitRef.value.handleOpen()
}

const handleImport = () => {
  importDataToRevitRef.value.handleOpen()
}

const handleDownload = () => {
  const tableRef = bomTable.value.ref
  tableRef?.exportData({
    type: 'xlsx'
  })
}
const handleViewHistory = () => {
  versionHistoryRef.value.handleOpen()
}

const handleCopyUrl = () => {
  const { copy } = useClipboard({ legacy: true })
  const url = new URL(window.location.href).toString()
  copy(url)
  ElMessage({
    message: '分享链接已复制，即可一键粘贴分享',
    type: 'success'
  })
}

const handleCellAreaPaste = (pastArea) => {
  // debugger
}

const handleGetEditRowFields = () => {
  const updateRecords = getTableUpdateRecords.value
  let dataClone = []
  if (isBomType.value) {
    dataClone = bomTable.value.dataClone
  }
  if (isCustomType.value) {
    dataClone = customTable.value.dataClone
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const intersectionRecords = intersectionBy(dataClone, updateRecords, 'elementId')
  return intersectionRecords.map((intersectionRecord: any) => {
    const { elementId } = intersectionRecord
    const resultItem = {
      elementId,
      updateFieldsObj: {}
    }
    const updateRecordItem = updateRecords.find(
      (updateRecord: any) => updateRecord.elementId === elementId
    )
    for (const updateRecordItemKey in omit(updateRecordItem, [
      '_X_ROW_KEY',
      '_X_ROW_CHILDREN'
    ])) {
      if (
        // eslint-disable-next-line no-prototype-builtins
        updateRecordItem[updateRecordItemKey] !==
        intersectionRecord[updateRecordItemKey]
      ) {
        resultItem.updateFieldsObj = {
          ...resultItem.updateFieldsObj,
          [updateRecordItemKey]: updateRecordItem[updateRecordItemKey]
        }
      }
    }
    return resultItem
  })
}

const handleValidateCommit = async () => {
  //bom类型不校验
  if (isBomType.value) {
    return true
  }
  //获取所有属性 给表头对比
  const currentBindPartProperties =
    (await dataTemplateMixStore.getPartProperties()) as any
  templateTree.value = {
    ...unref(templateTree.value),
    currentBindPartProperties
  }
  const notExistColumnList = currentTableColumn.value.filter(
    (item: any) => !item.isExistInProperty
  )
  if (notExistColumnList.length > 0) {
    let notExistColumnStr = ''
    notExistColumnList.forEach((item: any) => {
      notExistColumnStr += ` 【${item.title}】 `
    })
    const message = `
              <div>
                <span>该模板</span>
                <span>${notExistColumnStr}</span>
                <span>不存在于模型属性和用户字典属性中，请校对模型属性或在用户属性中添加。否则模板数据表将无法发布与同步至模型!</span>
              </div>
                    `
    ElNotification.warning({
      dangerouslyUseHTMLString: true,
      title: '属性数据缺失',
      message
    })
    return false
  }
  return true
}

const handleSave = async (message: string) => {
  // const validate = await handleValidateCommit()
  const data = handleGetEditRowFields()
  const { id: streamId, modelId: branchId } = useRoute().params
  const params = {
    templateId: currentTreeNodeData.value.id,
    streamId,
    branchId,
    data
  }
  try {
    loading.value = {
      ...unref(loading),
      save: true
    }
    const url = `/sp/templateUpdate/save.do`
    const { success, msg } = (await fetchService.post(url, params)) as any
    if (success) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.success(message || '操作成功')
      await bomTable.value.ref.clearEdit()
      await dataTemplateMixStore.getTemplateTree()
      await dataTemplateMixStore.getTableData()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    loading.value = {
      ...unref(loading),
      save: false
    }
  }
}

const handlePublish = () => {
  ElMessageBox.confirm(
    '发布数据模板将保存当前版本，并向其他系统推送数据，请确定数据发布需求和数据是否正确',
    '是否确认发布数据模板?',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      draggable: true,
      buttonSize: 'default'
    }
  ).then(async () => {
    try {
      loading.value = {
        ...unref(loading),
        publish: true
      }
      const validate = await handleValidateCommit()
      if (validate) {
        if (getTableUpdateRecords.value.length) {
          await handleSave('保存成功。正在同步，请稍后...')
        }
        const url = `/bff/psql/syncToPCMes`
        const { id: streamId, modelId: branchId } = useRoute().params
        const params = {
          templateId: currentTreeNodeData.value.id,
          streamId,
          branchId,
          projectCode: 'GT001'
        }
        const { success, message, msg } = (await fetchService.post(url, params)) as any
        if (success) {
          ElMessage.success('同步成功')
        } else {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          ElMessage.error(message || msg)
        }
      }
    } finally {
      loading.value = {
        ...unref(loading),
        publish: false
      }
    }
  })
}

const handleListener = () => {
  emit.on('show-import-dialog', () => handleImport())
}

onMounted(() => {
  handleListener()
})
</script>

<style scoped lang="scss">
.panel-right {
  width: 100%;
  height: 100%;
  .header {
    height: 56px;
    border-bottom: 1px solid #d0d5dd;
    background-color: #fff;
    padding: 0 16px;
    display: flex;
    justify-content: space-between;
    &-left {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: inherit;
      .template-info {
        height: inherit;
        display: flex;
        align-items: center;
        gap: 8px;
        .svg-icon {
          font-size: 34px;
        }
        .name {
          font-size: 20px;
          font-weight: 700;
        }
      }
      .template-type {
        height: inherit;
        display: flex;
        align-items: center;
        .el-divider {
          height: 30px;
          border-left: 1px solid #d0d5dd;
          margin: 0 20px 0 14px;
        }
        :deep .el-tabs {
          &__header {
            margin-bottom: 0;
          }
          &__item {
            font-size: 16px;
            height: 56px;
          }
          &__active-bar {
            height: 3px;
          }
        }
      }
    }
    &-right {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: inherit;
      .toolbar {
        display: flex;
        align-items: center;
        gap: 14px;
        .icon-title {
          cursor: pointer;
          color: #475467;
          display: flex;
          align-items: center;
          &:hover {
            color: var(--el-color-primary);
          }
          .icon {
            font-size: 20px;
            display: inline-flex;
            align-items: center;
          }
          .title {
            font-size: 14px;
            font-weight: 500;
          }
        }
      }
      .operate {
        .el-divider {
          height: 30px;
          border-left: 1px solid #d0d5dd;
          margin: 0 20px 0 14px;
        }
      }
    }
  }
  .content {
    height: calc(100% - 56px);
    position: relative;
    :deep > .el-overlay {
      position: absolute;
    }
  }
}
</style>
