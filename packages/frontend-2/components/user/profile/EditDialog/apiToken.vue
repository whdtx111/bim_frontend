<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unsafe-assignment -->
<template>
  <div class="flex flex-col space-y-4">
    <div class="h4 font-bold flex items-center space-x-2">
      <InformationCircleIcon class="w-6 h-6" />
      <span>开发者管理</span>
    </div>
    <div class="flex flex-col space-y-4">
      <ElCard class="box-card">
        <template #header>
          <div class="card-header">
            <span>API Token</span>
            <ElButton class="button" text @click="dialogVisible = true">
              申请Token
            </ElButton>
          </div>
        </template>
        <ElTable :data="tokens" style="width: 100%" max-height="250">
          <ElTableColumn fixed prop="name" label="名称" width="70" />
          <ElTableColumn prop="id" label="tokenid" width="100" />
          <ElTableColumn prop="scopes" label="权限" width="400" />
          <ElTableColumn fixed="right" label="操作" width="80">
            <template #default="scope">
              <ElButton
                link
                type="primary"
                size="small"
                @click.prevent="revokeApiToken(scope)"
              >
                Remove
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
        <!-- <div v-for="one in tokens" :key="one.id" class="text item">
          {{ one.id }}
        </div> -->
      </ElCard>
    </div>
  </div>
  <ElDialog v-model="dialogVisible" title="创建 API" :style="{ top: '45%' }">
    <span style="margin-bottom: 10px">
      <ElInput v-model="apiName" placeholder="请输入 API 的名称"></ElInput>
    </span>

    <span slot="footer" class="dialog-footer">
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ElButton type="primary" @click="createApiToken">确定</ElButton>
    </span>
  </ElDialog>
  <ElDialog
    v-model="resultDialogVisible"
    title="请记住您的token"
    width="480"
    :style="{ top: '45%' }"
  >
    <ElCard class="box-card">
      <ElText class="mx-1" size="large" type="danger">{{ currentApiToken }}</ElText>
    </ElCard>
    <span slot="footer" class="dialog-footer">
      <ElButton type="primary" @click="resultDialogVisible = false">确定</ElButton>
    </span>
  </ElDialog>
</template>
<script setup lang="ts">
import { gql } from '@apollo/client/core'
import { InformationCircleIcon } from '@heroicons/vue/24/outline'
import { useMutation, useQuery } from '@vue/apollo-composable'
import { graphql } from '~~/lib/common/generated/gql'
import { UserProfileEditDialogBio_UserFragment } from '~~/lib/common/generated/gql/graphql'

const dialogVisible = ref(false)
const resultDialogVisible = ref(false)
const currentApiToken = ref('')
const apiName = ref('')
interface ApiToken {
  __typename: string
  id: string
  name: string
  lastUsed: string
  lastChars: string
  createdAt: string
  scopes: string[]
}

const tokens = ref<ApiToken[]>([])

//申请token
const { mutate: createApi } = useMutation(gql`
  mutation ($token: ApiTokenCreateInput!) {
    apiTokenCreate(token: $token)
  }
`)

const { mutate: revokeApi } = useMutation(gql`
  mutation ($id: String!) {
    apiTokenRevoke(token: $id)
  }
`)

//请求用户名下的token
const getUserToken = graphql(`
  query UserApiToken {
    activeUser {
      id
      apiTokens {
        id
        name
        lastUsed
        lastChars
        createdAt
        scopes
      }
    }
  }
`)
const { result, refetch } = useQuery(getUserToken)
watch(result, (newValue) => {
  tokens.value = result.value?.activeUser.apiTokens || []
  console.log(tokens.value)
})

const createApiToken = async () => {
  if (!apiName || apiName.value === '') {
    ElMessage({
      message: '请输入一个名称',
      type: 'warning'
    })
    return
  }
  //通过接口申请token
  const res = await createApi({
    token: {
      name: apiName.value,
      scopes: [
        'profile:email',
        'users:read',
        'server:stats',
        'profile:read',
        'streams:write',
        'streams:read'
      ]
    }
  })
  if (res) {
    currentApiToken.value = res.data.apiTokenCreate
    resultDialogVisible.value = true
  }
  dialogVisible.value = false
  apiName.value = ''

  await refetch()
}

const revokeApiToken = async (scope) => {
  await revokeApi({
    id: scope.row.id
  })
  await refetch()
}
</script>
<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.dialog-footer button:first-child {
  margin-right: 5px;
}

.dialog-footer button {
  margin-top: 10px;
}
</style>
