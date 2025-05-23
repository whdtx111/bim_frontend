<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      title="选择构件导入"
      class="dialog element-import-dialog"
      width="900"
      destroy-on-close
      align-center
      :close-on-click-modal="false"
      draggable
      append-to-body
      @closed="handleClose"
    >
      <section class="form pb-4">
        <div class="flex justify-between">
          <div class="flex gap-4">
            <div class="form-item flex items-center">
              <span class="whitespace-nowrap pr-2">标签</span>
              <ElSelect
                v-model="form.tags"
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
            <div class="form-item flex items-center">
              <span class="whitespace-nowrap pr-2">LOD</span>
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
          </div>
          <div class="flex">
            <div class="form-item">
              <ElInput
                v-model="form.name"
                placeholder="搜索"
                :prefix-icon="Search"
                clearable
                size="default"
                class="!w-[300px] pl-3"
                @input="debounceSearch"
              ></ElInput>
            </div>
          </div>
        </div>
      </section>
      <section class="cards">
        <ElScrollbar
          view-class="flex flex-col gap-4"
          :wrap-class="{ 'empty-wrap': form.elementCardList.length === 0 }"
        >
          <template v-if="form.elementCardList.length">
            <ElCard
              v-for="item in form.elementCardList"
              :key="item.id"
              shadow="never"
              @click="handleCardClick(item)"
            >
              <div class="cards-item">
                <div class="cards-item-extra">
                  <i
                    v-if="handleIsSelected(item)"
                    class="iconfont icon-yixuanze selected"
                  ></i>
                  <i v-else class="iconfont icon-weixuanze"></i>
                </div>
                <div class="cards-item-left">
                  <PreviewImage
                    v-if="item.previewImage"
                    :preview-url="item.previewImage"
                  />
                  <ElImage
                    v-else
                    :src="item.previewImage"
                    class="w-full h-full !flex justify-center"
                  >
                    <template #error>
                      <img
                        src="~~/assets/images/model-empty.png"
                        alt=""
                        class="h-[120px]"
                      />
                    </template>
                  </ElImage>
                </div>
                <div class="cards-item-right flex-1 justify-between">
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
                </div>
              </div>
            </ElCard>
          </template>
          <template v-else>
            <ElEmpty description="暂无构件">
              <template #image>
                <img src="~~/assets/images/model-empty.png" alt="" class="h-[120px]" />
              </template>
            </ElEmpty>
          </template>
        </ElScrollbar>
      </section>
      <template #footer>
        <div class="dialog-footer">
          <span v-if="multiple" class="label">
            <span>已选择</span>
            <span class="num">{{ form.selected?.length || 0 }}</span>
            <span>项</span>
          </span>
          <span class="flex justify-end w-full">
            <ElButton size="default" @click="handleClose">取消</ElButton>
            <ElButton
              :disabled="isEmpty(form.selected)"
              size="default"
              type="primary"
              :loading="dialog.loading"
              @click="handleConfirm"
            >
              确定
            </ElButton>
          </span>
        </div>
      </template>
    </ElDialog>
  </ClientOnly>
</template>

<script lang="ts" setup>
import { FetchService } from '~/lib/server/fetch/service'
import { cloneDeep, debounce, isEmpty } from 'lodash-es'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { Search } from '@element-plus/icons-vue'

const appStore = useAppStore()
const fetchService = new FetchService()

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const props = defineProps({
  multiple: {
    type: Boolean,
    default: false
  }
})
const emits = defineEmits(['success'])

const debounceSearch = debounce(() => handleGetList())

const selectTag = computed(() => {
  const { elementCardList } = unref(form) as any
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return elementCardList
    .reduce((acc: any, cur: any) => {
      const excludeTags = cur.tags.filter((tag: string) => !acc.includes(tag))
      acc = acc.concat(excludeTags)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return acc
    }, [])
    .map((tag: string) => {
      return {
        label: tag,
        value: tag
      }
    })
})

const dialog = ref({
  visible: false,
  loading: false
})

const form: any = ref({
  tags: [],
  lod: '',
  name: '',
  elementCardList: [],
  selected: props.multiple ? [] : {}
})

const select = ref({
  ...appStore.dictSelect,
  tag: selectTag
})

const handleClose = () => {
  dialog.value = {
    ...unref(dialog),
    visible: false
  }
}
const handleOpen = () => {
  dialog.value = {
    ...unref(dialog),
    visible: true
  }
  form.value = {
    ...unref(form),
    selected: props.multiple ? [] : {}
  }
}

const handleIsSelected = (item: any) => {
  if (props.multiple) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return form.value.selected?.some((selectedItem: any) => selectedItem.id === item.id)
  } else {
    return form.value.selected?.id === item.id
  }
}

const handleCardClick = (item: any) => {
  if (props.multiple) {
    if (Array.isArray(form.value.selected)) {
      const findIndex = form.value.selected.findIndex(
        (selectedItem: any) => selectedItem.id === item.id
      )
      if (findIndex >= 0) {
        form.value.selected?.splice(findIndex, 1)
      } else {
        form.value.selected?.push(item)
      }
    } else {
      form.value.selected = [item]
    }
  } else {
    if (form.value.selected?.id === item.id) {
      form.value.selected = {}
    } else {
      form.value.selected = item
    }
  }
}

const handleConfirm = () => {
  emits('success', form.value.selected)
  handleClose()
}

const handleGetList = async () => {
  const { name, tags, lod } = unref(form)
  const params = {
    name,
    tags,
    lod
  }
  const { success, data } = (await fetchService.bodyPost(
    '/sp/elementLibrary/filterElementLibraryList.do',
    params
  )) as any

  if (success) {
    const {
      public: { apiOrigin }
    } = useRuntimeConfig()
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

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
.element-import-dialog {
  .el-dialog__body {
    height: 500px;
  }
  .el-dialog__footer {
    .dialog-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .label {
        white-space: nowrap;
        color: #98a2b3;
        .num {
          color: var(--el-color-primary);
          padding: 0 2px;
        }
      }
    }
  }
}
</style>
<style scoped lang="scss">
.cards {
  transition: all 0.3s;
  height: calc(100% - 48px);
  :deep .el-card {
    border-left-width: 0;
    border-top-width: 0;
    border-right-width: 0;
    &__body {
      padding: 0;
    }
  }
  &-item {
    display: flex;
    align-items: center;
    width: 100%;
    position: relative;
    cursor: pointer;
    &:hover {
      background-color: var(--el-fill-color-light);
    }
    &-extra {
      margin: 0 1rem;
      i {
        font-size: 24px;
        &.selected {
          color: rgba(64, 128, 255, 1);
        }
      }
    }
    &-left {
      width: 156px;
      height: 123px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--el-card-border-color);
      margin: 1rem;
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
    }
  }
  .empty-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
