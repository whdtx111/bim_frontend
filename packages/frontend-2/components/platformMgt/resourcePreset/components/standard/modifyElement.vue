<template>
  <div v-loading="step.loading" class="modify-element">
    <section class="header py-4 px-4">
      <ElPageHeader @back="handleToAssetLibrary">
        <template #title>
          <span>{{ queryId ? '编辑构件' : '创建构件' }}</span>
        </template>
      </ElPageHeader>
      <div>
        <ElButton type="primary" size="default" class="!px-6" @click="handlePublish">
          发布
        </ElButton>
      </div>
    </section>
    <section class="content px-4 mx-4 py-4">
      <div class="step">
        <ElSteps :active="step.active" finish-status="success" space="40%">
          <ElStep title="信息编码" />
          <ElStep title="上传模型文件" />
          <ElStep title="属性管理" />
        </ElSteps>
      </div>
      <div class="step-content">
        <AssetLibraryModifyElementInfoEncoding
          v-show="step.active === 0"
          ref="infoEncodingRef"
          :data="step.infoEncoding"
        />
        <ElScrollbar v-show="step.active !== 0">
          <AssetLibraryModifyElementModelFile
            v-show="step.active === 1"
            :id="queryId || step.infoEncoding.form.id"
            ref="modelFileRef"
            v-model:data="step.modelFile"
            @success="handleGetFileList"
          />
          <AssetLibraryModifyElementPropertyMgt
            v-show="step.active === 2"
            ref="propertyMgrRef"
            :data="step"
          />
        </ElScrollbar>
      </div>
    </section>
    <section class="footer">
      <ElButton
        v-if="step.active !== 0"
        size="default"
        class="!px-6"
        :type="step.active === 2 ? 'primary' : 'default'"
        @click="handlePrev"
      >
        上一步
      </ElButton>
      <ElButton
        v-if="step.active !== 2"
        type="primary"
        size="default"
        class="!px-6"
        @click="handleNext"
      >
        下一步
      </ElButton>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ElIcon, ElPageHeader } from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { cloneDeep } from 'lodash-es'
import { createModelMutation } from '~/lib/projects/graphql/mutations'
import { convertThrowIntoFetchResult } from '~/lib/common/helpers/graphql'
import { useApolloClient } from '@vue/apollo-composable'

const apollo = useApolloClient().client
const { activeUser } = useActiveUser()

const stepData: any = {
  loading: false,
  active: 0,
  modelFile: {
    fileList: []
  },
  infoEncoding: {
    form: {
      name: '',
      version: 'V1',
      auth: 'oneself',
      project: [],
      description: '',
      tags: []
    },
    codeNameParamsMapList: []
  },
  propertyMgt: {}
}

const router = useRouter()
const fetchService = new FetchService()

const modelFileRef = ref()
const infoEncodingRef = ref()
const propertyMgrRef = ref()
const step: any = ref(cloneDeep(stepData))

const props = defineProps<{
  id: string
}>()

const queryId = computed(() => {
  return props.id
})

const emits = defineEmits(['back'])

const handleToAssetLibrary = () => {
  emits('back')
}

const handlePrev = () => {
  const { active } = unref(step)
  step.value = {
    ...unref(step),
    active: active - 1
  }
}

const handleNext = async () => {
  const { active, infoEncoding } = unref(step)
  if (active === 0) {
    await infoEncodingRef.value.handleValidateForm()
    if (!infoEncoding.form.id && !queryId.value) {
      await handleCreateElement()
    }
  }
  if (active === 1) {
    if (!modelFileRef.value.handleValidateTableFile()) {
      return false
    }
  }
  step.value = {
    ...unref(step),
    active: active + 1
  }
}

const handleGetFileList = async () => {
  try {
    step.value = {
      ...unref(step),
      loading: true
    }
    const params = {
      pid: queryId.value || step.value.infoEncoding.form.id
    }
    const { success, data } = (await fetchService.get(
      '/sp/elementLibrary/getFiles.do',
      params
    )) as any
    if (success) {
      step.value.modelFile.fileList = data?.map((item: any) => {
        return {
          ...item,
          fileName: item.name.substring(0, item.name.lastIndexOf('.'))
        }
      })
    }
  } finally {
    step.value = {
      ...unref(step),
      loading: false
    }
  }
}

const handleTableDataGroupValid = (data: any) => {
  if (data.length && data.some((item: any) => !item['基本信息_属性变体'])) {
    ElMessage.warning('基本信息列表属性变体列不能为空')
    return false
  }
  if (data.length && data.some((item: any) => !item['基本信息_LOI'])) {
    ElMessage.warning('基本信息列表LOI列不能为空')
    return false
  }
  if (
    data.length &&
    [...new Set(data.map((item: any) => item['基本信息_LOI']))].length !== data.length
  ) {
    ElMessage.warning('基本信息列表lOI列不能相同')
    return false
  }
  return true
}

const handleGetRequestParams = (id: string | undefined | null = unref(queryId)) => {
  const { modelFile, infoEncoding } = unref(step)
  const {
    form: { lodNow, loiNow }
  } = infoEncoding

  const {
    table: { data: dataGroup }
  } = propertyMgrRef.value

  modelFile.fileList.forEach((item: any) => {
    item.name = `${item.fileName}.${
      item.type || item.name.match(/(?<=\.)([^.]*?)$/g)?.[0]
    }`
  })

  infoEncoding.form = {
    ...infoEncoding.form,
    modifyUser: activeUser.value.name,
    lodNow: lodNow || modelFile.fileList?.[0]?.lod,
    loiNow: loiNow || dataGroup?.[0]?.['基本信息_LOI']
  }

  if (id) {
    infoEncoding.form.id = id
  }
  return {
    modelFile,
    infoEncoding,
    propertyMgt: dataGroup
  }
}

const handleCreateElement = async () => {
  const { modelFile, infoEncoding } = unref(step)
  const params = handleGetRequestParams()
  const { success, data } = (await fetchService.post(
    '/sp/elementLibrary/addLibrary.do',
    params
  )) as any
  if (success) {
    infoEncoding.form.id = data
  }
}

const getBranchIdByName = async (name: string, projectId: string) => {
  const { data, errors } = await apollo
    .mutate({
      mutation: createModelMutation,
      variables: {
        input: {
          name,
          projectId
        }
      },
      update: (_cache, { data }) => {
        if (!data?.modelMutations?.create?.id) return
      }
    })
    .catch(convertThrowIntoFetchResult)
  return data?.modelMutations?.create
}
const handleGetFileBranchId = async () => {
  const {
    infoEncoding: {
      form: { project }
    },
    modelFile: { fileList }
  } = unref(step)
  const fileBranchList = []
  for (const streamId of project) {
    for (const fileElement of fileList) {
      const name = fileElement.id + '_' + fileElement.lod
      const result: any = await getBranchIdByName(name, streamId)
      fileBranchList.push({
        fileId: fileElement.id,
        streamId,
        branchId: result?.id
      })
    }
  }
}

const handlePublish = async () => {
  const params = handleGetRequestParams()
  if (!handleTableDataGroupValid(params.propertyMgt)) {
    return false
  }
  //给文件加入branchId
  // await handleGetFileBranchId()
  const { success, msg } = (await fetchService.post(
    '/sp/elementLibrary/updateLibrary.do',
    params
  )) as any

  if (success) {
    ElMessage.success('操作成功')
    router.push({
      path: '/resourceSpace/assetLibrary'
    })
  } else {
    ElMessage.error(msg)
  }
}

const handleGetDetailById = async () => {
  const id = unref(queryId)
  if (!id) {
    return false
  }
  const params = {
    id
  }
  const { success, data } = (await fetchService.get(
    '/sp/elementLibrary/getElementLibraryWithFiles.do',
    params
  )) as any
  const {
    name,
    version,
    auth,
    project,
    description,
    tags,
    codeNameParamsMapList,
    propertyMgt,
    files: fileList,
    loiNow,
    lodNow
  } = data ?? {}
  if (success) {
    fileList.forEach((item: any) => {
      item.fileName = item.name.substring(0, item.name.lastIndexOf('.'))
    })
    step.value = {
      ...unref(step),
      modelFile: {
        fileList
      },
      infoEncoding: {
        form: {
          name,
          version,
          auth,
          project,
          description,
          tags,
          loiNow,
          lodNow
        },
        codeNameParamsMapList
      }
    }
    propertyMgrRef.value.table.data = propertyMgt
  }
}

onMounted(() => {
  handleGetDetailById()
})
</script>

<style scoped lang="scss">
.modify-element {
  height: 100%;

  :deep .header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .el-page-header {
      &__back {
        .el-page-header__icon {
          font-size: 22px;
        }

        .el-page-header__title {
          font-size: 24px;
          font-weight: 600;
        }
      }

      .el-divider {
        display: none;
      }
    }
  }

  .content {
    background: #ffffff;
    box-shadow: 0 0 6px 0 #0000001f;
    height: calc(100% - 64px - 16px);

    :deep .step {
      padding: 16px 20% 0 25%;

      .el-step {
        &:nth-child(1) {
          .el-step__head {
            width: 94%;

            .el-step__line {
              left: 100px !important;
              width: initial;
              right: 0;
            }
          }
        }

        &:nth-child(2) {
          .el-step__head {
            width: 94%;

            .el-step__line {
              left: 124px !important;
              width: initial;
              right: 0;
            }
          }
        }

        &__main {
          position: absolute;
          top: -7px;
          left: 30px;
          white-space: nowrap;
        }
      }
    }

    .step-content {
      height: calc(100% - 64px - 16px - 25px - 16px);
    }
  }

  .footer {
    position: fixed;
    display: flex;
    width: calc(100% - 64px - 16px - 16px);
    margin-left: 16px;
    padding-right: 16px;
    justify-content: flex-end;
    bottom: 16px;
    background-color: #fff;
    height: 64px;
    align-items: center;
  }
}
</style>
