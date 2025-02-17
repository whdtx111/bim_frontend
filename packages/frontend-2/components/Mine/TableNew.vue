<template>
  <div class="page-table h-full p-3">
    <div v-if="showTable" class="h-full page-table-container">
      <div class="page-table-setting">
        <MineComponentToolBar
          v-model:active-row="activeRow"
          v-model:show-column-filter="showColumnFilter"
          :data="buttonClass ? data : tableData.tableList"
          @class="handleClass"
        />
      </div>
      <div class="page-table-content table w-full h-full">
        <MineComponentCellEditTable
          v-if="!buttonClass"
          v-model:active-row="activeRow"
          v-model:active-column="activeColumn"
          v-model:show-column-filter="showColumnFilter"
          v-model:data="tableData.tableList"
          :columns="tableData.filterHeader"
          @row-click="handleRowClick"
        >
          <template v-slot:empty>
            <MineComponentEmptyWbs />
          </template>
        </MineComponentCellEditTable>
        <!-- 分组列表 -->
        <MineComponentGroupList
          v-else
          v-model:active-row="activeRow"
          v-model:active-column="activeColumn"
          v-model:data="data"
          :columns="tableData.filterHeader"
          @row-click="handleRowClick"
        ></MineComponentGroupList>
      </div>
      <!--        构件详情-->
      <MineComponentElementDetail
        ref="elementDetailRef"
        from="dataTemplate"
        :model="false"
      />
    </div>
    <MineComponentEmptyWbs />

    <DialogClassDialog
      ref="dialogClass"
      v-model:visible="showClass"
      @classSubmit="classSubmit"
    />
  </div>
</template>
<script setup lang="ts">
import '~/assets/css/popper/table.scss'
import { onSort } from '~~/lib/common/helpers/utils'
import { FetchService } from '~~/lib/server/fetch/service'
import { emit, MessageType } from '~~/lib/common/helpers/emitter'

const fetchService = new FetchService()

const elementDetailRef = ref()

const showClass = ref<boolean>(false)
const buttonClass = ref<boolean>(false)
const data = ref<any>()
const shrinkList = ref<any>()

// 被选中的行数
const activeRow = ref<number>(-1)
// 被选中的列数
const activeColumn = ref<number>(-1)

const dialogClass = ref()

const showColumnFilter = ref<boolean>(false)

const tableData = useModelTableData().value

const showTable = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return tableData.filterHeader.length > 3
})

emit.on(MessageType.REFRESH_TEMPLATE_TABLE, () => {
  tableData.tableList = []
})

// 打开关闭分组
const shrinkClick = (item: any) => {
  shrinkList.value[item.id] = !shrinkList.value[item.id]
}

// 分类成组
const handleClass = () => {
  // 当取消选中, 还原数据
  if (buttonClass.value) {
    data.value = tableData.tableList
    showClass.value = false
    buttonClass.value = false
    // 取消时重置选中
    shrinkList.value = []
  } else {
    showClass.value = true
  }
  // 重置勾选
  // rightButtonIds.value = []
}

// 分类成组确认
const classSubmit = (val: any) => {
  console.log('data:', val)
  const { header, type, groupLength, startValue, endValue, groupNum, groupList } = val
  let result: any = []
  if (!header) {
    ElMessage({
      message: '请选择分组目标',
      type: 'warning'
    })
    return
  }
  if (!type) {
    ElMessage({
      message: '请选择分组类型',
      type: 'warning'
    })
    return
  }
  // 根据header key 重新整理数据结构
  // type : 2- 按照相同值整理归纳
  const list = onSort(header, tableData.tableList)

  if (header) {
    if (type === '2') {
      const headerName = tableData.filterHeader.find((x: any) => x.prop === header).prop
      const alikeJson: any = {}
      list.forEach((item: any) => {
        if (alikeJson[item[header]]) {
          alikeJson[item[header]].push(item)
        } else {
          alikeJson[item[header]] = [item]
        }
      })
      result = Object.values(alikeJson).reduce((acc: any, curr: any) => {
        // shrinkList.value[curr.id] = false
        const titleName = `${curr[0][header]}`
        acc.push({ ...curr[0], children: curr, titleName })
        return acc
      }, [])
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      result = onSort(header, result)
    } else if (type === '3') {
      if (!groupList) {
        ElMessage({
          message: '请输入区间段分组长度',
          type: 'warning'
        })
        return
      }
      const isSome = groupList.some((item: any) => {
        return item.start === '' || item.end === ''
      })
      if (isSome) {
        ElMessage({
          message: '请正确输入区间段分组长度',
          type: 'warning'
        })
        return
      }
      const headerName = tableData.filterHeader.find((x: any) => x.prop === header).prop
      let intervals = []
      // groupList 每一个子集代表一个区间
      intervals = groupList.map((item: any) => {
        const arr = list.filter((i: any) => {
          return (
            Number(i[header]) >= Number(item.start) &&
            Number(i[header]) <= Number(item.end)
          )
        })
        if (arr.length) {
          arr[0] = { ...arr[0], numberRange: `${item.start} ~ ${item.end}` }
        }
        return arr
      })
      intervals = intervals.filter((item: any) => item && item.length > 0)
      result = Object.values(intervals).reduce((acc: any, curr: any) => {
        const titleName = `${headerName}： ${curr[0].numberRange}`
        acc.push({ ...curr[0], children: curr, titleName })
        return acc
      }, [])
    }
  }
  data.value = result
  console.log('result:', result)
  buttonClass.value = true
  dialogClass.value && dialogClass.value.closeDialog()
}

const handleRowClick = async (row: any, column: any) => {
  if (column?.property === 'elementId' && row.smartLinkFamilyId) {
    const { success, data } = (await fetchService.get(
      '/sp/elementLibrary/getElementLibraryWithFiles.do',
      { id: row.smartLinkFamilyId }
    )) as any
    if (success) {
      elementDetailRef?.value.handleOpen(data)
    }
  }
}
</script>
<style scoped lang="scss">
:deep .page-table {
  height: 100%;
  position: relative;
  &-container {
    box-shadow: 0px 0px 12px 0px #0000001f;
    .el-overlay {
      box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.12);
      transition: none;
      position: absolute;
      width: 480px;
      left: initial;
      right: 0;
      border-radius: 4px;
      margin: 12px 0;
      height: calc(100% - 24px);
      .el-drawer {
        width: 100% !important;
        transition: none;
      }
    }
  }

  &-setting {
  }

  &-content {
    height: calc(100% - 36px);
  }
}
</style>
