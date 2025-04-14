<template>
  <ClientOnly>
    <ElDialog
      v-model="dialog.visible"
      class="dialog exchange"
      width="1200"
      destroy-on-close
      :close-on-click-modal="false"
      draggable
      append-to-body
      @closed="handleClose"
    >
      <template #header></template>
      <div class="body">
        <div class="left">
          <div class="title mb-4">
            <span>选择套餐</span>
          </div>
          <div class="card">
            <ElScrollbar>
              <ElRow :gutter="16" class="!flex-nowrap !mx-0">
                <ElCol v-for="item in subscriptionPackages.list" :span="8">
                  <ElCard
                    shadow="never"
                    :class="{
                      'package-select': subscriptionPackages.current?.id === item.id
                    }"
                    @click="handlePackageSelect(item)"
                  >
                    <div class="package-header">
                      <div class="title">{{ item.name }}</div>
                      <div class="introduction">{{ item.introduction }}</div>
                      <div class="price mt-2 mb-3">
                        <span>￥{{ item.price }}</span>
                        <span class="duration">
                          {{ item.duration % 12 === 0 ? '/年' : '/月' }}
                        </span>
                      </div>
                      <div class="radio">
                        <i
                          v-if="subscriptionPackages.current?.id === item.id"
                          class="iconfont icon-yixuanze selected"
                        ></i>
                        <i v-else class="iconfont icon-weixuanze"></i>
                      </div>
                    </div>
                    <div class="package-body">
                      <div class="project-num">
                        <span class="label">项目数量</span>
                        <span class="value">
                          <span v-if="Number(item.projectNum) >= 999">无限</span>
                          <span v-else>
                            <span>{{ item.projectNum }}</span>
                            <span>个</span>
                          </span>
                        </span>
                      </div>
                      <div class="user-num">
                        <span class="label">单项目协作成员数</span>
                        <span class="value">
                          <span v-if="Number(item.userNum) >= 999">无限</span>
                          <span v-else>
                            <span>{{ item.userNum }}</span>
                            <span>名</span>
                          </span>
                        </span>
                      </div>
                      <div class="storage">
                        <span class="label">存储空间</span>
                        <span class="value">
                          <span v-if="Number(item.storage) >= 999">无限</span>
                          <span v-else>
                            <span>{{ item.storage }}</span>
                            <span>{{ item.storageUnit }}</span>
                          </span>
                        </span>
                      </div>
                    </div>
                  </ElCard>
                </ElCol>
              </ElRow>
            </ElScrollbar>
          </div>
          <div class="duration mt-4">
            <div class="title mb-3">选择时长</div>
            <div class="card">
              <ElCard
                v-for="item in duration.list"
                :key="item.value"
                shadow="never"
                :class="{
                  'duration-select': duration.current?.value === item.value
                }"
                @click="handleDurationSelect(item)"
              >
                <div class="content-title">{{ item.label }}</div>
                <div v-show="duration.current?.value === item.value" class="badge">
                  <ElIcon class="!text-white">
                    <Select />
                  </ElIcon>
                </div>
              </ElCard>
            </div>
          </div>
          <div class="pay mt-4">
            <div class="title mb-3">选择支付方式</div>
            <div class="card">
              <ElCard
                v-for="item in pay.list"
                :key="item.value"
                shadow="never"
                :class="{
                  'pay-select': pay.current?.value === item.value
                }"
                @click="handlePaySelect(item)"
              >
                <div class="content-title">
                  <i :class="item.icon"></i>
                  <span>{{ item.label }}</span>
                </div>
                <div v-show="pay.current?.value === item.value" class="badge">
                  <ElIcon class="!text-white">
                    <Select />
                  </ElIcon>
                </div>
              </ElCard>
            </div>
          </div>
        </div>
        <div class="right">
          <div class="title mb-4">
            <span>订单详情</span>
          </div>
          <div class="detail">
            <div class="detail-item">
              <div class="label">当前账号:</div>
              <div class="value">{{ userStore.userInfo.name }}</div>
            </div>
            <div class="detail-item">
              <div class="label">订单类型:</div>
              <div class="value">{{ form.orderTypeName }}</div>
            </div>
            <div class="detail-item">
              <div class="label">订阅套餐:</div>
              <div class="value">{{ form.packageName }}</div>
            </div>
            <div class="detail-item">
              <div class="label">订购时长:</div>
              <div class="value">{{ form.durationName }}</div>
            </div>
            <div class="detail-item">
              <div class="label">预期生效时间:</div>
              <div class="value">支付后立即生效</div>
            </div>
            <div class="detail-item">
              <div class="label">支付方式:</div>
              <div class="value">{{ form.payWayName }}</div>
            </div>
          </div>
          <div class="pay-tip">
            <ElCard shadow="never">
              <div class="tip">
                <div class="label">订单金额</div>
                <div class="desc">订阅后可在订阅中心查看订阅使用详情</div>
              </div>
              <div class="num">￥{{ form.payNum }}</div>
            </ElCard>
          </div>
          <div class="pay-btn">
            <ElButton
              type="primary"
              class="w-full !h-[56px]"
              size="large"
              :loading="loading"
              @click="handleCommitOrder"
            >
              <span>{{ loading ? '支付中...' : '立即支付' }}</span>
            </ElButton>
          </div>
          <div class="pay-agree">
            <ElCheckbox
              v-model="form.agree"
              size="large"
              :class="{ 'shake-animation': isShake }"
            >
              已阅读并同意《智链付费使用协议》《XXX合同》
            </ElCheckbox>
          </div>
        </div>
      </div>
    </ElDialog>
  </ClientOnly>
</template>
<script lang="ts" setup>
import { Select } from '@element-plus/icons-vue'
import { isEmpty, sortBy } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'
import { useUserStore } from '~/store/user'

const fetchService = new FetchService()

const userStore = useUserStore()

const props = defineProps({
  orderType: {
    type: String,
    default: '1' // 1是 续费套餐  2 是升级套餐
  },
  packageSelect: {
    //当前选择的套餐
    type: Object,
    default: () => {}
  }
})

const isShake = ref(false)
const loading = ref(false)
const form = ref({
  orderTypeName: '',
  packageName: '',
  durationName: '',
  payWayName: '',
  payNum: '',
  agree: false
})

const subscriptionPackages: any = ref({
  list: [],
  current: {}
})

const duration: any = ref({
  list: [
    { label: '1年', value: 1 },
    { label: '2年', value: 2 }
  ],
  current: {}
})

const pay: any = ref({
  list: [
    { label: '微信', value: 'wx', icon: 'iconfont icon-weixinzhifu wechat' },
    { label: '支付宝', value: 'zfb', icon: 'iconfont icon-zhifubaozhifu alipay' }
  ],
  current: {}
})

const dialog = ref({
  visible: false,
  loading: false
})

watch(
  () => props.orderType,
  (value) => {
    const orderTypeNameMap: any = {
      '1': '续费套餐',
      '2': '升级套餐'
    }
    form.value = {
      ...unref(form),
      orderTypeName: orderTypeNameMap[value]
    }
  },
  {
    immediate: true
  }
)

watch(
  () => props.packageSelect,
  (packageSelect = {}) => {
    subscriptionPackages.value = {
      ...unref(subscriptionPackages),
      current: packageSelect.subscriptionConfig
    }
    form.value = {
      ...unref(form),
      packageName: packageSelect.subscriptionConfig.configName,
      payNum: packageSelect.subscriptionConfig.price
    }
  },
  {
    immediate: true
  }
)

watch(
  () => dialog.value.visible,
  (isVisible) => {
    if (isVisible) {
      handleGetSubscriptionPackages()
    }
  },
  {
    immediate: true
  }
)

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
}

const handlePackageSelect = (current: any) => {
  subscriptionPackages.value = {
    ...unref(subscriptionPackages),
    current
  }
  form.value = {
    ...unref(form),
    packageName: current.name,
    payNum: current.price
  }
}

const handleDurationSelect = (current: any) => {
  duration.value = {
    ...unref(duration),
    current
  }
  form.value = {
    ...unref(form),
    durationName: current.label
  }
}

const handlePaySelect = (current: any) => {
  pay.value = {
    ...unref(pay),
    current
  }
  form.value = {
    ...unref(form),
    payWayName: current.label + '支付'
  }
}

const handleValidCommit = () => {
  ElMessage.closeAll()
  const { durationName, orderTypeName, payWayName, agree } = unref(form)
  if (!durationName) {
    ElMessage.warning(`请选择${orderTypeName}时长`)
    return false
  }
  if (!payWayName) {
    ElMessage.warning('请选择支付方式')
    return false
  }
  if (!agree) {
    ElMessage.warning('请勾选付费使用协议')
    isShake.value = true
    setTimeout(() => {
      isShake.value = false
    }, 1000)
    return false
  }
  return true
}

const handleCommitOrder = () => {
  const valid = handleValidCommit()
  if (valid) {
    loading.value = true
    setTimeout(() => {
      ElMessage.success('支付成功,请前往订阅中心查看订单')
      loading.value = false
    }, 4000)
  }
}

const handleGetSubscriptionPackages = async () => {
  const params = {
    status: 1
  }
  const { success, data } = (await fetchService.get(
    '/sp/subscription/selectSubscriptionConfigList.do',
    params
  )) as any
  if (success) {
    debugger
    const {
      packageSelect: { subscriptionConfig },
      orderType
    } = props
    // 1是 续费套餐  2 是升级套餐
    const exceptFreePackages = (data?.page ?? []).filter(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      (item: any) =>
        orderType === '2'
          ? item.id !== subscriptionConfig.id && parseInt(item.price) !== 0
          : item.id === subscriptionConfig.id
    )
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    subscriptionPackages.value.list = sortBy(exceptFreePackages, (item: any) =>
      Number(item.price)
    )
  }
}

onMounted(() => {
  // handleGetSubscriptionPackages()
})

defineExpose({
  handleOpen
})
</script>

<style lang="scss">
.exchange {
  padding: 0;
  .el-dialog__header {
    padding-bottom: 0 !important;
  }
  .el-dialog__body {
    height: 100%;
    .body {
      width: 100%;
      height: 100%;
      display: flex;
      .left {
        flex-grow: 1;
        background: rgba(242, 244, 247, 1);
        padding: 16px;
        > .title {
          color: rgba(24, 34, 48, 1);
          font-weight: 700;
          font-size: 20px;
        }
        > .card {
          .el-card {
            border-width: 3px;
            &.package-select {
              border: 3px solid rgba(64, 128, 255, 1);
            }
            .package-header {
              width: 100%;
              display: flex;
              flex-direction: column;
              position: relative;
              gap: 4px;
              .title {
                text-align: left;
                font-weight: 700;
                font-size: 20px;
                color: rgba(24, 34, 48, 1);
              }
              .introduction {
                text-align: left;
                font-weight: 400;
                font-size: 14px;
                color: rgba(102, 112, 133, 1);
              }
              .price {
                text-align: left;
                color: rgba(245, 63, 63, 1);
                font-weight: 700;
                font-size: 32px;
                .duration {
                  font-weight: 700;
                  font-size: 16px;
                }
              }
              .radio {
                position: absolute;
                right: 0;
                top: -2px;
                i {
                  font-size: 24px;
                  &.selected {
                    color: rgba(64, 128, 255, 1);
                  }
                }
              }
            }
            .package-body {
              background: rgba(241, 247, 255, 1);
              padding: 16px;
              display: flex;
              flex-direction: column;
              gap: 4px;
              .project-num,
              .user-num,
              .storage {
                display: flex;
                align-items: center;
                .label {
                  font-weight: 600;
                  font-size: 14px;
                  color: rgba(24, 34, 48, 1);
                  display: flex;
                  align-items: center;
                  &::before {
                    content: '';
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    background: rgba(102, 112, 133, 1); /* 圆点颜色 */
                    border-radius: 50%; /* 圆形 */
                    margin-right: 6px; /* 圆点与文字间距 */
                  }
                }
                .value {
                  padding-left: 2px;
                  font-weight: 700;
                  font-size: 14px;
                  color: rgba(64, 128, 255, 1);
                }
              }
            }
          }
        }
        .duration {
          > .title {
            font-size: 20px;
            font-weight: 700;
            color: rgba(24, 34, 48, 1);
          }
          > .card {
            display: flex;
            gap: 16px;
            .el-card {
              width: 200px;
              height: 80px;
              border-width: 3px;
              &.duration-select {
                border: 3px solid rgba(64, 128, 255, 1);
                position: relative;
                .badge {
                  border: 20px solid var(--el-color-primary);
                  border-inline-start: 20px solid transparent;
                  border-block-start: 20px solid transparent;
                  border-end-end-radius: 8px;
                  content: '';
                  height: 0;
                  inset-inline-end: 2px;
                  inset-block-end: 2px;
                  position: absolute;
                  width: 0;
                }
              }
              &__body {
                height: inherit;
                display: flex;
                justify-content: center;
                align-items: center;
                .content-title {
                  font-size: 16px;
                  font-weight: 700;
                  color: rgba(24, 34, 48, 1);
                  text-align: center;
                }
              }
            }
          }
        }
        .pay {
          > .title {
            font-size: 20px;
            font-weight: 700;
            color: rgba(24, 34, 48, 1);
          }
          > .card {
            display: flex;
            gap: 16px;
            .el-card {
              width: 200px;
              height: 80px;
              border-width: 3px;
              &.pay-select {
                border: 3px solid rgba(64, 128, 255, 1);
                position: relative;
                .badge {
                  border: 20px solid var(--el-color-primary);
                  border-inline-start: 20px solid transparent;
                  border-block-start: 20px solid transparent;
                  border-end-end-radius: 8px;
                  content: '';
                  height: 0;
                  inset-inline-end: 2px;
                  inset-block-end: 2px;
                  position: absolute;
                  width: 0;
                }
              }
              &__body {
                height: inherit;
                display: flex;
                justify-content: center;
                align-items: center;
                .content-title {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  .wechat {
                    color: rgba(67, 201, 62, 1);
                    font-size: 24px;
                  }
                  .alipay {
                    color: rgba(0, 160, 234, 1);
                    font-size: 24px;
                  }
                  font-size: 16px;
                  font-weight: 700;
                  color: rgba(24, 34, 48, 1);
                  text-align: center;
                }
              }
            }
          }
        }
      }
      .right {
        width: 400px;
        background: rgba(255, 255, 255, 1);
        padding: 16px;
        > .title {
          color: rgba(24, 34, 48, 1);
          font-weight: 700;
          font-size: 20px;
        }
        > .detail {
          display: flex;
          flex-direction: column;
          gap: 4px;
          > .detail-item {
            display: flex;
            align-items: center;
            gap: 8px;
            .label {
              color: rgba(152, 162, 179, 1);
              font-weight: 500;
              font-size: 16px;
            }
            .value {
              color: rgba(24, 34, 48, 1);
              font-weight: 500;
              font-size: 16px;
            }
          }
        }
        > .pay-tip {
          margin-top: 72px;
          .el-card {
            border: none;
            &__body {
              background: rgba(242, 244, 247, 1);
              display: flex;
              padding: 24px 16px;
              align-items: center;
              .tip {
                display: flex;
                flex-direction: column;
                gap: 8px;
                .label {
                  font-size: 16px;
                  font-weight: 700;
                  color: rgba(24, 34, 48, 1);
                }
                .desc {
                  font-size: 12px;
                  font-weight: 400;
                  color: rgba(102, 112, 133, 1);
                }
              }
              .num {
                font-size: 28px;
                font-weight: 700;
                color: rgba(245, 63, 63, 1);
              }
            }
          }
        }
        > .pay-btn {
          margin-top: 34px;
          .el-button {
            color: rgba(255, 255, 255, 1);
            font-weight: 700;
            font-size: 18px;
          }
        }
        > .pay-agree {
          margin-top: 12px;
        }
      }
    }
  }
}

/* 抖动动画 */
@keyframes shake {
  0% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
  100% {
    transform: translateX(0);
  }
}

.shake-animation {
  animation: shake 0.3s ease-in-out 2;
}
</style>
