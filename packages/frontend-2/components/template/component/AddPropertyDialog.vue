<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      v-loading="dialog.loading"
      title="添加属性"
      class="dialog"
      width="710"
    >
      <ElRow :gutter="32">
        <ElCol :span='13' class="form-container">
          <ElForm ref="formRef" :model="form" :rules="rules" size="default" label-width="120">
            <ElFormItem label="属性名称" prop="name">
              <ElInput v-model="form.name" placeholder="输入一个名称" clearable></ElInput>
            </ElFormItem>
            <ElFormItem label="单位" prop="unit">
              <ElSelect v-model="form.units" placeholder="选择一个单位" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.units"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="描述" prop="detail">
              <ElInput v-model="form.detail" placeholder="添加一个描述" clearable></ElInput>
            </ElFormItem>
            <ElFormItem label="数据类型" prop="dataType">
              <ElSelect v-model="form.dataType" placeholder="选择数据类型" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.dataType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="专业分类" prop="type">
              <ElSelect v-model="form.type" placeholder="选择专业分类" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.type"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="参数类型" prop="parameterType">
              <ElSelect v-model="form.parameterType" placeholder="选择参数类型" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.parameterType"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="LOD" prop="lod">
              <ElSelect v-model="form.lod" placeholder="选择LOD" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.lod"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="业务参数组" prop="parameters">
              <ElSelect v-model="form.parameters" placeholder="选择业务参数组" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.parameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="Revit参数组" prop="revitParameters">
              <ElSelect v-model="form.revitParameters" placeholder="选择业务参数组" clearable filterable>
                <ElOption
                  v-for="{value,label} in select.revitParameters"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
          </ElForm>
        </ElCol>
        <ElCol :span='11'>
          <section class="category-map-container">
            <section>
              <span class="head-title">类别映射</span>
              <span class="head-extra">
                <ElSelect
                  v-model="form.category" placeholder="选择一个类别" clearable filterable class="!w-[140px]">
                  <ElOption
                    v-for="{value,label} in select.category"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
            </span>
            </section>

            <section class="mt-4 flex">
              <span class="search-title">筛选</span>
              <span class="search-category flex-1 pl-4">
                <ElSelect
                  v-model="form.category" placeholder="显示所有类别" clearable filterable>
                  <ElOption
                    v-for="{value,label} in select.category"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
            </span>
            </section>

            <section>
              <ElScrollbar>
                <section class="h-[337px] pt-2">
                  <ElCheckbox
                    v-model="checkbox.checkAll"
                    :indeterminate="checkbox.isIndeterminate"
                    size="default"
                    @change="handleCheckAllChange"
                  >
                    全选
                  </ElCheckbox>
                  <ElCheckboxGroup
                    v-model="checkbox.checked"
                    @change="handleCheckedChange"
                  >
                    <div v-for="({label,value}) in checkbox.list" :key="value">
                      <ElCheckbox :label="label" :value="value" size="default">
                        {{ label }}
                      </ElCheckbox>
                    </div>

                  </ElCheckboxGroup>
                </section>
              </ElScrollbar>
            </section>
          </section>
        </ElCol>
      </ElRow>
      <template #footer>
        <div class="dialog-footer">
          <ElButton size="default" @click="handleClose">取消</ElButton>
          <ElButton size="default" type="primary" @click="handleConfirm">创建</ElButton>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import {FetchService} from "~/lib/server/fetch/service";
import {useAppStore} from "~/lib/core/helpers/pinia";

const fetchService = new FetchService()
const appStore = useAppStore()

const select : any = appStore.dictSelect

const formRef = ref()
const dialog = ref({
  visible: false,
  loading: false
})

const form = ref({
  name: '',
  units: '',
  detail: '',
  dataType: '',
  type: '',
  parameterType: '',
  lod: '',
  parameters: '',
  revitParameters: '',
  category: ''
})
const rules = ref({
  name: [
    {required: true, message: '输入一个名称', trigger: 'change'}
  ],
  units: [
    {required: true, message: '选择一个单位', trigger: 'change'}
  ]
})

const checkbox: any = ref({
  checkAll: false,
  isIndeterminate: false,
  checked: [],
  list: [
    {label: '风管系统', value: '风管系统'},
    {label: '阵列', value: '阵列'},
    {label: '结构钢筋', value: '结构钢筋'},
    {label: '结构柱', value: '结构柱'},
    {label: '结构载荷工况', value: '结构载荷工况'},
    {label: '管道系统', value: '管道系统'},
    {label: '分析节点', value: '分析节点'},
    {label: '分析面板', value: '分析面板'},
    {label: '结构区域钢筋', value: '结构区域钢筋'},
  ],
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleConfirm = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
}

const handleCheckAllChange = (val: boolean): void => {
  const {list} = unref(checkbox)
  checkbox.value = {
    ...unref(checkbox),
    isIndeterminate: false,
    checked: val ? list.map((item: any) => item.value) : []
  }
}

const handleCheckedChange = (value: string[]) => {
  const {list} = unref(checkbox)
  const checkedCount = value.length
  checkbox.value = {
    ...unref(checkbox),
    isIndeterminate: checkedCount > 0 && checkedCount < list.length,
    checkAll: checkedCount === list.length
  }
}

/*const handleGetAllDict = async () => {
  const {success, data} = await fetchService.get('/sp/library/getAllLibrary.do') as any
  const selectDictMap: any = {
    units: 'units',
    dataType: 'dataType',
    type: 'type',
    parameterType: 'parameterType',
    lod: 'lod',
    parameters: 'parameters',
    revitParameters: 'revitParameters',
    category: 'category',
  }
  if (success) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    Object.keys(unref(select)).forEach(key => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument,@typescript-eslint/no-unsafe-return
      const targetList = [...new Set(data?.map((item: any) => item[selectDictMap[key]]))]
      const selectOption = targetList.map((item: any) => {
        return {
          value: item,
          label: item
        }
      })
      console.log(key , selectOption)
      select.value = {
        ...unref(select),
        [key]: selectOption
      }
    })
  }
}*/

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.form-container {
  .el-form {
    &-item {
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.category-map-container {
  border: 1px solid rgba(233, 233, 235, 1);
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  padding: 16px;
  position: relative;

  .head-title {
    //styleName: regular/base;
    font-family: Inter;
    font-size: 14px;
    font-weight: 400;
    line-height: 22px;
    color: rgba(0, 0, 0, 1);
  }

  .head-extra {
    position: absolute;
    top: 14px;
    right: 16px;
  }
}
</style>
