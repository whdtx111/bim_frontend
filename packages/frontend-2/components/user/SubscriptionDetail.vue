<template>
  <div class="subscription-detail">
    <section class="back">
      <ElPageHeader title="返回" @back="handleBack"></ElPageHeader>
    </section>
    <section class="content">
      <ElCard>
        <div class="header">
          <div class="user">
            <ElAvatar :src="userStore.userInfo.avatar" :size="50"></ElAvatar>
            <span class="info">
              <span class="name">{{ userStore.userInfo.name }}</span>
              <span class="email">{{ userStore.userInfo.email }}</span>
            </span>
          </div>
          <div>
            <ElButton type="warning" size="default" @click="handleUpgrade">
              <i class="iconfont icon-shengjidingyue"></i>
              <span class="px-1">升级订阅</span>
            </ElButton>
            <ElButton type="primary" size="default" @click="handleRenew">
              <i class="iconfont icon-xufeidingyue"></i>
              <span class="px-1">续费订阅</span>
            </ElButton>
          </div>
        </div>
        <div class="subscription">
          <span>{{ subscriptionDetail.name }}</span>
          <span>
            <ElDivider direction="vertical" class="!flex" />
          </span>
          <span>到期时间:</span>
          <span class="pl-1">{{ subscriptionDetail.offlineTime }}</span>
        </div>
        <div class="usage">
          <ElRow :gutter="32">
            <ElCol :span="12">
              <ElCard shadow="never">
                <div class="title">已使用存储空间</div>
                <div class="chart">
                  <div class="num">
                    <span class="total">30%</span>
                    <span class="rate">300.4G / 1T</span>
                  </div>
                  <div ref="storageUsageRef" class="h-[70px]"></div>
                </div>
              </ElCard>
            </ElCol>
            <ElCol :span="12">
              <ElCard shadow="never">
                <div class="title">已使用项目数量</div>
                <div class="chart">
                  <div class="num">
                    <span class="total">56%</span>
                    <span class="rate">17 / 30</span>
                  </div>
                  <div ref="projectUsageRef" class="h-[70px]"></div>
                </div>
              </ElCard>
            </ElCol>
          </ElRow>
        </div>
      </ElCard>
      <UserSubscriptionDetailProjectDetail />
    </section>
    <UserSubscriptionDetailExchange
      ref="exchangeRef"
      :order-type="exchange.orderType"
      :package-select="exchange.packageSelect"
    />
  </div>
</template>
<script lang="ts" setup>
import * as echarts from 'echarts'
import { ElPageHeader } from 'element-plus'
import { FetchService } from '~/lib/server/fetch/service'
import { sortBy } from 'lodash-es'
import { useUserStore } from '~/store/user'

const props = defineProps({
  subscriptionDetail: {
    type: Object,
    default: () => {
      return {
        name: '企业标注版',
        offlineTime: '2026年2月1日',
        modelFile: 200,
        docFile: 100,
        configProjectNum: 2,
        usedProjectNum: 1
      }
    }
  }
})
const router = useRouter()
const userStore = useUserStore()
const fetchService = new FetchService()

const storageUsageRef = ref()
const projectUsageRef = ref()
const exchangeRef = ref()

const exchange = ref({
  orderType: '1', //续费套餐,
  packageSelect: {}
})
const fieldNameMap = {
  modelFile: '模型文件',
  docFile: '文档文件'
}

const handleBack = () => {
  router.go(-1)
}

const handleUpgrade = () => {
  exchange.value = {
    ...unref(exchange),
    orderType: '2'
  }
  exchangeRef.value.handleOpen()
}

const handleRenew = () => {
  exchange.value = {
    ...unref(exchange),
    orderType: '1'
  }
  exchangeRef.value.handleOpen()
}

const handleGetSubscriptionDetail = async () => {
  const params = {
    status: 1
  }
  const { success, data } = (await fetchService.get(
    '/sp/subscription/selectSubscriptionConfigList.do',
    params
  )) as any
  if (success) {
    subscriptionDetail.value = sortBy(data?.page ?? [], (item) => item.price)
  }
}

const handleSetStorageUsageChart = () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const chart = echarts.init(storageUsageRef.value)
  const option = {
    animation: false,
    tooltip: {
      show: false
    },
    legend: {
      bottom: '0%',
      itemWidth: 12,
      itemHeight: 12
    },
    grid: {
      left: '0%',
      right: '0%',
      top: '0%',
      bottom: '40%'
    },
    xAxis: {
      type: 'value',
      show: false
    },
    yAxis: {
      type: 'category',
      show: false
    },
    color: ['rgba(64, 128, 255, 1)', 'rgba(46, 188, 127, 1)'],
    series: [
      {
        name: '模型文件',
        type: 'bar',
        stack: 'total',
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(15, 41, 112, 0.08)'
        },
        barWidth: 36,
        barMinWidth: 36,
        data: [320]
      },
      {
        name: '文档文件',
        type: 'bar',
        stack: 'total',
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(15, 41, 112, 0.08)'
        },
        barWidth: 36,
        barMinWidth: 36,
        data: [120]
      }
    ]
  }
  chart.setOption(option)
}
const handleSetProjectUsageChart = () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const chart = echarts.init(projectUsageRef.value)
  const option = {
    animation: false,
    tooltip: {
      show: false
    },
    legend: {
      bottom: '0%',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {}
    },
    grid: {
      left: '0%',
      right: '0%',
      top: '0%',
      bottom: '40%'
    },
    xAxis: {
      type: 'value',
      show: false,
      min: 0,
      max: 30,
      interval: 30
    },
    yAxis: {
      type: 'category',
      show: false
    },
    color: ['rgba(64, 128, 255, 1)', 'rgba(46, 188, 127, 1)'],
    series: [
      {
        name: '已使用项目数量',
        type: 'bar',
        //stack: 'total',
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(15, 41, 112, 0.08)'
        },
        barWidth: 36,
        barMinWidth: 36,
        data: [17]
      }
    ]
  }
  chart.setOption(option)
}
onMounted(() => {
  //handleGetSubscriptionDetail()
  handleSetStorageUsageChart()
  handleSetProjectUsageChart()
})
</script>

<style scoped lang="scss">
.subscription-detail {
  height: 100%;
  padding: 2rem 5rem;
  background-color: #fafcff;
  background-image: url('../../assets/images/subscription/detail-header.png');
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
    .el-card {
      background: linear-gradient(0deg, #ffffff 60%, rgba(255, 255, 255, 0.8) 100%);
      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .user {
          display: flex;
          align-items: center;
          gap: 8px;
          .info {
            display: flex;
            flex-direction: column;
            .name {
              font-weight: 700;
              font-size: 24px;
              color: #101828;
            }
            .email {
              font-weight: 400;
              font-size: 14px;
              color: #667085;
            }
          }
        }
      }
      .subscription {
        margin-top: 8px;
        margin-bottom: 16px;
        font-size: 20px;
        font-weight: 700;
        color: #000000;
        display: flex;
        align-items: center;
        .el-divider--vertical {
          border-left: 2px solid #000000;
        }
      }
      .usage {
        .el-card {
          border: none;
          background: #f2f4f7;
          .title {
            font-weight: 700;
            font-size: 14px;
            color: #000000;
          }
          .chart {
            .num {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-top: 16px;
              .total {
                font-weight: 700;
                font-size: 24px;
                color: rgba(0, 0, 0, 1);
              }
              .rate {
                font-weight: 500;
                font-size: 14px;
                color: rgba(102, 112, 133, 1);
              }
            }
          }
        }
      }
    }
  }
}
</style>
