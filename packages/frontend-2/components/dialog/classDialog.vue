<template>
  <ElDialog
    v-model="getVisible"
    append-to-body
    title="数据分类成组"
    width="650px"
    align-center
    @close="closeDialog"
    @open="getList"
    v-loading="loading"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="formData"
      label-width="140px"
      size="default"
      class="transition pr-4"
    >
      <el-form-item
        label="选择分组目标："
        :rules="[
          {
            required: true,
            message: '请选择分组目标',
            trigger: 'blur'
          }
        ]"
      >
        <el-select
          v-model="formData.header"
          filterable
          placeholder="请选择"
          no-match-text="暂无数据"
        >
          <el-option
            v-for="item in filterHeader"
            :key="item.prop || item.value"
            :label="item.label || item.name"
            :value="item.prop || item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="分组类型">
        <el-select
          v-model="formData.type"
          filterable
          placeholder="请选择"
          no-match-text="暂无数据"
        >
          <!-- <el-option key="1" label="按长度分组" value="1" /> -->
          <el-option key="2" label="按相同类型分组" value="2" />
          <el-option key="3" label="自定义分组" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="分组长度" v-if="formData.type === '1'">
        <el-input-number v-model="formData.groupLength" :min="1" :max="1000" />
      </el-form-item>
      <el-form-item label="数据分布" v-if="formData.type === '3'">
        <EchartGroup ref="echartGroup" :header="formDataHeader" />
      </el-form-item>
      <el-form-item label="区间段分组长度" v-if="formData.type === '3'">
        <div class="flex ml-4" v-for="(item, index) in formData.groupList" :key="index">
          <div class="w-28">
            <el-input v-model="item.start" />
          </div>
          <div class="mx-2">~</div>
          <div class="w-28">
            <el-input v-model="item.end" />
          </div>
          <div class="ml-4">
            <el-button
              v-show="formData.groupList.length > 1"
              type="danger"
              text
              @click="removeGroupItem(index)"
            >
              删除
            </el-button>
            <el-button v-show="index === 0" type="success" text @click="addGroupItem">
              新增
            </el-button>
          </div>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button size="default" @click="closeDialog">取消</el-button>
        <el-button size="default" type="primary" @click="submitForm(formRef)">
          确定
        </el-button>
      </div>
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
import type { VNode, VNodeProps } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  { visible: false }
)

interface TFormData {
  header: string
  type: string
  groupLength: number
  groupNum: number
  groupList: { start: string; end: string }[]
}
const formRef = ref<FormInstance>()
const groupItem = { start: '', end: '' }
let formData = ref({
  groupList: [{ ...groupItem }]
}) as unknown as Ref<TFormData>
let loading = ref(false)
const echartGroup = ref()

const route = useRoute()
const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void
  (e: 'classSubmit', val: any): void
}>()

const SelectValue = ref([])
const tableData = useModelTableData().value

const formDataHeader = computed(() => {
  return formData.value.header
})
const filterHeader = computed(() => {
  return tableData.filterHeader || []
})

const getVisible = computed(() => props.visible)

// 新增区间
const addGroupItem = () => {
  formData.value.groupList.push({ ...groupItem })
  console.log(formData.value.groupList)
}

// 删除区间
const removeGroupItem = (index: number) => {
  formData.value.groupList.splice(index, 1)
  console.log(formData.value.groupList)
}

// 关闭回调
const closeDialog = () => {
  emit('update:visible', false)
  loading.value = false
}

const submitForm = (formEl: FormInstance | undefined) => {
  loading.value = true
  if (!formEl) return
  formEl.validate((valid) => {
    if (valid) {
      const getSectionValue =
        formData.value.type === '3' ? echartGroup.value.getSectionValue() : {}
      console.log(formData.value)

      const data = { ...formData.value, ...getSectionValue }
      emit('classSubmit', data)
      // closeDialog()
    } else {
      console.log('error submit!')
      return false
    }
  })
}
const getList = async () => {}

defineExpose({
  closeDialog
})
</script>

<style scoped>
@import '~~/assets/css/public.css';
.treeDialog {
  :deep() {
    .el-transfer-panel {
      width: 300px;
    }
  }
}
</style>
