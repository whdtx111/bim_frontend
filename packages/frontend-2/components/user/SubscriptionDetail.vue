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
            <ElButton
              type="primary"
              size="default"
              @click="handleRenew"
              v-show="parseInt(subscriptionDetail.subscriptionConfig.price) !== 0"
            >
              <i class="iconfont icon-xufeidingyue"></i>
              <span class="px-1">续费订阅</span>
            </ElButton>
          </div>
        </div>
        <div class="subscription">
          <span>{{ subscriptionDetail.subscriptionConfig.name }}</span>
          <span>
            <ElDivider direction="vertical" class="!flex" />
          </span>
          <span>到期时间:</span>
          <span class="pl-1">{{ subscriptionDetail.deadTime }}</span>
        </div>
        <div class="usage">
          <ElRow :gutter="32">
            <ElCol :span="12">
              <ElCard shadow="never">
                <div class="title">已使用存储空间</div>
                <div class="chart">
                  <div class="num">
                    <span class="total">
                      {{
                        handleToPercentage(
                          subscriptionDetail.usedStorage,
                          subscriptionDetail.totalStorage
                        )
                      }}
                    </span>
                    <span class="rate">
                      {{
                        `${handleUnitConvert(
                          subscriptionDetail.usedStorage,
                          'KB'
                        )} / ${handleUnitConvert(
                          subscriptionDetail.totalStorage,
                          'KB'
                        )}`
                      }}
                    </span>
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
                    <span class="total">
                      {{
                        handleToPercentage(
                          subscriptionDetail.usedProjectNum,
                          subscriptionDetail.totalProjectNum
                        )
                      }}
                    </span>
                    <span class="rate">
                      {{
                        `${subscriptionDetail.usedProjectNum} / ${subscriptionDetail.totalProjectNum}`
                      }}
                    </span>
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
import { isEmpty, sortBy } from 'lodash-es'
import { useUserStore } from '~/store/user'

const props = defineProps({
  subscriptionDetail: {
    type: Object,
    default: () => {
      return {
        configName: '企业标注版',
        deadTime: '2026年2月1日',
        modelFile: 200,
        docFile: 100,
        totalProjectNum: 2,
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

watch(
  props.subscriptionDetail,
  (data) => {
    if (!isEmpty(data)) {
      exchange.value = {
        ...unref(exchange),
        packageSelect: data
      }
      nextTick(() => {
        handleSetStorageUsageChart(data)
        handleSetProjectUsageChart(data)
      })
    }
  },
  { immediate: true }
)

const handleToPercentage = (numerator, denominator) => {
  const rate = (numerator * 100) / denominator
  return `${Number.isInteger(rate) ? rate : rate.toFixed(2)}%`
}

/**
 * 将存储单位转换为目标单位或自动选择最合适的单位
 * @param {number} value - 输入的数值
 * @param {string} currentUnit - 当前单位（'KB', 'MB', 'GB', 'TB'）
 * @param {string} [targetUnit] - 可选，目标单位（'KB', 'MB', 'GB', 'TB'）
 * @returns {string} 转换后的值及单位（如 "5.00 GB" 或 "0.01 TB"）
 * @throws {Error} 当单位无效时抛出错误
 */
const handleUnitConvert = (value: number, currentUnit: string, targetUnit?: string) => {
  const UNIT_BYTE_FACTORS = {
    KB: 1024,
    K: 1024,
    MB: 1024 ** 2,
    M: 1024 ** 2,
    GB: 1024 ** 3,
    G: 1024 ** 3,
    TB: 1024 ** 4,
    T: 1024 ** 4
  }

  // 统一单位为大写
  currentUnit = currentUnit.toUpperCase() as keyof typeof UNIT_BYTE_FACTORS

  // 校验当前单位
  if (!(currentUnit in UNIT_BYTE_FACTORS)) {
    throw new Error(`Invalid current unit: ${currentUnit}`)
  }

  // 转换为字节
  const bytes = value * UNIT_BYTE_FACTORS[currentUnit]

  // 确定目标单位
  let targetUnit_: keyof typeof UNIT_BYTE_FACTORS
  if (targetUnit) {
    targetUnit_ = targetUnit.toUpperCase() as keyof typeof UNIT_BYTE_FACTORS
    if (!(targetUnit_ in UNIT_BYTE_FACTORS)) {
      throw new Error(`Invalid target unit: ${targetUnit}`)
    }
  } else {
    // 自动选择最合适的单位（从大到小检测）
    const units: (keyof typeof UNIT_BYTE_FACTORS)[] = [
      'TB',
      'T',
      'GB',
      'G',
      'MB',
      'M',
      'KB'
    ]
    for (const unit of units) {
      const convertedValue = bytes / UNIT_BYTE_FACTORS[unit]
      if (convertedValue >= 1) {
        targetUnit_ = unit
        break
      }
    }
    // 默认使用KB（当所有单位均小于1时）
    targetUnit_ = targetUnit_ || 'KB'
  }

  // 计算并格式化结果
  const convertedValue = bytes / UNIT_BYTE_FACTORS[targetUnit_]
  const formatted = convertedValue.toFixed(2)
  return `${formatted.replace(/\.00$/, '')}${targetUnit_}`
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

function handleSetStorageUsageChart(data) {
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
function handleSetProjectUsageChart(data) {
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
      max: data.totalProjectNum,
      interval: data.totalProjectNum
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
        data: [data.usedProjectNum]
      }
    ]
  }
  chart.setOption(option)
}
onMounted(() => {
  //handleGetSubscriptionDetail()
  //handleSetStorageUsageChart()
  //handleSetProjectUsageChart()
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
