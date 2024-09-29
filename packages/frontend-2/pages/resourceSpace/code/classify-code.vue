<template>
  <div class="tab-content">
    <div class="table-header">
      <div class="filter-area">
        <ElForm :inline="true" :model="filterParams" class="form-inline" size="default">
          <ElButton text icon="Filter">筛选</ElButton>
          <ElDivider direction="vertical"></ElDivider>
          <ElFormItem label="属性集">
            <ElSelect
              v-model="filterParams.tag"
              placeholder="请选择"
              clearable
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
            >
              <ElOption
                v-for="{ tag, id, tagColor } in properties"
                :key="id"
                :label="tag"
                :value="tag"
              >
                <div class="option">
                  <PropertyTag
                    :name="tag"
                    :color="properties.find((p) => p.tag === tag)?.tagColor"
                  ></PropertyTag>
                  <span style="float: right">
                    <ElButton
                      icon="Edit"
                      @click.stop="EditProperties(id)"
                      type="text"
                    ></ElButton>
                  </span>
                </div>
              </ElOption>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="业务参数组">
            <ElSelect v-model="filterParams.parameters" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.parameters"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="专业分类">
            <ElSelect v-model="filterParams.type" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.type"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="类别映射">
            <ElSelect v-model="filterParams.group" placeholder="请选择" clearable>
              <ElOption
                v-for="{ value, label } in select.group"
                :key="value"
                :label="label"
                :value="value"
              />
            </ElSelect>
          </ElFormItem>
        </ElForm>
      </div>
      <div class="operation-area">
        <ElInput
          placeholder="搜索名称"
          v-model="filterParams.name"
          style="width: 120px"
          size="default"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <ElDivider direction="vertical"></ElDivider>
        <template v-if="hasSelectedRows">
          <label style="margin-right: 12px">
            {{ `已选${selectionRows.length}项` }}
          </label>
          <ElPopconfirm
            width="220"
            confirm-button-text="确认"
            cancel-button-text="取消"
            icon="InfoFilled"
            icon-color="#626AEF"
            title="是否确认删除？"
            @confirm="deleteSelected"
          >
            >
            <template #reference>
              <ElButton icon="Minus" type="danger" size="default" plain>
                批量删除
              </ElButton>
            </template>
          </ElPopconfirm>
          <ElButton icon="Edit" size="default" @click="openBatchEditParams">
            批量修改参数
          </ElButton>
          <ElButton icon="Plus" type="primary" size="default" @click="createProperties">
            创建属性集
          </ElButton>
        </template>
        <template v-else>
          <ElButton @click="exportTableData" size="default">
            <template #default>
              <i class="iconfont icon-daoru"></i>
              <span style="margin-left: 6px">导出</span>
            </template>
          </ElButton>
          <ElDropdown>
            <template #default>
              <ElButton size="default" style="margin: 0 12px">
                <template #default>
                  <i class="iconfont icon-wenjian-daoru"></i>
                  <span style="margin-left: 6px">导入</span>
                </template>
              </ElButton>
            </template>
            <template #dropdown>
              <ElDropdownMenu>
                <ElDropdownItem @click="uploadVisible = true">
                  导入Excel文件
                </ElDropdownItem>
                <ElDropdownItem>
                  <template #default>
                    <ElUpload
                      action="/wbe/sp/library/uploadrevitParametersByTxt.do"
                      :limit="1"
                      accept=".txt,"
                      :showFileList="false"
                      v-model:file-list="fileList"
                      :on-success="openUploadTxt"
                    >
                      导入共享参数文件
                    </ElUpload>
                  </template>
                </ElDropdownItem>
              </ElDropdownMenu>
            </template>
          </ElDropdown>
        </template>

        <ElButton icon="CirclePlus" type="primary" size="default" @click="newProperty">
          新增属性
        </ElButton>
      </div>
    </div>
    <div class="table-content"></div>
    <div class="table-footer"></div>
  </div>
</template>
<script setup lang="ts">
interface FilterCondition {
  source?: string
  status?: string
  auth?: string
  name?: string
}

const filterParams = reactive<FilterCondition>({
  source: '',
  status: '',
  auth: '',
  name: ''
})

watch(
  filterParams,
  (newVal) => {
    loadTableData()
  },
  { deep: true }
)

const loadTableData = () => {}

const editRow = (id: string) => {}

const copyRow = (id: string) => {}

const handleFilesChange = async (file: any) => {
  const formData = new FormData()
  formData.append('file', file.file)
  fetch('/wbe/sp/library/uploadLibrary.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
      uploadVisible.value = false
      loadTableData()
    }
  })
}

onMounted(() => {
  loadTableData()
})
</script>

<style lang="scss" scoped>
.tab-content {
}
</style>
