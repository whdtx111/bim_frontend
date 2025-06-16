<template>
  <ElDialog title="字典管理" v-model="visible">
    <ElTable :data="dicData">
      <ElTableColumn prop="name" label="键" width="180">
        <template #default="scope">
          <ElInput v-model="scope.row.name"></ElInput>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="value" label="值">
        <template #default="scope">
          <ElInput v-model="scope.row.value"></ElInput>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="remark" label="备注">
        <template #default="scope">
          <ElInput v-model="scope.row.remark"></ElInput>
        </template>
      </ElTableColumn>
      <ElTableColumn label="操作">
        <template #default="scope">
          <ElButton type="primary" @click="save(scope.row)">保存</ElButton>
          <ElButton type="danger" @click="deleteItem(scope.row)">删除</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
    <ElButton type="primary" @click="add">新增</ElButton>
  </ElDialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { FetchService } from '~~/lib/server/fetch/service'
const fetchService = new FetchService()
const appStore = useAppStore()
const visible = ref(false)
const update = ref(false)
const props = defineProps({
  dicKey: {
    type: String,
    default: ''
  }
})

const open = () => {
  visible.value = true
}

const dic = computed(() => {
  return appStore.dictSelect[props.dicKey] as Array<any>
})

const pid = computed(() => {
  return appStore.dictSelect[props.dicKey][0].pid
})

const dicData = ref<Array<any>>([])

watch(
  () => dic.value,
  () => {
    dicData.value = dic.value.map((item) => {
      return {
        ...item
      }
    })
  }
)

const add = () => {
  dicData.value.push({
    pid: pid.value,
    name: '',
    value: '',
    remark: ''
  })
}

const updateDicSelect = async () => {
  await appStore.handleGetAllDict()
}

const save = async (row: any) => {
  const { id, pid, name, value, remark } = row
  const params = row.id
    ? {
        id,
        pid,
        name,
        value,
        remark
      }
    : {
        pid,
        name,
        value,
        remark
      }
  const res = (await row.id)
    ? fetchService.post('/sp/libDic/addLibDicDetailList.do', params)
    : fetchService.post('/sp/libDic/addLibDicDetail.do', params)
  if (res.success) {
    ElMessage.success('保存成功')
    update.value = true
    await updateDicSelect()
  }
}

const deleteItem = (row: any) => {}
const emit = defineEmits<{
  (e: 'close'): void
}>()
watch(
  () => visible.value,
  (val) => {
    if (!val && update.value) {
      update.value = false
      emit('close')
    }
  }
)
defineExpose({
  open
})
</script>
