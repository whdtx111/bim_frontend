<template>
  <div class="modify">
    <section class="header">
      <div class="back">
        <ElIcon class="back-icon" @click="handleBack"><Back /></ElIcon>
        <label class="label">{{ `${form.name}` }}</label>
        <ElTag type="primary" class="ml-2">{{ form.authName }}</ElTag>
        <span
          v-if="isEdit"
          class="icon iconfont icon-zhongmingming hover-edit ml-2"
          @click="handleEdit"
        ></span>
      </div>
      <div class="rule-detail">
        <div class="detail">
          <span v-for="item in formKeys">
            {{ `${item.label}：${form[item.key] || '/'}` }}
          </span>
        </div>
        <div class="operation">
          <ElButton
            v-if="isEdit"
            icon="Position"
            type="primary"
            size="default"
            :loading="loading"
            @click="handlePublish"
          >
            {{ loading ? '发布中...' : '发布' }}
          </ElButton>
        </div>
      </div>
    </section>
    <section class="body">
      <div
        v-if="!ruleList.data.length"
        class="w-full h-full flex justify-center items-center flex-col"
      >
        <ElEmpty description="还没有校验规则">
          <template #image>
            <img src="~~/assets/images/empty-box.png" alt="" />
          </template>
        </ElEmpty>
        <div>
          <ElButton icon="CirclePlus" size="default" @click="handleCreateManual">
            手动创建
          </ElButton>
          <ElButton type="primary" size="default" @click="handleCreateImportExcel">
            <template #icon>
              <span class="el-icon iconfont icon-wenjian-daoru"></span>
            </template>
            <span>Excel导入</span>
          </ElButton>
        </div>
      </div>
      <ElScrollbar v-else class="w-full h-full">
        <section>
          <div class="p-3">
            <ElButton
              plain
              icon="CirclePlus"
              size="default"
              class="color-primary"
              @click="handleCreateManual"
            >
              手动创建
            </ElButton>
            <ElButton
              plain
              size="default"
              class="color-primary"
              @click="handleCreateImport"
            >
              <template #icon>
                <span class="el-icon iconfont icon-wenjian-daoru"></span>
              </template>
              <span>构件库导入</span>
            </ElButton>
            <ElButton
              plain
              size="default"
              class="color-primary"
              @click="handleCreateImportExcel"
            >
              <template #icon>
                <span class="el-icon iconfont icon-wenjian-daoru"></span>
              </template>
              <span>Excel导入</span>
            </ElButton>
          </div>
          <div>
            <ElCollapse v-model="ruleList.active">
              <ElCollapseItem
                v-for="(item, index) in ruleList.data"
                :key="index"
                :title="item.name"
                :name="index"
                class="mb-2"
                icon="CaretRight"
              >
                <template #title>
                  <div class="icon-title">
                    <span class="icon-title-container">
                      <svg class="icon svg-icon" aria-hidden="true">
                        <use :xlink:href="`#${item.icon || 'icon-lei'}`"></use>
                      </svg>
                      <span class="pl-1 title">{{ item.name }}</span>
                    </span>
                    <span class="flex gap-2 operate">
                      <svg class="svg-icon" @click.stop="handleCopy(item)">
                        <use xlink:href="#icon-copy"></use>
                      </svg>
                      <svg
                        class="icon svg-icon icon-shanchu"
                        aria-hidden="true"
                        @click.stop="handleDeleteCard(index)"
                      >
                        <use xlink:href="#icon-shanchu"></use>
                      </svg>
                    </span>
                  </div>
                </template>
                <section class="form">
                  <ElForm :model="ruleList" inline size="default">
                    <ElRow>
                      <ElCol :span="8">
                        <ElFormItem label="构件类型">
                          <ElInput
                            v-model="item.name"
                            placeholder="输入构件类型"
                            maxlength="50"
                            clearable
                            class="!w-[280px]"
                            @input="handleElementTypeChange(item)"
                          ></ElInput>
                        </ElFormItem>
                      </ElCol>
                      <ElCol :span="8">
                        <ElFormItem label="校验描述">
                          <ElInput
                            v-model="item.description"
                            placeholder="输入描述内容"
                            maxlength="100"
                            clearable
                            class="!w-[280px]"
                          ></ElInput>
                        </ElFormItem>
                      </ElCol>
                    </ElRow>
                    <ElRow>
                      <ElDivider class="!m-0" />
                    </ElRow>
                    <ElRow class="my-4 segment">
                      <ElFormItem label-width="0" class="!mb-0">
                        <ElSegmented
                          v-model="item.code"
                          :options="segment.options"
                          :props="segment.props"
                          size="default"
                        />
                      </ElFormItem>
                    </ElRow>
                    <ElRow class="w-[70%]">
                      <RuleLibraryPropertyTable
                        v-if="item.code === 'loi'"
                        :parameters="item.parameters"
                      />
                      <RuleLibraryLodStepContent
                        v-else
                        :parameters-lod="item.parametersLod"
                        :select="select"
                        v-model:data="ruleList.data"
                      />
                    </ElRow>
                  </ElForm>
                </section>
              </ElCollapseItem>
            </ElCollapse>
          </div>
        </section>
        <section></section>
      </ElScrollbar>
    </section>
    <RuleLibraryCreate ref="createRef" @success="handleEditSuccess" />
    <RuleLibraryElementImport
      ref="elementImportRef"
      multiple
      @success="handleSuccess"
    ></RuleLibraryElementImport>
    <RuleLibraryExcelImport ref="excelImportRef" @success="handleImportSuccess" />
  </div>
</template>

<script lang="ts" setup>
import { ElButton, ElIcon } from 'element-plus'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { useDict } from '~/lib/common/helpers/dict'
import { FetchService } from '~/lib/server/fetch/service'
import { cloneDeep } from 'lodash-es'

const { activeUser } = useActiveUser() as any
const { EbsStatus, EbsAuthList, EbsSourceList } = useDict()

const fetchService = new FetchService()

const router = useRouter()
const route = useRoute()

const createRef = ref()
const elementImportRef = ref()
const excelImportRef = ref()

const loading = ref(false)
const form: any = ref({
  name: '',
  auth: '',
  authName: '',
  streamIds: '',
  streamIdsName: '',
  status: '',
  statusName: '',
  user: '',
  description: ''
})

const formKeys = [
  { label: '项目', key: 'streamIdsName' },
  { label: '状态', key: 'statusName' },
  { label: '创建人', key: 'user' },
  { label: '备注', key: 'description' }
]

const select = ref({
  EbsStatus,
  EbsAuthList,
  EbsSourceList,
  project: [],
  branch: [],
  file: []
})

const ruleList: any = ref({
  active: [],
  data: []
})

const segment = ref({
  options: [
    {
      value: 'loi',
      label: 'LOI校验(属性)'
    },
    {
      value: 'lod',
      label: 'LOD校验(几何)'
    }
  ],
  props: {
    label: 'label',
    value: 'value'
  }
})

const handleBack = () => {
  router.go(-1)
}

const handleEdit = () => {
  createRef.value.handleOpen({
    ...unref(form),
    select: unref(select)
  })
}

const isEdit = computed(() => {
  const { auth, createdUser } = unref(form)
  return auth === 'all' || createdUser === activeUser.value.name
})

const handleElementTypeChange = (item: any) => {
  const iconMap: any = {
    楼梯: 'icon-louti',
    板: 'icon-ban',
    柱: 'icon-zhu',
    墙: 'icon-qiang',
    梁: 'icon-liang'
  }
  const matchIcon: any = []
  for (const iconKey in iconMap) {
    if (item.name?.trim().includes(iconKey)) {
      matchIcon.push(iconMap[iconKey])
    }
  }
  if (matchIcon.length === 1) {
    item.icon = matchIcon[0]
  } else {
    item.icon = 'icon-lei'
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return item
}

const handleGetDictLabel = (
  list: Array<any>,
  value: any,
  filterField = 'value',
  mapField = 'label'
) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return Array.isArray(value)
    ? list
        .filter((item: any) => value.includes(item[filterField]))
        .map((item: any) => item[mapField])
        .join(' ，')
    : list.find((item: any) => item[filterField] === value)?.[mapField]
}

const handleCreateImport = () => {
  elementImportRef.value.handleOpen()
}

const handleCreateImportExcel = () => {
  excelImportRef.value.handleOpen()
}

const handleEditSuccess = () => {
  handleGetDetailById()
}

const handleSuccess = (selectedData: any) => {
  const selectedDataMap: any = selectedData.map((item: any) => {
    return {
      name: item.name,
      description: '',
      code: 'loi',
      parameters: [{ name: '', relation: '', value1: '', value2: '' }]
    }
  })
  ruleList.value.data.push(...selectedDataMap)
}

const handleImportSuccess = (importData) => {
  const result = importData?.map((item: any) => {
    return handleElementTypeChange({
      name: item.type,
      description: '',
      code: 'loi',
      parametersLod: [],
      elementItem: {},
      parameters: item.name.map((name: any) => {
        return {
          name,
          relation: 'IsDefined',
          value1: '/',
          value2: ''
        }
      })
    })
  })
  const { data } = unref(ruleList)
  ruleList.value.data = [...data, ...result]
}

const handleCreateManual = () => {
  const { data, active } = unref(ruleList)
  const [{ parametersLod = [] } = {}] = data
  data.push({
    name: '',
    description: '',
    code: 'loi',
    parameters: [{ name: '', relation: '', value1: '', value2: '' }],
    parametersLod: parametersLod || []
  })
  if (!active.includes(data.length - 1)) {
    active.push(data.length - 1)
  }
}

const handleCopy = (item: any) => {
  const { data, active } = unref(ruleList)
  data.push(cloneDeep(item))
  if (!active.includes(data.length - 1)) {
    active.push(data.length - 1)
  }
}

const handleDeleteCard = (index: number) => {
  ElMessageBox.confirm('确定要删除该校验项吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(() => {
    ruleList.value.data.splice(index, 1)
  })
}

const handleGetDetailById = async () => {
  const { id } = route.params
  const params = {
    id
  }
  const { success, data } = (await fetchService.get(
    '/sp/rulesLibrary/getRulesLibraryWithDetails.do',
    params
  )) as any
  if (success) {
    const {
      id,
      name,
      auth,
      rulesDetails,
      streamIds,
      status,
      user,
      description,
      createdUser
    } = data
    const { EbsAuthList, project, EbsStatus } = unref(select)
    form.value = {
      id,
      name,
      auth,
      authName: handleGetDictLabel(EbsAuthList, auth),
      streamIds,
      streamIdsName: handleGetDictLabel(project, streamIds),
      status,
      statusName: handleGetDictLabel(EbsStatus, status?.toString()),
      user,
      description,
      createdUser
    }
    ruleList.value.data = rulesDetails ?? []
  }
}

const handleGetBranchListByStreamIds = async () => {
  const { streamIds } = unref(form)
  const params = {
    streamIds
  }
  const { success, data } = (await fetchService.get(
    '/bff/psql/plugin-booms/branches',
    params
  )) as any
  if (success) {
    const branch = data.map((item: any) => {
      const { branchId, branchName, streamId, streamName } = item
      return {
        value: `${streamId}_${branchId}`,
        label: `${branchName}(${streamName})`
      }
    })
    select.value = {
      ...unref(select),
      branch
    }
  }
}

const handleValidUnique = (rulesDetails) => {
  const nameMapList = rulesDetails.map((item) => item.name)
  return nameMapList.length === [...new Set(nameMapList)].length
}

const handleValidNull = (rulesDetails) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument,@typescript-eslint/no-unsafe-return
  return rulesDetails.every((item) => !['', undefined].includes(item.name?.trim()))
}

const handlePublish = async () => {
  try {
    loading.value = true
    const { id } = unref(form)
    const { data: rulesDetails } = unref(ruleList)
    if (!handleValidUnique(rulesDetails)) {
      ElMessage.warning('构件类型名称不能重复！')
      return false
    }
    if (!handleValidNull(rulesDetails)) {
      ElMessage.warning('构件类型名称不能为空！')
      return false
    }
    const params = {
      id,
      rulesDetails
    }
    const { success, msg } = (await fetchService.post(
      '/sp/rulesLibrary/saveRulesDetails.do',
      params
    )) as any
    if (success) {
      ElMessage.success('发布成功')
      await router.push('/resourceSpace/ruleLibrary')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  } finally {
    loading.value = false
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

onMounted(async () => {
  await handleGetProjects()
  await handleGetDetailById()
  await handleGetBranchListByStreamIds()
})
</script>

<style scoped lang="scss">
.modify {
  width: 100%;
  height: 100%;
  padding: 12px;
  .header {
    .back {
      cursor: pointer;
      display: flex;
      line-height: 32px;
      align-items: center;
      &-icon {
        font-size: 24px;
        font-weight: 700;
      }
      &:hover {
        .hover-edit {
          opacity: 1;
        }
      }
      .hover-edit {
        opacity: 0;
        width: 30px;
        height: 28px;
      }
      label {
        margin-left: 8px;
        font-size: 24px;
        font-weight: 700;
        color: #1d2129;
      }
    }
    .rule-detail {
      display: flex;
      justify-content: space-between;
      margin: 12px 0 16px 0;
      .detail {
        display: flex;
        align-items: center;
        gap: 16px;
        span {
          font-size: 14px;
          font-weight: 500;
          color: #4e5969;
        }
      }
    }
  }
  .body {
    height: calc(100% - 88px);
    box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.12);
    background-color: rgba(255, 255, 255, 1);
    .color-primary {
      color: var(--el-color-primary);
      border-color: var(--el-button-hover-border-color);
      background-color: var(--el-button-hover-bg-color);
      outline: none;
    }
    :deep .el-collapse {
      &-item {
        &__header {
          background-color: rgba(249, 250, 251, 1);
          flex-direction: row-reverse;
          justify-content: flex-end;
          .icon-title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 16px;
            font-weight: 600;
            width: 100%;
            padding-right: 16px;
            position: relative;
            &-container {
              display: flex;
              align-items: center;
              .icon {
                width: 24px;
                height: 24px;
              }
              > .title {
                color: rgba(24, 34, 48, 1);
              }
            }
            .operate {
              position: absolute;
              right: 16px;
              z-index: 1000;
              .svg-icon {
                width: 20px;
                height: 20px;
                &:hover {
                  fill: var(--el-color-primary) !important;
                }
              }
            }
          }
          .el-collapse-item__arrow {
            margin: 0 16px;
            font-size: 16px;
          }
        }
        &__content {
          padding: 16px;
          .segment {
            .el-segmented {
              --el-segmented-item-selected-color: #eaecf0;
              --el-segmented-item-selected-bg-color: #fff;
              &__item {
                &.is-selected {
                  .el-segmented__item-label {
                    color: var(--el-color-primary);
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
</style>
