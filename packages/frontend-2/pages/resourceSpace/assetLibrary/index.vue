<template>
  <div class="asset-library">
    <section class="page-title mb-3">
      <span class="title">构件库</span>
      <span class="badge">{{ form.elementCardList.length }}</span>
    </section>
    <section class="page-filter">
      <div class="search">
        <i class="iconfont icon-moxingchakan icon"></i>
        <span class="pl-1">构件库</span>
        <ElSelect
          v-model="form.library"
          filterable
          clearable
          multiple
          size="default"
          class="!w-[260px] pl-2"
          @change="handleGetList"
        >
          <ElOption
            v-for="{ label, value } in select.library"
            :value="value"
            :label="label"
          ></ElOption>
        </ElSelect>
        <ElInput
          v-model="form.name"
          placeholder="搜索"
          :prefix-icon="Search"
          clearable
          size="default"
          class="!w-[320px] pl-3"
          @input="debounceSearch"
        ></ElInput>
      </div>
      <ElButton
        type="primary"
        icon="CirclePlus"
        size="default"
        @click="handleAddElement"
        v-permission="['resourceSpace:2']"
      >
        创建构件
      </ElButton>
    </section>
    <section class="page-content py-3">
      <div class="card-filter h-full flex gap-4">
        <div class="h-full w-1/4">
          <ElCard shadow="never" class="h-full">
            <template #header>
              <i class="iconfont icon-shaixuan icon"></i>
              <span class="title">筛选器</span>
            </template>
            <div class="content">
              <div class="content-item">
                <div class="my-1 title">标签</div>
                <ElSelect
                  v-model="form.tag"
                  filterable
                  clearable
                  size="default"
                  multiple
                  placeholder="请选择标签"
                  @change="handleGetList"
                >
                  <ElOption
                    v-for="{ label, value } in select.tag"
                    :value="value"
                    :label="label"
                  >
                    <PropertyTag :name="label" color="#409EFF"></PropertyTag>
                  </ElOption>
                </ElSelect>
              </div>
              <div class="content-item">
                <div class="my-1 title">LOD（细节等级）</div>
                <ElSelect
                  v-model="form.lod"
                  filterable
                  clearable
                  size="default"
                  placeholder="请选择LOD"
                  @change="handleGetList"
                >
                  <ElOption
                    v-for="{ label, value } in select.lod"
                    :value="value"
                    :label="label"
                  ></ElOption>
                </ElSelect>
              </div>
              <div class="content-item">
                <div class="my-1 title">属性集合</div>
                <ElSelect
                  v-model="form.propertyList"
                  filterable
                  clearable
                  size="default"
                  placeholder="请选择属性集合"
                  @change="handleGetList"
                >
                  <ElOption
                    v-for="{ label, value } in select.propertyList"
                    :value="value"
                    :label="label"
                  ></ElOption>
                </ElSelect>
              </div>
              <div class="content-item">
                <div class="my-1 title">软件</div>
                <ElSelect
                  v-model="form.software"
                  filterable
                  clearable
                  size="default"
                  placeholder="请选择软件"
                  @change="handleGetList"
                >
                  <ElOption
                    v-for="{ label, value } in select.software"
                    :value="value"
                    :label="label"
                  ></ElOption>
                </ElSelect>
              </div>
              <div class="content-item">
                <div class="my-1 title">同步状态</div>
                <ElSelect
                  v-model="form.status"
                  filterable
                  clearable
                  size="default"
                  placeholder="请选择状态"
                  @change="handleGetList"
                >
                  <ElOption
                    v-for="{ label, value } in select.status"
                    :value="value"
                    :label="label"
                  ></ElOption>
                </ElSelect>
              </div>
            </div>
          </ElCard>
        </div>
        <div
          class="h-full cards"
          :style="{ width: drawer.opened ? 'calc(75% - 480px - 32px)' : '75%' }"
        >
          <ElScrollbar
            view-class="flex flex-col gap-4"
            :wrap-class="{ 'empty-wrap': form.elementCardList.length === 0 }"
          >
            <template v-if="form.elementCardList.length">
              <ElCard
                v-for="item in form.elementCardList"
                :key="item.id"
                shadow="never"
              >
                <div class="cards-item">
                  <div class="cards-item-left">
                    <PreviewImage
                      v-if="item.previewImage"
                      :preview-url="item.previewImage"
                    />
                    <ElImage v-else :src="item.previewImage" class="w-full h-full">
                      <template #error>
                        <img
                          src="~~/assets/images/model-empty.png"
                          alt=""
                          class="h-[120px]"
                        />
                      </template>
                    </ElImage>
                  </div>
                  <div
                    class="cards-item-right flex-1 justify-between"
                    @click="handleRowClick(item)"
                  >
                    <div class="title">
                      <span class="title-label cursor-pointer">
                        {{ item.name }}
                      </span>
                      <MineComponentElementDetailTags :tags="item.tags" />
                      <div class="created-time">
                        <span class="label">创建时间 :</span>
                        <span class="pl-2">{{ item.createTime }}</span>
                      </div>
                      <div class="updated-time">
                        <span class="label">更新时间 :</span>
                        <span class="pl-2">{{ item.modifyTime }}</span>
                      </div>
                    </div>
                    <div class="button mx-4" v-permission="['resourceSpace:2']">
                      <ElButton
                        v-if="handleHasEdit(item)"
                        type="primary"
                        link
                        icon="Edit"
                        class="edit"
                        size="default"
                        @click.stop="handleEdit(item)"
                      >
                        编辑
                      </ElButton>
                      <ElButton
                        type="primary"
                        link
                        icon="Download"
                        class="download"
                        size="default"
                        @click.stop="handleDownload(item)"
                      >
                        下载
                      </ElButton>
                      <ElButton
                        type="danger"
                        link
                        icon="Delete"
                        class="download"
                        size="default"
                        @click.stop="handleDelete(item)"
                      >
                        删除
                      </ElButton>
                    </div>
                  </div>
                  <div class="badge" :class="[item.status === 0 ? 'no-sync' : 'sync']">
                    <span>{{ statusMap[item.status] }}</span>
                  </div>
                </div>
              </ElCard>
            </template>
            <template v-else>
              <ElEmpty description="暂无构件">
                <template #image>
                  <img
                    src="~~/assets/images/model-empty.png"
                    alt=""
                    class="h-[120px]"
                  />
                </template>
              </ElEmpty>
            </template>
          </ElScrollbar>
        </div>
        <MineComponentElementDetail
          ref="elementDetailRef"
          from="assetLibrary"
          @opened="drawer.opened = true"
          @closed="drawer.opened = false"
        />
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'

import { FetchService } from '~/lib/server/fetch/service'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useDict } from '~/lib/common/helpers/dict'
import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { debounce } from 'lodash-es'

const fetchService = new FetchService()
const { activeUser } = useActiveUser()
const appStore = useAppStore()

const { software } = useDict()
const router = useRouter()
const elementDetailRef = ref()

const statusMap: any = {
  0: '未同步',
  1: '已同步'
}

const debounceSearch = debounce(() => handleGetList())

const selectTag = computed(() => {
  const { elementCardList } = unref(form) as any
  return elementCardList
    .reduce((acc: any, cur: any) => {
      const excludeTags = cur.tags.filter((tag: string) => !acc.includes(tag))
      acc = acc.concat(excludeTags)
      return acc
    }, [])
    .map((tag: string) => {
      return {
        label: tag,
        value: tag
      }
    })
})

const propertyList = computed(() => {
  const { elementCardList } = unref(form) as any
  return elementCardList
    .reduce((acc: any, cur: any) => {
      const propertyList = cur.propertyMgt
        .map((item: any) => item['基本信息_属性变体'])
        ?.filter((item: string) => !acc.includes(item))
      acc = acc.concat([...new Set(propertyList)])
      return acc
    }, [])
    .map((tag: string) => {
      return {
        label: tag,
        value: tag
      }
    })
})

const selectStatus = computed(() => {
  const { elementCardList } = unref(form) as any
  return [...new Set(elementCardList.map((item: string) => item.status))].map(
    (status: any) => {
      return {
        label: statusMap[status],
        value: status
      }
    }
  )
})

const drawer = ref({
  opened: false
})
const form: any = ref({
  library: [],
  name: '',
  tag: [],
  lod: '',
  propertyList: '',
  software: '',
  status: '',
  elementCardList: []
})
const select = ref({
  ...appStore.dictSelect,
  library: [
    { label: '公共资源库', value: 'public' },
    { label: '私有资源库', value: 'private' }
  ],
  tag: selectTag,
  propertyList,
  software,
  status: selectStatus
})

const handleRowClick = async (row: any) => {
  const { success, data } = (await fetchService.get(
    '/sp/elementLibrary/getElementLibraryWithFiles.do',
    { id: row.id }
  )) as any
  if (success) {
    elementDetailRef?.value.handleOpen(data)
  }
}

const handleAddElement = () => {
  router.push({
    path: '/resourceSpace/assetLibrary/modifyElement'
  })
}

const handleHasEdit = (item: any) => {
  return item.auth === 'onself' ? item.modifyUser === activeUser.value.name : true
}
const handleEdit = (item: any) => {
  router.push({
    path: '/resourceSpace/assetLibrary/modifyElement',
    query: {
      id: item.id
    }
  })
}
const handleDownload = (item) => {}
const handleDelete = ({ id }) => {
  ElMessageBox.confirm('确定要删除该条记录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    draggable: true,
    buttonSize: 'default'
  }).then(async () => {
    const params = {
      id
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/elementLibrary/deleteLibrary.do',
      params
    )) as any
    if (success) {
      ElMessage.success('删除成功')
      await handleGetList()
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

const handleGetList = async () => {
  const { library, name, tag, lod, propertyList, software, status } = unref(form)
  const params = {
    library,
    name,
    tag,
    lod,
    propertyList,
    software,
    status
  }
  const { success, data } = (await fetchService.bodyPost(
    '/sp/elementLibrary/filterElementLibraryList.do',
    params
  )) as any

  if (success) {
    const {
      public: { apiOrigin }
    } = useRuntimeConfig()
    console.log('process.env', useRuntimeConfig())
    form.value = {
      ...unref(form),
      elementCardList: data.map((item: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return {
          ...item,
          // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
          previewImage: item.commitId
            ? // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
              `${apiOrigin}/preview/${item.streamId}/commits/${item.commitId}`
            : ''
        }
      })
    }
  }
}

onMounted(() => {
  handleGetList()
})
</script>

<style scoped lang="scss">
.asset-library {
  padding: 12px;
  height: 100%;
  .page-title {
    display: flex;
    align-items: center;
    gap: 10px;
    > .title {
      font-size: 24px;
      font-weight: 700;
      text-align: left;
      color: var(--text-1, #1d2129);
    }
    > .badge {
      background-color: #eaecf0;
      padding: 1px 6px 1px 6px;
      border-radius: 12px;
      font-size: 12px;
    }
  }
  .page-filter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .search {
      display: flex;
      align-items: center;
      > .icon {
        display: flex;
        align-items: center;
        font-size: 18px;
      }
    }
  }
  :deep .page-content {
    height: calc(100% - 72px);
    .card-filter {
      position: relative;
      .el-card__header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 10px;
        .icon {
          display: flex;
          align-items: center;
          font-size: 20px;
          padding-top: 2px;
        }
        .title {
          font-size: 20px;
          font-weight: 600;
        }
      }
      .content {
        display: flex;
        flex-direction: column;
        gap: 16px;
        &-item {
          .title {
            padding-left: 12px;
            position: relative;
            display: flex;
            align-items: center;
            font-size: 14px;
            &:before {
              content: '';
              position: absolute;
              width: 4px;
              height: 16px;
              background: #165dff;
              left: 0;
            }
          }
        }
      }
      .cards {
        transition: all 0.3s;
        &-item {
          display: flex;
          align-items: center;
          width: 100%;
          position: relative;
          &-left {
            width: 156px;
            height: 123px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          &-right {
            display: flex;
            margin-left: 12px;
            .title {
              display: flex;
              flex-direction: column;
              gap: 8px;
              > .title-label {
                font-weight: 600;
              }
              .created-time {
                color: #86909c;
                font-size: 14px;
                .label {
                  font-size: 14px;
                }
              }
              .updated-time {
                color: #86909c;
                font-size: 14px;
                .label {
                  font-size: 14px;
                }
              }
            }
            .button {
              display: flex;
              align-items: center;
              .download {
              }
            }
          }
          .badge {
            position: absolute;
            right: -20px;
            top: -20px;
            font-size: 14px;
            text-align: center;
            width: 80px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            padding-right: 20px;
            &.no-sync {
              color: #ff7d00;
              &:after {
                border-color: #ffe4ba #ffe4ba #ffe4ba transparent;
              }
            }
            &.sync {
              color: #00b42a;
              &:after {
                border-color: #aff0b5 #aff0b5 #aff0b5 transparent;
              }
            }
            &:after {
              content: ' ';
              position: absolute;
              top: 0;
              right: 0;
              border-width: 36px 80px 0 22px;
              border-style: solid;
              opacity: 50%;
            }
          }
        }
        .empty-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
      .el-overlay {
        position: absolute;
        background-color: transparent;
        width: 480px;
        left: initial;
        right: 0;
        border-radius: 4px;
        .el-drawer {
          width: 100% !important;
        }
      }
    }
  }
}
</style>
