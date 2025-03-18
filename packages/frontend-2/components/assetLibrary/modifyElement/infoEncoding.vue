<template>
  <div class="info-encoding h-full">
    <ElRow :gutter="32" class="!mx-0 h-full">
      <ElCol :span="12">
        <CommonTitle title="基本信息" class="mb-4" />
        <ElForm
          :model="data.form"
          ref="formRef"
          label-width="80"
          :rules="rules"
          size="default"
        >
          <ElRow :gutter="16">
            <ElCol :span="12">
              <ElFormItem label="名称" prop="name">
                <ElInput
                  v-model="data.form.name"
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
                  v-model="data.form.version"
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
                  v-model="data.form.auth"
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
                  v-model="data.form.project"
                  placeholder="选择项目"
                  clearable
                  filterable
                  multiple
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
                  v-model="data.form.description"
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
                  v-model="data.form.tags"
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
      <ElCol :span="12" class="h-full">
        <CommonTitle title="分类编码" />
        <AssetLibraryModifyElementComponentsCategoryEncoding
          v-model:code-name-params-map-list="data.codeNameParamsMapList"
        />
      </ElCol>
    </ElRow>
    <AssetLibraryModifyElementComponentsCreateTags
      ref="createTagsRef"
      @success="handleCreateTagSuccess"
    />
  </div>
</template>

<script lang="ts" setup>
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { FetchService } from '~/lib/server/fetch/service'
import { useDict } from '~/lib/common/helpers/dict'
const { activeUser } = useActiveUser() as any

const fetchService = new FetchService()

const props: any = defineProps({
  data: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

const formRef = ref()
const createTagsRef = ref()

const rules = ref({
  name: [{ required: true, message: '必填', trigger: 'change' }],
  auth: [{ required: true, message: '必填', trigger: 'change' }],
  project: [{ required: true, message: '必填', trigger: 'change' }]
})
const select = ref({
  auth: useDict().EbsAuthList,
  project: [],
  tags: [
    { label: '建筑', value: '建筑' },
    { label: '结构', value: '结构' },
    { label: '电气', value: '电气' },
    { label: '暖通', value: '暖通' },
    { label: '给排水', value: '给排水' },
    { label: '装饰', value: '装饰' },
    { label: '场地', value: '场地' },
    { label: '交通工具', value: '交通工具' },
    { label: '路基构件', value: '路基构件' },
    { label: '路面构件', value: '路面构件' },
    { label: '桥梁构件', value: '桥梁构件' },
    { label: '隧道构件', value: '隧道构件' },
    { label: '混凝土构件', value: '混凝土构件' },
    { label: '钢结构构件', value: '钢结构构件' },
    { label: '木结构构件', value: '木结构构件' }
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
    props.data.form.tags.push(tagName)
  }
}

const handleGetProjects = async () => {
  const params = {
    userId: activeUser.value.id,
    roles: 'stream:owner,stream:contributor'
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

const handleValidateForm = async () => {
  return await formRef.value.validate()
}

onMounted(() => {
  handleGetProjects()
})

defineExpose({
  handleValidateForm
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
