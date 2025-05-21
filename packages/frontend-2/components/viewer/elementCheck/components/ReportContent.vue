<template>
  <section class="pdf-content">
    <div ref="logoRef" class="logo">
      <ElImage :src="logo"></ElImage>
    </div>
    <div ref="contentRef" class="content">
      <div class="header">
        <div class="title">{{ `【${projectInfo.project?.name}】校验报告` }}</div>
        <div class="title-sub">
          {{ `生成日期：${dayjs().format('YYYY年MM月DD日')}` }}
        </div>
      </div>
      <div class="body">
        <div
          v-for="(ruleItem, ruleItemIndex) in data"
          :key="ruleItem.ruleName"
          class="mb-6"
        >
          <div class="rule-name">
            <span>{{ `${numberToChinese(ruleItemIndex + 1)} 、` }}</span>
            <span>{{ ruleItem.ruleName }}</span>
          </div>
          <div
            v-for="(typeItem, typeItemIndex) in ruleItem.children"
            :key="typeItem.typeName"
          >
            <div class="type-name pt-4">
              <span>{{ ` ${typeItemIndex + 1} 、` }}</span>
              <span>
                {{ typeItem.typeName }}
              </span>
              <span class="sub" v-html="handleGetSubNode(typeItem)"></span>
            </div>
            <div v-if="handleIsShowTable(typeItem)" class="table mt-2">
              <ElTable
                size="large"
                border
                :data="typeItem.children"
                :span-method="(params :any) => handleSpanMethod(params, typeItem.children)"
              >
                <ElTableColumn
                  prop="elementName"
                  label="构件名称"
                  header-align="center"
                ></ElTableColumn>
                <ElTableColumn
                  prop="propertyName"
                  label="属性名称"
                  header-align="center"
                ></ElTableColumn>
                <ElTableColumn prop="validRelation" label="校验关系">
                  <template #default="{ row }">
                    <span>
                      {{ handleGetDicLabelByValue(validateRule, row.validRelation) }}
                    </span>
                  </template>
                </ElTableColumn>
                <ElTableColumn prop="result" label="结果">
                  <template #default="{ row }">
                    <span v-if="row.result?.toString() === '0'">
                      <ElIcon color="#F53F3F"><CloseBold /></ElIcon>
                    </span>
                    <span v-else>
                      <ElIcon color="#00B42A"><Select /></ElIcon>
                    </span>
                  </template>
                </ElTableColumn>
              </ElTable>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div ref="footerRef" class="footer"></div>
  </section>
</template>

<script lang="ts" setup>
import { useDict } from '~/lib/common/helpers/dict'
import { spanMethod } from '~/lib/common/helpers/utils'

import logo from '~/assets/images/pdf-logo.png'
import dayjs from 'dayjs'

const props = defineProps({
  projectInfo: {
    type: Object
  }
})

const logoRef = ref()
const contentRef = ref()
const footerRef = ref()

const { validateRule } = useDict()

const data = ref([
  {
    ruleName: '沙特部件校验',
    children: [
      {
        typeName: '预制墙-带门窗洞',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      },
      {
        typeName: '预制S型楼板',
        children: []
      },
      {
        typeName: '预制H型楼板',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'GreaterThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'LessThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          }
        ]
      },
      {
        typeName: '预制Q形墙',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'GreaterThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'LessThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      }
    ]
  },
  {
    ruleName: '长沙水闸',
    children: [
      {
        typeName: '预制墙-带门窗洞',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'IsDefined',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      },
      {
        typeName: '预制Q形墙',
        children: [
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土标号',
            validRelation: 'GreaterThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '混凝土用量',
            validRelation: 'LessThan',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '钢筋配置',
            validRelation: 'In',
            result: 1
          },
          {
            elementName: '预制墙 部件 / V1-SP001',
            propertyName: '保温材料及厚度',
            validRelation: 'Equals',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '构件编码',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土标号',
            validRelation: 'IsDefined',
            result: 0
          },
          {
            elementName: '基本墙 / V1-IP103',
            propertyName: '混凝土用量',
            validRelation: 'GreaterThan',
            result: 0
          }
        ]
      }
    ]
  }
])
const handleGetSubNode = (typeItem: any) => {
  const groupElements = typeItem.children.reduce((acc: any, cur: any) => {
    if (cur.elementName in acc) {
      acc[cur.elementName].push(cur)
    } else {
      acc[cur.elementName] = [cur]
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return acc
  }, {})
  const num = {
    element: 0,
    notPass: 0
  }

  for (const groupElementsKey in groupElements) {
    num.element += 1
    const notPass = groupElements[groupElementsKey].some(
      (item: any) => item.result?.toString() === '0'
    )
    if (notPass) {
      num.notPass += 1
    }
  }

  if (typeItem.children?.length > 0) {
    if (typeItem.children.every((item: any) => item.result?.toString() === '1')) {
      return `<span>
                 <span>（共校验</span>
                 <span class = "num">${num.element}</span>
                 <span>个构件，</span>
                 <span class = "all-pass">全部通过</span>
                 <span>）</span>
            </span>`
    } else {
      return `<span>
              <span>（共校验</span>
              <span class = "num">${num.element}</span>
              <span>个构件，其中</span>
              <span class = "num">${num.notPass}</span>
              <span>个构件未通过）</span>
            </span>`
    }
  } else {
    return `<span>
                 <span>（</span>
                 <span class = "not-found">模型内没有此类构件</span>
                 <span>）</span>
            </span>`
  }
}
const handleGetDicLabelByValue = (data: any, value: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data?.find((item: any) => item.value === value)?.label || ''
}

const handleSpanMethod = (params: any, data: any) => {
  const fields = ['elementName']
  return spanMethod(params, fields, data)
}

const handleIsShowTable = (typeItem: any) => {
  const { children } = typeItem
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return (
    children?.length > 0 &&
    children.some((item: any) => item.result?.toString() === '0')
  )
}

const numberToChinese = (num) => {
  // 基础数字映射
  const chineseNumbers = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  // 单位映射
  const units = ['', '十', '百', '千']

  if (num === 0) return chineseNumbers[0] // 直接返回 "零"
  if (num < 0 || num > 9999) throw new Error('暂只支持 0~9999 的数字')

  const strNum = String(num)
  let result = ''

  // 从高位到低位逐位处理
  for (let i = 0; i < strNum.length; i++) {
    const digit = parseInt(strNum[i], 10)
    const unitIndex = strNum.length - i - 1

    // 处理数字和单位
    if (digit !== 0) {
      result += chineseNumbers[digit] + units[unitIndex]
    } else {
      // 避免重复的 "零"（如 1001 → 一千零一，而非 一千零零一）
      if (result[result.length - 1] !== chineseNumbers[0]) {
        result += chineseNumbers[digit]
      }
    }
  }

  // 清理末尾的 "零"
  result = result.replace(/零+$/, '')
  // 处理十位数开头的 "一十" → "十"（如 15 → 十五，而非 一十五）
  if (strNum.length === 2 && result.startsWith('一十')) {
    result = result.slice(1)
  }

  return result || chineseNumbers[0] // 确保至少返回 "零"
}

defineExpose({
  logoRef,
  contentRef,
  footerRef,
  projectInfo: props.projectInfo
})
</script>

<style scoped lang="scss">
.pdf-content {
  width: 100%;
  > .logo {
    display: flex;
    justify-content: flex-end;
    padding: 24px 16px;
    align-items: center;
    border-top: 6px solid #4080ff;
    .el-image {
      height: 18px;
    }
  }
  > .content {
    padding: 0 24px;
    > .header {
      display: flex;
      justify-content: center;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      > .title {
        color: #0c111d;
        font-size: 20px;
        font-weight: 700;
      }
      > .title-sub {
        color: #667085;
        font-size: 12px;
        font-weight: 400;
      }
    }
    > .body {
      .rule-name {
        color: #182230;
        font-weight: 600;
        font-size: 14px;
      }
      .type-name {
        color: #182230;
        font-weight: 600;
        font-size: 12px;
        :deep .sub {
          color: #667085;
          font-size: 8px;
          font-weight: 400;
          .num {
            font-weight: bold;
            color: var(--el-color-primary);
          }
          .not-found {
            font-weight: bold;
            color: var(--el-color-warning);
          }
          .all-pass {
            font-weight: bold;
            color: var(--el-color-success);
          }
        }
      }
      :deep .el-table {
        .el-table__header {
        }
      }
    }
  }
}
</style>
