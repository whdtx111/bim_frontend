<template>
  <div class = "toolbar">
    <span class = "toolbar-item">
      <span class="edit-tool cursor-pointer">编辑工具</span>
    </span>
    <span class = "toolbar-item">
      <ElDivider direction="vertical" class = "divider"/>
    </span>
    <span class = "toolbar-item">
      <ElPopover
        placement="bottom"
        :width="140"
        trigger="click"
        popper-class="page-table-popper"
      >
      <template #reference>
        <span class="cursor-pointer">
          <i class="iconfont icon-tianjia"></i>
          <span>插入</span>
        </span>
      </template>
      <template #default>
        <ul class="page-table-menu">
          <li class="page-table-sub-menu">
            <i class="iconfont icon-charuhang"></i>
            <span>插入行</span>
            <ul class="page-table-sub-lists">
              <li class="hover:text-primary" @click="rowInsert(0)">
                在上方插入一行
              </li>
              <li class="hover:text-primary" @click="rowInsert(1)">
                在下方插入一行
              </li>
            </ul>
          </li>
        </ul>
      </template>
    </ElPopover>
    </span>
    <span class = "toolbar-item">
       <span class="flex items-center" @click="moveTop">
        <i class="iconfont icon-arrdown"></i>
        <span class="icon-jiantou-xiangshang">上移</span>
      </span>
    </span>
    <span class = "toolbar-item">
      <span class="flex items-center" @click="moveBottom">
        <i class="iconfont icon-arrup"></i>
        <span>下移</span>
      </span>
    </span>
    <span class = "toolbar-item">
      <span class="flex items-center" @click="handleShowColumnFilter">
        <i class="iconfont icon-shaixuan"></i>
        <span>筛选</span>
      </span>
    </span>
    <span class = "toolbar-item">
      <span class="flex items-center" @click="handleClass">
        <i class="iconfont icon-fenzu"></i>
        <span>分组</span>
      </span>
    </span>
  </div>
</template>

<script lang="ts" setup>
const props : any = defineProps({
  activeRow : {
    type : Number
  },
  showColumnFilter : {
    type : Boolean
  },
  data : {
    type : Array
  }
})
const emits = defineEmits(['class','update:showColumnFilter','update:activeRow'])
const tableData = useModelTableData().value
// 单元行上移一行
const moveTop = () => {
  const row = props.activeRow
  if (row > 0) {
    const tmp = props.data[row]
    // eslint-disable-next-line vue/no-mutating-props
    props.data[row] = props.data[row - 1]
    // eslint-disable-next-line vue/no-mutating-props
    props.data[row - 1] = tmp
    // eslint-disable-next-line vue/no-mutating-props
    emits('update:activeRow', row - 1)
  }
}

// 单元行下移一行
const moveBottom = () => {
  const row = props.activeRow
  if (row < props.data.length - 1 && row >= 0) {
    const tmp = props.data[row]
    // eslint-disable-next-line @typescript-eslint/restrict-plus-operands,vue/no-mutating-props
    props.data[row] = props.data[row + 1]
    // eslint-disable-next-line @typescript-eslint/restrict-plus-operands,vue/no-mutating-props
    props.data[row + 1] = tmp
    // eslint-disable-next-line vue/no-mutating-props,@typescript-eslint/restrict-plus-operands
    emits('update:activeRow', row + 1)
  }
}

// 插入一行
const rowInsert = (position = 0) => {
  const row = props.activeRow
  // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
  const newRow = row + position
  const data: { [x: string]: string } = {
    elementId: '',
    category: '',
    type: '',
  }
  tableData.filterHeader.map((item: any) => {
    data[item.prop] = ''
  })
  if (props.activeRow >= newRow) {
    // eslint-disable-next-line vue/no-mutating-props,@typescript-eslint/restrict-plus-operands
    emits('update:activeRow', props.activeRow + 1)
  }
  // eslint-disable-next-line vue/no-mutating-props
  props.data.splice(newRow, 0, data)
}

//分组

const handleClass = () => {
  emits('class')
}

const handleShowColumnFilter = () => {
  emits('update:showColumnFilter',!props.showColumnFilter)
}

</script>

<style scoped lang = "scss">
  .toolbar {
    border: 1px solid rgba(208, 213, 221, 1);
    padding: 5px 8px;
    user-select: none;
    background-color: rgba(242, 244, 247, 1);
    color : rgba(16, 24, 40, 1);
    font-size: 14px;
    font-family: PingFang SC;
    display: flex;
    align-items: center;
    gap : 10px;
    &-item{
      cursor : pointer;
      display: flex;
      &:hover{
        &:not(.edit-tool){
          *{
            color: var(--el-color-primary) !important;
          }
        }
      }
      .edit-tool{
        font-size: 16px;
        font-weight: 600;
        &:hover {
          color : rgba(16, 24, 40, 1) !important;
        }
      }
      .divider{
        border-left : 1px solid rgba(208, 213, 221, 1);
        cursor: default;
        margin : 0
      }
      i.iconfont {
        color: rgba(24, 34, 48, 1);
        margin-right: 2px;
        font-weight: bold;
      }
    }
  }
</style>
