<template>
  <ElScrollbar view-class="h-full">
    <div class="package">
      <section class="back">
        <ElPageHeader title="返回" @back="handleBack"></ElPageHeader>
      </section>
      <section class="content">
        <div class="content-title">选择合适的套餐订阅</div>

        <div class="content-card">
          <ElRow :gutter="28">
            <ElCol
              v-for="(item, index) in subscriptionPackages"
              :span="6"
              :class="{ 'pt-7': index > 3 }"
            >
              <ElCard>
                <div class="package-header">
                  <div class="title">{{ item.name }}</div>
                  <div class="introduction truncate w-full">
                    {{ item.introduction }}
                  </div>
                  <div class="price">
                    <span>￥{{ item.price }}</span>
                    <span class="duration">
                      {{ item.duration % 12 === 0 ? '/年' : '/月' }}
                    </span>
                  </div>
                  <div class="mt-3 btn">
                    <ElButton
                      v-if="item.price && Number(item.price) === 0"
                      size="large"
                      class="w-full btn-plain"
                      plain
                      @click="handleUse(item)"
                    >
                      开始使用
                    </ElButton>
                    <ElButton
                      v-else
                      type="primary"
                      size="large"
                      class="w-full"
                      @click="handleSubscribe(item)"
                    >
                      立即订阅
                    </ElButton>
                  </div>
                </div>
                <div class="package-body">
                  <div class="project-num">
                    <span class="label">
                      <span class="pr-1">
                        <i class="iconfont icon-xiangmu text-lg"></i>
                      </span>
                      <span>项目数量</span>
                    </span>
                    <span class="value">
                      <span v-if="Number(item.projectNum) >= 999">无限</span>
                      <span v-else>
                        <span>{{ item.projectNum }}</span>
                        <span>个</span>
                      </span>
                    </span>
                  </div>
                  <div class="user-num">
                    <span class="label">
                      <span class="pr-1">
                        <i class="iconfont icon-xiezuochengyuan text-lg"></i>
                      </span>
                      <span>单项目协作成员数</span>
                    </span>
                    <span class="value">
                      <span v-if="Number(item.userNum) >= 999">无限</span>
                      <span v-else>
                        <span>{{ item.userNum }}</span>
                        <span>名</span>
                      </span>
                    </span>
                  </div>
                  <div class="storage">
                    <span class="label">
                      <span class="pr-1">
                        <i class="iconfont icon-cunchukongjian text-lg"></i>
                      </span>
                      <span>存储空间</span>
                    </span>
                    <span class="value">
                      <span v-if="Number(item.storage) >= 999">无限</span>
                      <span v-else>
                        <span>{{ item.storage }}</span>
                        <span>{{ item.storageUnit }}</span>
                      </span>
                    </span>
                  </div>
                  <ElDivider />
                  <div class="description">
                    <div
                      v-for="descriptionItem in (item.description || '')?.split(',')"
                      :key="descriptionItem"
                      class="description-item"
                    >
                      <span class="label">{{ descriptionItem }}</span>
                      <span class="value">
                        <ElIcon><Select /></ElIcon>
                      </span>
                    </div>
                  </div>
                </div>
              </ElCard>
            </ElCol>
          </ElRow>
        </div>
      </section>

      <UserSubscriptionDetailExchange
        ref="exchangeRef"
        :order-type="exchange.orderType"
        :package-select="exchange.packageSelect"
      />
    </div>
  </ElScrollbar>
</template>
<script lang="ts" setup>
import { Select } from '@element-plus/icons-vue'
import { ElPageHeader } from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { sortBy } from 'lodash-es'
const router = useRouter()

const fetchService = new FetchService()

const exchangeRef = ref()
const exchange = ref({
  orderType: '2', //升级套餐,
  packageSelect: {}
})

const subscriptionPackages: any = ref([])

const handleBack = () => {
  router.go(-1)
}

const handleSubscribe = (packageSelect) => {
  exchange.value = {
    ...unref(exchange),
    packageSelect
  }
  exchangeRef.value.handleOpen()
}

const handleUse = (item) => {}

const handleGetSubscriptionPackages = async () => {
  const params = {
    status: 1
  }
  const { success, data } = (await fetchService.get(
    '/sp/subscription/selectSubscriptionConfigList.do',
    params
  )) as any
  if (success) {
    subscriptionPackages.value = sortBy(
      data?.page ?? [],
      (item: any) => item.price && Number(item.price)
    )
  }
}

onMounted(() => {
  handleGetSubscriptionPackages()
})
</script>

<style scoped lang="scss">
.package {
  height: calc(100%);
  padding: 2rem 4rem;
  background-color: #fafcff;
  background-image: url('../../assets/images/subscription/package-header.png');
  background-size: 100%;
  background-repeat: no-repeat;
  :deep .back {
    .el-page-header {
      &__icon {
        font-size: 24px;
        font-weight: 700;
      }
      &__title {
        font-size: 24px;
        font-weight: 700;
      }
      .el-divider {
        display: none;
      }
    }
  }
  .content {
    padding-top: 2rem;
    height: calc(100% - 24px);
    &-title {
      font-size: 40px;
      font-weight: 700;
    }
    &-card {
      margin-top: 1rem;
      height: calc(100% - 60px - 1rem);
      .el-card {
        min-height: 680px;
        .package-header {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 4px;
          justify-content: center;
          .title {
            text-align: center;
            font-weight: 700;
            font-size: 32px;
            color: rgba(24, 34, 48, 1);
          }
          .introduction {
            text-align: center;
            font-weight: 500;
            font-size: 16px;
            color: rgba(102, 112, 133, 1);
          }
          .price {
            text-align: center;
            color: rgba(245, 63, 63, 1);
            font-weight: 700;
            font-size: 32px;
            .duration {
              font-weight: 700;
              font-size: 16px;
            }
          }
          .btn {
            &-plain {
              color: var(--el-button-hover-text-color);
              border-color: var(--el-button-hover-border-color);
              background-color: var(--el-button-hover-bg-color);
            }
          }
        }
        .package-body {
          padding-top: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 4px;
          .project-num,
          .user-num,
          .storage,
          .description {
            display: flex;
            justify-content: space-between;
            align-items: center;
            .label {
              font-weight: 500;
              font-size: 20px;
              color: rgba(24, 34, 48, 1);
            }
            .value {
              font-weight: 700;
              font-size: 20px;
              color: rgba(64, 128, 255, 1);
            }
          }
          .description {
            display: flex;
            justify-content: space-between;
            flex-direction: column;
            gap: 4px;
            &-item {
              display: flex;
              justify-content: space-between;
              width: 100%;
            }
          }
        }
      }
    }
  }
}
</style>
