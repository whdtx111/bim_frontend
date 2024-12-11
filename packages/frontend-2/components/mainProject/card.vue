<template>
  <div class="page-mainProject-card">
    <el-skeleton style="width: 150px" :loading="loading" animated>
      <template #template>
        <el-skeleton-item variant="image" style="width: 150px; height: 120px" />
        <div style="padding: 14px">
          <el-skeleton-item variant="h3" style="width: 50%" />
        </div>
      </template>
      <template #default>
        <el-card style="width: 150px" class="flex flex-col pointer">
          <div
            @click="toTetail()"
            style="
              width: 150px;
              height: 130px;
              background-color: #fafafa;
              border-bottom: 1px solid #e4e7ed;
            "
            class="relative"
          >
            <ElTag
              :type="data.ebsStatus === 1 ? 'success' : 'info'"
              v-if="type === 'ebs'"
              style="margin-left: 12px; margin-top: 12px"
            >
              {{ data.ebsStatus === 1 ? '已发布' : '未发布' }}
            </ElTag>
            <ElTag
              :type="data.wbsStatus === 1 ? 'success' : 'info'"
              style="margin-left: 12px; margin-top: 12px"
              v-else-if="type === 'wbs'"
            >
              {{ data.wbsStatus === 1 ? '已发布' : '未发布' }}
            </ElTag>
            <ElTag
              :type="data.status === 1 ? 'success' : 'info'"
              style="margin-left: 12px; margin-top: 12px"
              v-else
            >
              {{ data.status === 1 ? '已发布' : '未发布' }}
            </ElTag>
            <div class="page-mainProject-icon absolute">
              <svg class="icon" aria-hidden="true">
                <use :xlink:href="icons[type]"></use>
              </svg>
            </div>
          </div>
          <div class="flex flex-row justify-between p-2">
            <span>{{ name }}</span>
            <el-popover placement="bottom-start" trigger="click">
              <template #reference>
                <i
                  class="iconfont icon-more cursor-pointer hover:text-primary font-semibold"
                ></i>
              </template>
              <div class="text-black">
                <!-- <div
                  class="hover:bg-slate-100 cursor-pointer p-2"
                  @click="handleDownload"
                >
                  <i class="iconfont icon-download-cloud"></i>
                  <span class="px-2">下载</span>
                </div> -->
                <div class="hover:bg-slate-100 cursor-pointer p-2" @click="handleCopy">
                  <i class="iconfont icon-copy"></i>
                  <span class="px-2">复制引用</span>
                </div>
              </div>
            </el-popover>
          </div>
        </el-card>
      </template>
    </el-skeleton>
  </div>
</template>
<script setup lang="ts">
import type { EbsItem, WbsItem } from '~~/lib/auth/services/ebs'
import { icons } from './config'
import { ClassifyCode } from '~~/lib/auth/services/codeSys'
const router = useRouter()

const props = withDefaults(
  defineProps<{
    type: string
    data: any
  }>(),
  { type: '' }
)

const loading = ref<boolean>(true)
const name = computed(() => {
  const label: string = props.data.ebsName || props.data.wbsName || props.data.name
  return label.length > 6 ? label.slice(0, 6) + '...' : label
})
const handleDownload = () => {}
const toTetail = () => {
  const rowId = props.data.id
  if (props.type === 'wbs') {
    router.push(`/resourceSpace/wbs/${rowId}?isEdit=true`)
  } else if (props.type === 'ebs') {
    router.push(`/resourceSpace/ebs/${rowId}?isEdit=true`)
  } else if (props.type === 'code') {
    router.push(`/resourceSpace/code/${rowId}?isEdit=true`)
  }
}
const handleCopy = () => {}

onMounted(() => {
  setTimeout(() => {
    loading.value = false
  }, 0.5 * 1000)
})
</script>
<style scoped lang="scss">
.page-mainProject-card {
  margin-right: 20px;
  :deep(.el-card__body) {
    padding: 0;
  }
  .icon {
    font-size: 60px;
  }
  span {
    font-size: 14px;
  }
  .page-mainProject-icon {
    top: 60%;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  .pointer {
    cursor: pointer;
  }
}
</style>
