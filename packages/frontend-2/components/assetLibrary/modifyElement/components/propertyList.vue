<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="属性管理"
      class="dialog"
      append-to-body
      align-center
      draggable
      @close="handleClose"
    >
      <div class="header">
        <span>
          <span>共计</span>
          <span class="count">{{ table.data.length }}</span>
          <span>条属性</span>
        </span>
        <ElButton type="primary" icon="plus" size="default" @click="handlePropertyAdd">
          添加属性
        </ElButton>
      </div>
      <div class="table">
        <ElTable :data="table.data" max-height="400px">
          <ElTableColumn label="名称" prop="name" />
          <ElTableColumn label="分组" prop="type" />
          <ElTableColumn label="操作" prop="operate" width="80">
            <template #default="scope">
              <ElButton
                link
                type="danger"
                @click="handleDelete(scope)"
                :disabled="!scope.row.id"
              >
                删除
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElDialog>
    <AssetLibraryModifyElementComponentsPropertyAdd
      v-bind="$attrs"
      ref="propertyAddRef"
      @success="handleSuccess"
    />
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
const fetchService = new FetchService()

const emits = defineEmits(['success'])
const propertyAddRef = ref()
const dialog = ref({
  visible: false
})
const table = ref({
  data: []
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = (data) => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  table.value = {
    ...unref(table),
    data
  }
}

const handleDelete = ({ row: { id } }) => {
  ElMessageBox.confirm('确定要删除该条记录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(async () => {
    const params = {
      id
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/elementLibrary/deleteProperty.do',
      params
    )) as any
    if (success) {
      ElMessage.success('删除成功')
      emits('success')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleSuccess = () => {
  emits('success')
}

const handlePropertyAdd = () => {
  propertyAddRef.value.handleOpen()
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #98a2b3;
  margin-bottom: 16px;
  .count {
    color: var(--el-color-primary);
    padding: 0 2px;
  }
}
</style>
