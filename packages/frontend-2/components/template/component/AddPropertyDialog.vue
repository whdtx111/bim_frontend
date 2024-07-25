<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      v-loading="dialog.loading"
      title="添加属性"
      class="dialog"
      width = "710"
    >
      <ElRow :gutter="32">
        <ElCol :span='13' class = "form-container">
          <ElForm ref="formRef" :model="form" :rules="rules" size="default" label-width="120">
            <ElFormItem label="属性名称" prop="name">
              <ElInput v-model="form.name" placeholder="输入一个名称" clearable></ElInput>
            </ElFormItem>
            <ElFormItem label="单位" prop="unit">
              <ElSelect v-model="form.unit" placeholder="选择一个单位" clearable filterable>
                <ElOption
                  v-for="{value,label} in units"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="描述" prop="desc">
              <ElInput v-model="form.desc" placeholder="添加一个描述" clearable></ElInput>
            </ElFormItem>
            <ElFormItem label="数据类型" prop="type">
              <ElSelect v-model="form.type" placeholder="选择数据类型" clearable filterable>
                <ElOption
                  v-for="{value,label} in type"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="专业分类" prop="classify">
              <ElSelect v-model="form.classify" placeholder="选择专业分类" clearable filterable>
                <ElOption
                  v-for="{value,label} in classify"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="参数类型" prop="params">
              <ElSelect v-model="form.params" placeholder="选择专业分类" clearable filterable>
                <ElOption
                  v-for="{value,label} in params"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="业务参数组" prop="group">
              <ElSelect v-model="form.group" placeholder="选择业务参数组" clearable filterable>
                <ElOption
                  v-for="{value,label} in paramsGroup"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="Revit参数组" prop="group">
              <ElSelect v-model="form.group" placeholder="选择业务参数组" clearable filterable>
                <ElOption
                  v-for="{value,label} in paramsGroup"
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

            <section class = "mt-4 flex">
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
                <section class = "h-[286px] pt-2">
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
                      <ElCheckbox  :label="label" :value="value" size="default">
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

import { classify, params, paramsGroup, type, units } from '~/lib/common/helpers/dict'

const formRef = ref()
const dialog = ref({
  visible: false,
  loading: false
})
const form = ref({
  name: '',
  unit: '',
  desc: '',
  type: '',
  classify: '',
  params: '',
  group: '',
  category: ''
})
const rules = ref({
  name: [
    { required: true, message: '输入一个名称', trigger: 'change' }
  ],
  unit: [
    { required: true, message: '选择一个单位', trigger: 'change' }
  ]
})

const select = ref({
  category: [
    { label: 'Revit', value: 'Revit' }
  ]
})

const checkbox : any  = ref({
  checkAll : false,
  isIndeterminate : false,
  checked : [],
  list : [
    {label :'风管系统',value : '风管系统'},
    {label :'阵列',value : '阵列'},
    {label :'结构钢筋',value : '结构钢筋'},
    {label :'结构柱',value : '结构柱'},
    {label :'结构载荷工况',value : '结构载荷工况'},
    {label :'管道系统',value : '管道系统'},
    {label :'分析节点',value : '分析节点'},
    {label :'分析面板',value : '分析面板'},
    {label :'结构区域钢筋',value : '结构区域钢筋'},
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

const handleCheckAllChange = (val: boolean) : void => {
  const {list} = unref(checkbox)
  checkbox.value = {
    ...unref(checkbox),
    isIndeterminate : false,
    checked : val ? list.map((item : any)=>item.value) : []
  }
}

const handleCheckedChange = (value : string[]) => {
  const {list} = unref(checkbox)
  const checkedCount = value.length
  checkbox.value = {
    ...unref(checkbox),
    isIndeterminate : checkedCount > 0 && checkedCount < list.length,
    checkAll : checkedCount === list.length
  }
}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.form-container{
  .el-form{
    &-item{
      &:last-child{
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
