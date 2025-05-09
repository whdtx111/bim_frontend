<template>
  <div class="modify">
    <section class="header">
      <div class="back">
        <ElIcon class="back-icon" @click="handleBack"><Back /></ElIcon>
        <label class="label">{{ `${form.name}` }}</label>
        <ElTag type="primary" class="ml-2">{{ form.authName }}</ElTag>
        <span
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
            icon="Position"
            type="primary"
            size="default"
            @click="handlePublish"
          >
            发布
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
          <ElButton type="primary" size="default" @click="handleCreateImport">
            <template #icon>
              <span class="el-icon iconfont icon-wenjian-daoru"></span>
            </template>
            <span>从构件库导入</span>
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
              <span>从构件库导入</span>
            </ElButton>
          </div>
          <div>
            <ElCollapse v-model="ruleList.active">
              <ElCollapseItem
                v-for="(item, index) in ruleList.data"
                :key="index"
                :title="item.typeName"
                :name="index"
                class="mb-2"
                icon="CaretRight"
              >
                <template #title>
                  <div class="icon-title">
                    <span>
                      <i class="iconfont icon-moxingchakan text-lg"></i>
                      <span class="pl-1">{{ item.typeName }}</span>
                    </span>
                    <span class="flex gap-2 operate">
                      <ElIcon @click.stop="handleCopy(item)">
                        <CopyDocument />
                      </ElIcon>
                      <ElIcon @click.stop="handleDeleteCard(index)">
                        <Delete />
                      </ElIcon>
                    </span>
                  </div>
                </template>
                <section class="form">
                  <ElForm :model="ruleList" inline size="default">
                    <ElRow>
                      <ElCol :span="8">
                        <ElFormItem label="构件类型">
                          <ElInput
                            v-model="item.typeName"
                            placeholder="输入构件类型"
                            maxlength="50"
                            show-word-limit
                            clearable
                            class="!w-[280px]"
                          ></ElInput>
                        </ElFormItem>
                      </ElCol>
                      <ElCol :span="8">
                        <ElFormItem label="校验描述">
                          <ElInput
                            v-model="item.description"
                            placeholder="输入描述内容"
                            maxlength="100"
                            show-word-limit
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
                          v-model="item.validType"
                          :options="segment.options"
                          :props="segment.props"
                          size="default"
                        />
                      </ElFormItem>
                    </ElRow>
                    <ElRow class="w-full">
                      <RuleLibraryPropertyTable
                        v-if="item.validType === 'loi'"
                        :item="item"
                      />
                      <!--                      <RuleLibraryLodStepContent v-else :item="item" />-->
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
    <RuleLibraryCreate ref="createRef" />
    <RuleLibraryElementImport
      ref="elementImportRef"
      multiple
      @success="handleSuccess"
    ></RuleLibraryElementImport>
  </div>
</template>

<script lang="ts" setup>
import { ElButton, ElIcon } from 'element-plus'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { useDict } from '~/lib/common/helpers/dict'
import { FetchService } from '~/lib/server/fetch/service'
import { cloneDeep } from 'lodash-es'

const { activeUser } = useActiveUser()
const { EbsStatus, EbsAuthList, EbsSourceList } = useDict()

const fetchService = new FetchService()

const router = useRouter()

const createRef = ref()
const elementImportRef = ref()
const form = ref({
  name: '沙特部件校验',
  authName: '所有人',
  project: '沙特项目',
  statusName: '未发布',
  createUser: '张三',
  description: '/'
})

const formKeys = [
  { label: '项目', key: 'project' },
  { label: '状态', key: 'status' },
  { label: '创建人', key: 'createUser' },
  { label: '备注', key: 'description' }
]

const select = ref({
  EbsStatus,
  EbsAuthList,
  EbsSourceList,
  project: []
})

const ruleList: any = ref({
  active: [0],
  data: [
    {
      typeName: '123',
      description: '',
      validType: 'lod',
      elementItem: {}, //类型未lod时候选择的单个构件
      list: [{ name: '', validRelation: '', value: '' }]
    },
    {
      typeName: '456',
      description: '',
      validType: 'loi',
      elementItem: {}, //类型未lod时候选择的单个构件
      list: [{ name: '', validRelation: '', value: '' }]
    }
  ]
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
    select: unref(select)
  })
}

const handleCreateImport = () => {
  elementImportRef.value.handleOpen()
}

const handleSuccess = (selectedData) => {
  const selectedDataMap: any = selectedData.map((item: any) => {
    return {
      typeName: item.name,
      description: '',
      validType: 'loi',
      list: [{ name: '', validRelation: '', value: '' }]
    }
  })
  ruleList.value.data.push(...selectedDataMap)
}

const handleCreateManual = () => {
  ruleList.value.data.push({
    typeName: '',
    description: '',
    validType: 'loi',
    list: [{ name: '', validRelation: '', value: '' }]
  })
}

const handleCopy = (item: any) => {
  ruleList.value.data.push(cloneDeep(item))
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

const handlePublish = () => {}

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

onMounted(() => {
  handleGetProjects()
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
    box-shadow: 0px 0px 12px 0px #0000001f;
    .color-primary {
      color: var(--el-color-primary);
      border-color: var(--el-button-hover-border-color);
      background-color: var(--el-button-hover-bg-color);
      outline: none;
    }
    :deep .el-collapse {
      &-item {
        &__header {
          background-color: #eaecf0;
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
            .operate {
              position: absolute;
              right: 16px;
              z-index: 1000;
              .el-icon {
                :hover {
                  color: var(--el-color-primary);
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
