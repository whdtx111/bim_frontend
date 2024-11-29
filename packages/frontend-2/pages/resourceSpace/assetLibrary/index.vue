<template>
  <div class="asset-library">
    <section class="page-title mb-3">
      <span class="title">资产库</span>
      <span class="badge">136</span>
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
        ></ElInput>
      </div>
      <ElButton
        type="primary"
        icon="CirclePlus"
        size="default"
        @click="handleAddElement"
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
                  placeholder="请选择标签"
                >
                  <ElOption
                    v-for="{ label, value } in select.tag"
                    :value="value"
                    :label="label"
                  ></ElOption>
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
                  placeholder="请选择LOD"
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
                  placeholder="请选择LOD"
                >
                  <ElOption
                    v-for="{ label, value } in select.software"
                    :value="value"
                    :label="label"
                  ></ElOption>
                </ElSelect>
              </div>
              <div class="content-item">
                <div class="my-1 title">类别类型</div>
                <ElSelect
                  v-model="form.category"
                  filterable
                  clearable
                  size="default"
                  placeholder="请选择LOD"
                >
                  <ElOption
                    v-for="{ label, value } in select.category"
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
          <ElScrollbar view-class="flex flex-col gap-4">
            <ElCard
              shadow="never"
              v-for="item in form.elementCardList"
              :key="item.id"
              class="cards-item"
            >
              <div class="cards-item-left">
                <ElImage :src="item.previewImage" class="w-full h-full"></ElImage>
              </div>
              <div class="cards-item-right flex-1 justify-between">
                <div class="title">
                  <span class="title cursor-pointer" @click="handleRowClick(item)">
                    {{ item.title }}
                  </span>
                  <MineComponentElementDetailTags :tags="item.tags" />
                  <div class="created-time">
                    <span class="label">创建时间 :</span>
                    <span class="pl-2">{{ item.createdTime }}</span>
                  </div>
                  <div class="updated-time">
                    <span class="label">更新时间 :</span>
                    <span class="pl-2">{{ item.updatedTime }}</span>
                  </div>
                </div>
                <div class="button mx-4">
                  <ElButton type="text" icon="Download" class="download">下载</ElButton>
                </div>
              </div>
              <div class="badge" :class="[item.status === '0' ? 'no-sync' : 'sync']">
                <span>{{ item.status === '0' ? '未同步' : '已同步' }}</span>
              </div>
            </ElCard>
          </ElScrollbar>
        </div>
        <MineComponentElementDetail
          ref="elementDetailRef"
          @opened="drawer.opened = true"
          @closed="drawer.opened = false"
        />
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'

const router = useRouter()
const elementDetailRef = ref()

const drawer = ref({
  opened: false
})
const form = ref({
  library: [],
  name: '',
  tag: '',
  lod: '',
  propertyList: '',
  software: '',
  category: '',
  elementCardList: [
    {
      id: 1,
      previewImage: '',
      title: '水泥搅拌桩-500mm桩-混凝...',
      tags: [
        { type: 'primary', label: '混凝土预制' },
        { type: 'success', label: '节段梁' },
        { type: 'info', label: '123' },
        { type: 'warning', label: '456' }
      ],
      createdTime: '2024-11-05 16:54:32',
      updatedTime: '2024-11-05 16:54:32',
      status: '0'
    },
    {
      id: 2,
      previewImage: '',
      title: '水泥搅拌桩-500mm桩-混凝...',
      tags: [
        { type: 'primary', label: '混凝土预制' },
        { type: 'success', label: '节段梁' },
        { type: 'info', label: '123' },
        { type: 'warning', label: '456' }
      ],
      createdTime: '2024-11-05 16:54:32',
      updatedTime: '2024-11-05 16:54:32',
      status: '1'
    },
    {
      id: 3,
      previewImage: '',
      title: '水泥搅拌桩-500mm桩-混凝...',
      tags: [
        { type: 'primary', label: '混凝土预制' },
        { type: 'success', label: '节段梁' },
        { type: 'info', label: '123' },
        { type: 'warning', label: '456' }
      ],
      createdTime: '2024-11-05 16:54:32',
      updatedTime: '2024-11-05 16:54:32',
      status: '1'
    },
    {
      id: 4,
      previewImage: '',
      title: '水泥搅拌桩-500mm桩-混凝...',
      tags: [
        { type: 'primary', label: '混凝土预制' },
        { type: 'success', label: '节段梁' },
        { type: 'info', label: '123' },
        { type: 'warning', label: '456' }
      ],
      createdTime: '2024-11-05 16:54:32',
      updatedTime: '2024-11-05 16:54:32',
      status: '1'
    }
  ]
})
const select = ref({
  library: [
    { label: '公共资源库', value: 'public' },
    { label: '私有资源库', value: 'private' }
  ],
  tag: [],
  lod: [],
  propertyList: [],
  software: [],
  category: []
})

const handleRowClick = (row: any) => {
  elementDetailRef?.value.handleOpen(row)
}

const handleAddElement = () => {
  router.push({
    path: '/resourceSpace/assetLibrary/modifyElement'
  })
}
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
          .el-card__body {
            display: flex;
            align-items: center;
            width: 100%;
            position: relative;
          }
          &-left {
            width: 156px;
            height: 123px;
          }
          &-right {
            display: flex;
            margin-left: 12px;
            .title {
              display: flex;
              flex-direction: column;
              gap: 8px;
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
                font-size: 18px;
              }
            }
          }
          .badge {
            position: absolute;
            right: 0;
            top: 0;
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
