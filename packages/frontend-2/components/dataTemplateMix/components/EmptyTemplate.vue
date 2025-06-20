<template>
  <ElEmpty>
    <template #image>
      <img src="~~/assets/images/template-empty.png" alt="" />
    </template>
    <template #description>
      <span class="no-data">
        <span>选择数据交换模板或</span>
        <DataTemplateMixComponentsDropdownTemplateType
          class="group"
          :teleported="false"
          @command="handleCreateTemplate"
        >
          <ElButton link type="primary" class="!p-0">
            <span>新建模板</span>
            <ElIcon
              class="transform transition-transform duration-500 group-hover:rotate-180"
            >
              <ArrowDownBold />
            </ElIcon>
          </ElButton>
        </DataTemplateMixComponentsDropdownTemplateType>
      </span>
    </template>
  </ElEmpty>
  <CreateTemplate
    ref="createTemplateRef"
    :template-type="createTemplate.templateType"
  />
</template>

<script lang="ts" setup>
import { ArrowDownBold } from '@element-plus/icons-vue'
import CreateTemplate from './CreateTemplate.vue'

const createTemplateRef = ref()

const createTemplate = ref({
  templateType: ''
})

const handleCreateTemplate = (templateType: string) => {
  createTemplate.value = {
    ...unref(createTemplate),
    templateType
  }
  createTemplateRef.value.handleOpen()
}
</script>

<style scoped lang="scss">
.no-data {
  display: flex;
  align-items: center;
  gap: 2px;
  * {
    color: #667085;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
    box-shadow: none;
    :deep .el-button {
      * {
        color: var(--el-color-primary);
        font-weight: 600;
      }
      &:focus-visible {
        outline: none;
      }
    }
  }
}
</style>
