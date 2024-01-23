<template>
  <div>
    <!-- <h5>资产监控</h5> -->
    <div class="canvars" ref="myRef"></div>
  </div>
</template>
<script setup lang="ts">
import * as echarts from 'echarts'
import { ref, onMounted } from 'vue'

const { tableList } = useModelTableData().value
const myRef = ref() // 获取dom实例
const myChart = ref()
const minValue = ref(0)
const maxValue = ref(1)

const props = withDefaults(
  defineProps<{
    header: string
    propInfo: { passMin: number; passMax: number }
  }>(),
  { header: '' }
)
const emit = defineEmits<{
  (e: 'update:propInfo', val: { passMin: number; passMax: number }): void
}>()

const getSectionValue = () => {
  const { xAxisData } = getData.value
  // 获取 dataZoom 组件的配置项
  const dataZoom = myChart.value.getOption().dataZoom
  // 从 dataZoom 配置项中获取滑块的起始百分比和结束百分比
  const startPercent = dataZoom[0].startValue
  const endPercent = dataZoom[0].endValue
  // 计算实际的起始和结束数值范围，这里假设原始数据为 data
  const startValue = xAxisData[startPercent]
  const endValue = xAxisData[endPercent]
  return {
    startValue,
    endValue
  }
}
const getValue = (key: string) => {
  const s1 = tableList
  s1.sort(function (a, b) {
    return a[key] - b[key]
  })
  let Num = [] //存储数据出现的次数
  let str = [] //存储不重复的数据，如本次只有100，200，300，4000，400
  let x = 0
  for (let i = 0; i < s1.length; i++) {
    let tempi = Number(s1[i][key]) || 0 //将要统计的数据赋值给temp
    tempi = tempi.toFixed(2) * 1
    let Num1 = 1
    for (let j = i + 1; j < s1.length; j++) {
      let tempj = Number(s1[j][key]) || 0
      tempj = tempj.toFixed(2) * 1
      if (tempi == tempj) {
        //若数组后续中的数据与temp相同时，进行该代码段
        Num1++
      }
    }
    const answer = str.indexOf(tempi) > -1 //判断str数组中是否含有temp数据，存在返回true否则false

    if (!answer) {
      //若数据不存在时，进行此程序，将数据存储起来
      str[x] = tempi //str与Num的下角标互相对应
      Num[x] = Num1
      x++
    }
  }
  return {
    xAxisData: str,
    seriesData: Num
  }
}
const getData = computed(() => {
  const { xAxisData, seriesData } = getValue(props.header)

  return getValue(props.header)
})
const option = () => {
  const { seriesData, xAxisData } = getData.value
  const length = seriesData.length
  maxValue.value = Math.max(...xAxisData)
  minValue.value = Math.min(...xAxisData)
  return {
    title: {
      text: `数量：${length}  最小值：${minValue.value} 最大值：${maxValue.value}`,
      textStyle: {
        fontWeight: 'normal',
        fontSize: '12',
        lineHeight: 18
      }
    },
    xAxis: {
      type: 'category',
      data: xAxisData
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: seriesData,
        type: 'bar',
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(180, 180, 180, 0.2)'
        },
        itemStyle: {
          color: '#409eff' // 这里设置柱状图的颜色为红色
        }
      }
    ],
    dataZoom: [
      {
        type: 'slider',
        start: 0,
        end: 100
      }
    ]
  }
}
const renderChart = () => {
  // myChart.value = echarts.init(myRef.value, 'white', { renderer: 'canvas' })
  // myChart.value.setOption(option())
  const myChartData = echarts.init(myRef.value, 'white', { renderer: 'canvas' })
  myChartData.setOption(option())
  myChart.value = myChartData
}
watch(
  () => props.header,
  (newVal) => {
    console.log(newVal)

    renderChart()
  }
)
onMounted(() => {
  renderChart() // 生命周期挂载函数渲染图表
})
defineExpose({ getSectionValue })
</script>

<style scoped>
.canvars {
  width: 400px;
  height: 300px;
}
</style>
