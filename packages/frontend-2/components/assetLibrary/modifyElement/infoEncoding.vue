<template>
  <div class="info-encoding">
    <ElRow :gutter="32" class="!mx-0">
      <ElCol :span="12">
        <CommonTitle title="基本信息" class="mb-4" />
        <ElForm
          :model="form"
          ref="formRef"
          label-width="80"
          :rules="rules"
          size="default"
        >
          <ElRow :gutter="16">
            <ElCol :span="12">
              <ElFormItem label="名称" prop="name">
                <ElInput
                  v-model="form.name"
                  placeholder="请输入名称"
                  clearable
                  maxlength="20"
                  show-word-limit
                ></ElInput>
              </ElFormItem>
            </ElCol>
            <ElCol :span="12">
              <ElFormItem label="版本" prop="version">
                <ElInput
                  v-model="form.version"
                  placeholder="请输入版本"
                  clearable
                  maxlength="10"
                  show-word-limit
                ></ElInput>
              </ElFormItem>
            </ElCol>
          </ElRow>
          <ElRow :gutter="16">
            <ElCol :span="12">
              <ElFormItem label="权限" prop="auth">
                <ElSelect
                  v-model="form.auth"
                  placeholder="选择权限"
                  clearable
                  filterable
                >
                  <ElOption
                    v-for="{ value, label } in select.auth"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
            <ElCol :span="12">
              <ElFormItem label="项目" prop="project">
                <ElSelect
                  v-model="form.project"
                  placeholder="选择项目"
                  clearable
                  filterable
                >
                  <ElOption
                    v-for="{ value, label } in select.project"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
          </ElRow>
          <ElRow :gutter="16">
            <ElCol :span="12">
              <ElFormItem label="描述" prop="description">
                <ElInput
                  v-model="form.description"
                  type="textarea"
                  placeholder="请输入描述"
                  clearable
                  maxlength="100"
                  show-word-limit
                  :rows="4"
                ></ElInput>
              </ElFormItem>
            </ElCol>
          </ElRow>
          <ElRow>
            <div class="tag-title">添加标签</div>
          </ElRow>
          <ElRow :gutter="16">
            <ElCol :span="12">
              <ElFormItem label="标签" prop="tags">
                <ElSelect
                  v-model="form.tags"
                  placeholder="选择标签"
                  clearable
                  filterable
                  multiple
                >
                  <ElOption
                    v-for="{ value, label } in select.tags"
                    :key="value"
                    :label="label"
                    :value="value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
            <ElCol :span="12">
              <ElFormItem label-width="0px">
                <ElButton type="text" icon="CirclePlus" @click="handleCreateTags">
                  创建新标签
                </ElButton>
              </ElFormItem>
            </ElCol>
          </ElRow>
        </ElForm>
      </ElCol>
      <ElCol :span="12">
        <CommonTitle title="分类编码" />
      </ElCol>
    </ElRow>
    <AssetLibraryModifyElementCreateTags
      ref="createTagsRef"
      @success="handleCreateTagSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { FetchService } from '~/lib/server/fetch/service'
const { activeUser } = useActiveUser() as any

const fetchService = new FetchService()

const formRef = ref()
const createTagsRef = ref()
const form = ref({
  name: '',
  version: 'V1',
  auth: '1',
  project: '',
  description: '',
  tags: ['标签1', '标签2']
})
const rules = ref({
  name: [{ required: true, message: '必填', trigger: 'change' }],
  auth: [{ required: true, message: '必填', trigger: 'change' }]
})
const select = ref({
  auth: [
    { label: '仅自己', value: '1' },
    { label: '所有人', value: '2' }
  ],
  project: [],
  tags: [
    { label: '标签1', value: '标签1' },
    { label: '标签2', value: '标签2' }
  ]
})

const handleCreateTags = () => {
  createTagsRef.value.handleOpen()
}

const handleCreateTagSuccess = (tagName: string) => {
  const { tags } = unref(select)
  if (tags.every((item: any) => item.label !== tagName)) {
    tags.push({
      label: tagName,
      value: tagName
    })
    form.value.tags.push(tagName)
  }
}

const handleGetProjects = async () => {
  const params = {
    userId: activeUser.value.id,
    roles: 'stream:owner'
  }
  const { code, data } = (await fetchService.get('/bff/psql/userStream', params)) as any
  if (code === 200) {
    select.value = {
      ...unref(select),
      project: data?.map((item: any) => {
        return {
          label: item.name,
          value: item.id
        }
      })
    }
  }
}

onMounted(() => {
  handleGetProjects()
})
</script>

<style scoped lang="scss">
.info-encoding {
  .tag-title {
    padding-left: 40px;
    margin-bottom: 16px;
    font-size: 14px;
    color: #182230;
    font-weight: 600;
  }
}
</style>
