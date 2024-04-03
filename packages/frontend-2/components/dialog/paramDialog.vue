<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      custom-class="page-dialog-param"
      @open="getList"
      @close="closeDialog"
    >
      <template #header>
        <div class="page-dialog-param-title">参数属性</div>
      </template>
      <div class="page-dialog-param-container flex justify-between aligns-center">
        <div class="page-dialog-param-left">
          <div class="page-dialog-param-type relative">
            <h3>参数类型</h3>
            <ElRadioGroup v-model="paramValue" size="large" class="pl-1">
              <ElRadio label="项目参数" value="项目参数"></ElRadio>
            </ElRadioGroup>
            <p class="pl-3">
              <ElIcon style="vertical-align: middle"><QuestionFilled /></ElIcon>
              可以出现在计划中，但不能出现在标记中
            </p>
            <ElRadioGroup v-model="paramValue" size="large" class="pl-1">
              <ElRadio label="共享参数" value="共享参数"></ElRadio>
            </ElRadioGroup>
            <p class="pl-3">
              <ElIcon style="vertical-align: middle"><QuestionFilled /></ElIcon>
              可由多个项目和族共享，到处到ODBC，并显示在明细表和标记中
            </p>
            <div class="page-dialog-param-btn mt-2 text-right">
              <ElButton style="width: 100px" color="#f5f5f5">选择</ElButton>
              <ElButton style="width: 100px">导出</ElButton>
            </div>
          </div>
          <div class="page-dialog-param-type mt-2">
            <h3>参数数据</h3>
            <div>
              <ElForm
                :model="form"
                label-width="auto"
                style="max-width: 600px"
                class="mt-2 inline-block"
                label-position="left"
              >
                <ElFormItem label="名称">
                  <ElInput v-model="form.name" style="width: 240px; height: 30px" />
                </ElFormItem>
                <ElFormItem label="专业">
                  <ElSelect
                    v-model="form.major"
                    placeholder="请选择"
                    style="width: 240px"
                    size="default"
                  >
                    <ElOption label="aaa" value="aaa" />
                    <ElOption label="bbb" value="bbb" />
                  </ElSelect>
                </ElFormItem>
                <ElFormItem label="参数类型">
                  <ElSelect
                    v-model="form.params"
                    placeholder="请选择"
                    style="width: 240px"
                    size="default"
                  >
                    <ElOption label="aaa" value="aaa" />
                    <ElOption label="bbb" value="bbb" />
                  </ElSelect>
                </ElFormItem>
                <ElFormItem label="下方的参数组">
                  <ElSelect
                    v-model="form.group"
                    placeholder="请选择"
                    style="width: 240px"
                    size="default"
                  >
                    <ElOption label="aaa" value="aaa" />
                    <ElOption label="bbb" value="bbb" />
                  </ElSelect>
                </ElFormItem>
              </ElForm>
              <div class="inline-block pl-5">
                <div>
                  <ElRadioGroup v-model="paramType" size="large" class="pl-1">
                    <ElRadio label="Type" value="Type"></ElRadio>
                  </ElRadioGroup>
                  <span class="pl-2">类型参数</span>
                  <br />
                  <ElRadioGroup v-model="paramType" size="large" class="pl-1">
                    <ElRadio label="Instance" value="Instance"></ElRadio>
                  </ElRadioGroup>
                  <span class="pl-2">实例</span>
                </div>
                <div class="page-dialog-param-text mt-5">
                  <ElRadioGroup v-model="paramGroup" size="large" class="pl-1">
                    <ElRadio
                      label="值会按组类型对齐"
                      value="值会按组类型对齐"
                      :title="'值会按组类型对齐'"
                    ></ElRadio>
                  </ElRadioGroup>
                  <br />
                  <ElRadioGroup v-model="paramGroup" size="large" class="pl-1">
                    <ElRadio
                      label="值会因组实例而异"
                      value="值会因组实例而异"
                      :title="'值会因组实例而异啊啊啊啊啊啊啊啊啊啊'"
                    ></ElRadio>
                  </ElRadioGroup>
                </div>
              </div>
            </div>
            <h4>工具提示描述：</h4>
            <p>“没有工具提示说明。编辑此参数以编写自定义工具提示。”</p>
          </div>
        </div>
        <div v-if="paramDialogId" class="page-dialog-param-right ml-3">
          <div class="page-dialog-param-type h-full">
            <h3>分类</h3>
            <div class="mt-2">
              <span class="mr-2">筛选列表</span>
              <ElSelect
                v-model="filterList"
                placeholder="显示所有"
                size="small"
                style="width: 120px"
              >
                <ElOption label="aaa" value="bbb" />
              </ElSelect>
            </div>
            <div class="cursor-pointer mt-2 flex items-center" @click="handleHideAll">
              <div
                class="page-dialog-param-radio inline-flex justify-center items-center"
              >
                <div :class="{ 'page-dialog-param-radio-checked': hideAll }"></div>
              </div>
              <span class="pl-1">隐藏未选中类别</span>
            </div>
            <div class="page-dialog-param-checkbox mt-2 overflow-y-scroll px-5 py-3">
              <ElCheckboxGroup v-model="checkList">
                <div
                  v-for="(item, index) in options"
                  :key="index"
                  class="border-l border-dashed h-8 flex items-center"
                  style="border-color: #9d9d9d"
                >
                  <div
                    class="inline-block w-3 border-t border-dashed align-middle"
                    style="border-color: #9d9d9d"
                  ></div>
                  <ElCheckbox
                    :label="item.label"
                    :value="item.value"
                    style="border-color: #9d9d9d; color: #000"
                  />
                </div>
              </ElCheckboxGroup>
            </div>
            <div class="pt-1 flex justify-around items-center">
              <ElButton style="width: 110px; height: 30px" @click="chooseAllOption">
                全选
              </ElButton>
              <ElButton style="width: 110px; height: 30px" @click="notChooseAllOption">
                全不选
              </ElButton>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-3 text-right">
        <ElButton style="width: 150px; height: 30px">取消</ElButton>
        <ElButton type="primary" style="width: 150px; height: 30px">确认</ElButton>
      </div>
    </ElDialog>
  </ClientOnly>
</template>
<script setup lang="ts">
import '~/assets/css/dialog/param.scss'

const props = withDefaults(
  defineProps<{
    paramVisible: boolean
    id: string
  }>(),
  { paramVisible: false, id: '' }
)

const emit = defineEmits<{
  (e: 'update:paramVisible', val: boolean): void
}>()

interface Option {
  label: string
  value: string
}

const checkboxOption: Option[] = [
  { label: 'Air System', value: 'Air System' },
  { label: 'Air Terminals', value: 'Air Terminals' },
  { label: 'Analytical Beams', value: 'Analytical Beams' },
  { label: 'Analytical Braces', value: 'Analytical Braces' },
  { label: 'Analytical Columns', value: 'Analytical Columns' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' },
  { label: 'Analytical Floors', value: 'Analytical Floors' }
]

const loading = ref<boolean>(false)
const paramValue = ref<string>('项目参数')
const paramType = ref<string>('Type')
const paramGroup = ref<string>('值会按组类型对齐')
const filterList = ref<string>('')
const hideAll = ref<boolean>(false)
const checkList = ref<string[]>([])
const options = ref<Option[]>([])

watch(hideAll, (newVal) => {
  if (newVal === true) {
    options.value = checkboxOption.filter((item) =>
      checkList.value.includes(item.label)
    )
  } else {
    options.value = checkboxOption
  }
})

const paramDialogId = useState('paramDialogId')

const form = ref({
  name: '',
  major: '',
  params: '',
  group: ''
})

// 关闭回调
const closeDialog = () => {
  emit('update:paramVisible', false)
  loading.value = false
}

const handleHideAll = () => {
  hideAll.value = !hideAll.value
}

const chooseAllOption = () => {
  checkList.value = checkboxOption.map(({ label }) => {
    return label
  })
}

const notChooseAllOption = () => {
  checkList.value = []
}

const getVisible = computed(() => props.paramVisible)

const getList = async () => {}

onMounted(() => {
  options.value = checkboxOption
})

defineExpose({
  closeDialog
})
</script>
