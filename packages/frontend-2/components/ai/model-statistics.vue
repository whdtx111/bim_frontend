<template>
  <ElDialog
    title="智能统计结果"
    width="600px"
    v-model="visible"
    append-to-body
    :modal="false"
    draggable
    :close-on-click-modal="false"
    class="ai-statistics-dialog"
    modal-class="related-drawing"
    @close="visible = false"
  >
    <div
      :class="`${searchResult.length > 0 ? 'echarts-box' : 'echarts-box-hidden'}`"
      ref="echartRef"
      v-show="searchResult.length > 0"
    ></div>
    <ElEmpty
      v-if="loading"
      class="loading-empty"
      :image="AiImg"
      description="正在检索模型..."
    ></ElEmpty>
    <ElEmpty
      v-else-if="searchResult.length === 0"
      description="没有搜索到相关构件，修改内容条件以重新搜索"
    ></ElEmpty>
  </ElDialog>
</template>

<script lang="ts" setup>
import { AIQuery } from '~~/lib/auth/services/ai'
import { useAppStore } from '~/lib/core/helpers/pinia'
import AiImg from 'assets/gif/ai-robots.gif'
import * as echarts from 'echarts'

const route = useRoute()
const echartRef = ref()
const searchResult = ref<Array<any>>([])
const loading = ref(false)
const visible = ref(false)
const appStore = useAppStore()

interface PieResult {
  [x: string]: number
}
const submitAi = async (AiKeyword: string) => {
  searchResult.value = []
  loading.value = true
  visible.value = true
  const pieKeyword = ['占比', '比例', '分布', '百分比']
  const isPie = pieKeyword.find((str) => AiKeyword.includes(str))
  debugger
  const result = (await AIQuery({ question: AiKeyword, type: 1 })) as PieResult
  const oldKeys = Object.keys(result)
  const res = {} as any
  oldKeys.forEach((key) => {
    const newKey = key.split('/')
    const keyName = newKey.length >= 3 ? newKey[2] : key
    res[keyName] = result[key]
  })
  const sum = Object.keys(res)
    .map((key) => res[key])
    .reduce((a, b) => a + b, 0)
  const arr = Object.keys(res)
    .map((key) => {
      return {
        name: key,
        value: Number(((res[key] / sum) * 100).toFixed(2))
      }
    })
    .sort((preItem, currentItem) => currentItem.value - preItem.value)
  const keys = arr.map((item) => item.name)
  searchResult.value = keys
  const len = keys.length
  let index = 7
  if (len > 7) {
    const matchIndex = arr.findIndex((item) => item.value < 1)
    index = matchIndex > 7 ? 7 : matchIndex
  }
  const otherKeys = len > index ? keys.splice(index - 1, len) : []
  const otherVal = {} as any
  if (otherKeys.length) {
    otherVal.name = '其他'
    otherVal.value = otherKeys.map((key) => res[key]).reduce((a, b) => a + b, 0)
  }

  let statisticsRes = {} as any
  if (len > index) {
    keys.forEach((key) => {
      statisticsRes[key] = res[key]
    })
    statisticsRes['其他'] = otherVal.value
  } else {
    statisticsRes = res
  }
  const pieData = Object.keys(statisticsRes).map((key) => {
    return {
      value: statisticsRes[key],
      name: key
    }
  })
  const barData = Object.keys(statisticsRes).map((key) => {
    return {
      value: statisticsRes[key],
      name: key
    }
  })
  let dataAxis = barData.map((item) => item.name)
  // prettier-ignore
  let data = barData.map(item => item.value);
  let yMax = 500
  let dataShadow = []
  for (let i = 0; i < data.length; i++) {
    dataShadow.push(yMax)
  }
  const option = isPie
    ? {
        color: [
          '#4096FF',
          '#FFA940',
          '#F06162',
          '#BAE637',
          '#36CFC9',
          '#B37FEB',
          '#6B7785'
        ],
        tooltip: {
          trigger: 'item',
          formatter: (data) => {
            return `${data.seriesName} <br/> ${data.name}占比：${data.value}%`
          }
        },
        legend: {
          top: '5%',
          left: 'center',
          selectedMode: false
        },
        xAxis: { show: false },
        series: [
          {
            name: '统计结果',
            type: 'pie',
            radius: [60, 100],
            center: ['50%', '50%'],
            data: pieData
          }
        ]
      }
    : {
        tooltip: {
          show: true
        },
        xAxis: {
          data: dataAxis,
          axisLabel: {
            formatter: function (value: string) {
              return value.length > 5 ? value.slice(0, 5).concat('...') : value
            },
            interval: 0,
            margin: 10
          }
          // axisTick: {
          //   show: false
          // },
          // axisLine: {
          //   show: false
          // },
          // z: 10
        },
        yAxis: {
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#999'
          }
        },
        dataZoom: [
          {
            type: 'inside'
          }
        ],
        series: [
          {
            name: '',
            type: 'bar',
            showBackground: true,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#83bff6' },
                { offset: 0.5, color: '#188df0' },
                { offset: 1, color: '#188df0' }
              ])
            },
            emphasis: {
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: '#2378f7' },
                  { offset: 0.7, color: '#2378f7' },
                  { offset: 1, color: '#83bff6' }
                ])
              }
            },
            data: data
          }
        ]
      }
  nextTick(() => {
    const myChartData = echarts.init(echartRef.value, 'white', { renderer: 'canvas' })
    myChartData.setOption({})
    myChartData.setOption(option)
    echartRef.value = myChartData
    loading.value = false
  })
}

const emit = defineEmits<{
  (e: 'submitAi', v: string): void
}>()

defineExpose({
  submitAi
})
</script>
<style lang="scss">
.ai-statistics-dialog {
  pointer-events: auto;
  padding: 0;

  .echarts-box {
    width: 560px;
    height: 550px;
  }
  .echarts-box-hidden {
    width: 560px;
    height: 0;
  }

  header {
    padding: 16px;
    background: linear-gradient(to bottom, #d9e6ff, #fff);

    .el-dialog__title {
      font-size: 20px;
      font-weight: 500;
    }
  }

  .el-dialog__body {
    padding: 0 16px;
  }

  footer {
    padding: 16px;
  }

  .loading-empty {
    .el-empty__image {
      width: 100px;
      height: 100px;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: space-between;
  }
}
</style>
