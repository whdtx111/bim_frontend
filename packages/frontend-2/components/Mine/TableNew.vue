<template>
  <div class="page-table h-full p-3">
    <template v-if="wbsContext.wbsId && tableData.filterHeader.length > 3">
      <div class="page-table-setting">
        <MineComponentToolBar
          v-model:active-row = "activeRow"
          v-model:show-column-filter = "showColumnFilter"
          @class = "handleClass"/>
      </div>
      <div class="page-table-content table w-full h-full">
        <MineComponentCellEditTable
          v-if="!buttonClass"
          v-model:active-row = "activeRow"
          v-model:active-column = "activeColumn"
          v-model:show-column-filter = "showColumnFilter"
          v-model:data = "tableData.tableList"
          :columns = "tableData.filterHeader"
        />
        <!-- 分组列表 -->
        <MineComponentGroupList
          v-else
          v-model:active-row = "activeRow"
          v-model:active-column = "activeColumn"
          v-model:data = "data"
          :columns = "tableData.filterHeader"
        ></MineComponentGroupList>

      </div>
    </template>
    <ElEmpty v-else class="top-[20%] relative">
      <template #image>
        <img src="~~/assets/images/template-empty.png" alt=""/>
      </template>
      <template #description>
        <span class="no-data">
          <span> 选择数据交换模板或</span>
          <ElButton text type="primary" class="!p-0" :disabled="!isCreate"
                    @click="handleTemplateCreate">创建模板</ElButton>
        </span>
      </template>
    </ElEmpty>
    <DialogClassDialog
      ref="dialogClass"
      v-model:visible="showClass"
      @classSubmit="classSubmit"
    />
    <DialogProjectDialog
      ref="projectDialog"
      v-model:projectVisible="showProjectDialog"
    />
  </div>
</template>
<script setup lang="ts">
import '~/assets/css/popper/table.scss'
import {onSort} from '~~/lib/common/helpers/utils'
import {FetchService} from '~~/lib/server/fetch/service'
import {emit, MessageType} from '~~/lib/common/helpers/emitter'
import {useAppStore} from '~~/lib/core/helpers/pinia'

const appStore = useAppStore()


const wbsContext = useWbsContext().value

const fetchService = new FetchService()


const showClass = ref<boolean>(false)
const buttonClass = ref<boolean>(false)
const data = ref<any>()
const shrinkList = ref<any>()

const showTable = ref<boolean>(false)
// 是否处于编辑状态
const isEdit = ref<boolean>(false)
// 被选中的行数
const activeRow = ref<number>(-1)
// 被选中的列数
const activeColumn = ref<number>(-1)


const dialogClass = ref()
const projectDialog = ref()


const showColumnFilter = ref<boolean>(false)
const showProjectDialog = ref<boolean>(false)

const tableData = useModelTableData().value

emit.on(MessageType.REFRESH_TEMPLATE_TABLE, () => {
  tableData.tableList = []
})


const handleDataSync = async () => {
}

const handleRelation = () => {
  showProjectDialog.value = true
}


// 打开关闭分组
const shrinkClick = (item: any) => {
  shrinkList.value[item.id] = !shrinkList.value[item.id]
}

// 分类成组
const handleClass = () => {
  debugger;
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
  const {header, type, groupLength, startValue, endValue, groupNum, groupList} = val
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
      const headerName = tableData.filterHeader.find(
        (x: any) => x.prop === header
      ).prop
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
        acc.push({...curr[0], children: curr, titleName})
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
      const headerName = tableData.filterHeader.find(
        (x: any) => x.prop === header
      ).prop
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
          arr[0] = {...arr[0], numberRange: `${item.start} ~ ${item.end}`}
        }
        return arr
      })
      intervals = intervals.filter((item: any) => item && item.length > 0)
      result = Object.values(intervals).reduce((acc: any, curr: any) => {
        const titleName = `${headerName}： ${curr[0].numberRange}`
        acc.push({...curr[0], children: curr, titleName})
        return acc
      }, [])
    }
  }
  data.value = result
  console.log('result:', result)
  buttonClass.value = true
  dialogClass.value && dialogClass.value.closeDialog()
}

const isCreate = computed(() =>
  appStore.templateSelect?.type !== 'template'
)

// 表头
/*const columns = computed(() => {
  form.value = []
  return tableData.filterHeader.map((item: any, index: number) => {
    // 每次Header改变时都重新计算form
    const {label,prop,width,minWidth,fixed} = item
    form.value[item.value] = JSON.parse(
      JSON.stringify({
        sortType: '',
        keyword: '',
        inputType: '',
        typeList: []
      })
    )

    groupList.value[item.prop] = []
    isIndeterminate.value[item.prop] = false
    checkAll.value[item.prop] = false

    return {
      label,
      key: prop,
      prop,
      minWidth,
      width,
      fixed
    }
  })
})*/

const handleTemplateCreate = () => {
  emit.emit(MessageType.TEMPLATE_CREATE)
}

</script>
<style scoped>
.page-table {
  /* min-height: 800px; */
  height: 100%;

  &-setting {

  }

  &-content {
    height: calc(100% - 36px);
  }

  .no-data {
    display: flex;
    align-items: center;
    gap: 2px;

    * {
      font-family: PingFang SC;
      font-size: 16px;
      font-weight: 400;
      line-height: 24px;
    }
  }
}
</style>
