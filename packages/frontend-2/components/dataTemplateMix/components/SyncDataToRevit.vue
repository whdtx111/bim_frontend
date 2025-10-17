<template>
  <ElDialog
    v-model="dialog.visible"
    v-loading="dialog.loading"
    title="同步数据"
    class="dialog sync-data-dialog"
    width="600"
    destroy-on-close
    draggable
  >
    <section class="step">
      <DataTemplateMixComponentsCreateTemplateSteps
        :active="dialog.activeStep"
        :step-list="dialog.stepList"
      />
    </section>
    <section v-show="dialog.activeStep === 0" class="prop-table">
      <div class="title">选择属性回传范围</div>
      <div class="table">
        <ElTable
          ref="tableRef"
          :data="tableData"
          class="w-full"
          max-height="400"
          show-overflow-tooltip
          @selection-change="handleSelection"
          @row-click="handleRowClick"
        >
          <ElTableColumn type="selection" align="center"></ElTableColumn>
          <ElTableColumn label="属性名称" prop="name"></ElTableColumn>
        </ElTable>
      </div>
    </section>
    <section v-show="dialog.activeStep === 1">
      <div class="dialog-img">
        <img :src="syncRevit" alt="" />
      </div>
      <div class="dialog-content">
        <div class="content-container">
          <div class="title">请前往Revit插件接收同步数据</div>
          <div class="content">
            <div>
              1、前往Revit插件接收数据，Revit将同步数据模版属性数据，并生成WBS结构树
            </div>
            <div>2、Revit插件上传模型更新模型查看器属性数据；</div>
            <div>
              <span>3、Revit插件接收/上传模型数据期间，</span>
              <span class="note">不可修改数据模版，修改数据将导致同步失败！</span>
            </div>
          </div>
        </div>
      </div>
    </section>
    <template #footer>
      <template v-if="dialog.activeStep === 0">
        <ElButton size="default" @click="handleClose">取消</ElButton>
        <ElButton size="default" type="primary" @click="handleNext">下一步</ElButton>
      </template>
      <template v-if="dialog.activeStep === 1">
        <ElButton size="default" @click="handlePrev">上一步</ElButton>
        <ElButton
          size="default"
          type="primary"
          :disabled="isEmpty(dialog.tableDataSelection)"
          @click="handleConfirm"
        >
          保存
        </ElButton>
      </template>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'
import { FetchService } from '~/lib/server/fetch/service'
import syncRevit from '~~/assets/images/sync-revit.png'
import { isEmpty } from 'lodash-es'

const dataTemplateMixStore = useDataTemplateMixStore()

const { customTable, isCustomType, currentTreeNodeData } =
  storeToRefs(dataTemplateMixStore)

const fetchService = new FetchService()

const tableRef = ref()
const dialog = ref({
  visible: false,
  loading: false,
  activeStep: 0,
  stepList: [
    { title: '选择属性', name: 'selectProp' },
    { title: '插件接收更新', name: 'revitReceive' }
  ],
  tableDataSelection: []
})

const tableData = computed(() => {
  if (isCustomType.value) {
    const { sheets } = customTable.value
    const [{ sheets: sheetTable }] = sheets
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return sheetTable.reduce((acc, cur) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      acc = acc.concat(
        cur.data.map((item: any) => {
          return {
            name: item.title
          }
        })
      )
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    }, [])
  } else {
    return []
  }
})

const handleNext = () => {
  let { activeStep } = unref(dialog)
  dialog.value = {
    ...unref(dialog),
    activeStep: ++activeStep
  }
}
const handlePrev = () => {
  let { activeStep } = unref(dialog)
  dialog.value = {
    ...unref(dialog),
    activeStep: --activeStep
  }
}

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true,
    activeStep: 0
  }
  handleGetBindPresetPropertyList()
}

const handleBindPresetProperty = async () => {
  try {
    dialog.value = {
      ...unref(dialog),
      loading: true
    }

    const { id: streamId, modelId: branchId } = useRoute().params
    const { tableDataSelection } = unref(dialog)
    const params = {
      streamId,
      branchId,
      templateId: currentTreeNodeData?.value.id,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      propList: tableDataSelection.map((item: any) => item.name)
    }
    const { success, msg } = (await fetchService.post(
      '/sp/whiteList/addByProps.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    dialog.value = {
      ...unref(dialog),
      loading: false
    }
  }
}

const handleGetBindPresetPropertyList = async () => {
  const { id: streamId, modelId: branchId } = useRoute().params
  const params = {
    streamId,
    branchId,
    templateId: currentTreeNodeData?.value.id
  }
  const { success, msg, data } = (await fetchService.get(
    '/sp/whiteList/getByTemplateId.do',
    params
  )) as any
  if (success) {
    tableData.value.forEach((row: any) => {
      // 假设通过 'name' 字段判断是否为同一行（根据实际数据结构调整）
      const isMatched = data.some((item: any) => item.name === row.name)
      if (isMatched) {
        tableRef.value?.toggleRowSelection(row, true)
      }
    })
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    ElMessage.error(msg)
  }
}

const handleConfirm = async () => {
  await handleBindPresetProperty()
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}

const handleSelection = (tableDataSelection: any) => {
  dialog.value = {
    ...unref(dialog),
    tableDataSelection
  }
}

const handleRowClick = (row: any) => {
  tableRef.value?.toggleRowSelection(row)
}

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
.sync-data-dialog {
  padding: 0;
  .el-dialog__header {
    padding: var(--el-dialog-padding-primary);
  }
  .step {
    > .step {
      display: flex;
      justify-content: center;
      .el-steps {
        width: 330px;
        .el-step {
          &:nth-child(1) {
            .el-step__line {
              left: 36% !important;
              width: 60%;
            }
            .el-step__title {
              position: absolute;
              left: 32px;
              top: -8px;
            }
          }
          &:nth-child(2) {
            .el-step__title {
              position: absolute;
              left: 32px;
              top: -8px;
              white-space: nowrap;
            }
          }
        }
      }
    }
  }
  .prop-table {
    padding: 0 1rem 1rem;
    .title {
      font-size: 14px;
      color: #667085;
      font-weight: 500;
      padding-bottom: 1rem;
    }
  }
  .dialog-content {
    background-color: #fff;
    padding: 2rem 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .content-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      .title {
        font-size: 16px;
        font-weight: 500;
        line-height: 24px;
        color: #101828;
        padding-bottom: 1rem;
      }
      .content {
        font-size: 14px;
        font-weight: 400;
        line-height: 24px;
        text-align: left;
        color: #475467;
        .note {
          color: var(--el-color-danger);
        }
      }
    }
  }
  .el-dialog__footer {
    padding: var(--el-dialog-padding-primary);
  }
}
</style>
