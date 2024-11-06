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
      <ElButton type="primary" icon="CirclePlus" size="default">创建构件</ElButton>
    </section>
    <section class="page-content py-3">
      <ElRow class="card-filter h-full" :gutter="16">
        <ElCol :span="6" class="h-full">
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
        </ElCol>
        <ElCol :span="drawer.opened ? 11 : 18" class="h-full cards">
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
                <div class="button ml-2">
                  <ElButton type="text" icon="Download" class="download">下载</ElButton>
                </div>
              </div>
            </ElCard>
          </ElScrollbar>
          <MineComponentElementDetail
            ref="elementDetailRef"
            @opened="drawer.opened = true"
            @closed="drawer.opened = false"
          />
        </ElCol>
      </ElRow>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'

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
      updatedTime: '2024-11-05 16:54:32'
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
      updatedTime: '2024-11-05 16:54:32'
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

const handleRowClick = (row: any, column: any) => {
  elementDetailRef?.value.handleOpen(row)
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
      > .el-col-11 {
        flex: 0 0 43%;
        transition: all 0s;
      }
      > .el-col-18 {
        flex: 0 0 75%;
        transition: all 0.2s;
      }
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
        &-item {
          display: flex;
          .el-card__body {
            display: flex;
            align-items: center;
            width: 100%;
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
}
</style>
