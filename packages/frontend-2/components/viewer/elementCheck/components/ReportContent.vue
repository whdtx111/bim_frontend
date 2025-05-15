<template>
  <section ref="contentRef" class="content">
    <div class="header">
      <div class="title">【沙特0415项目】校验报告</div>
      <div class="title-sub">生成日期：2025年5月1日</div>
    </div>
    <div class="body">
      <div v-for="ruleItem in data" :key="ruleItem.ruleName">
        <div class="rule-name">{{ ruleItem.ruleName }}</div>
        <div v-for="typeItem in ruleItem.children" :key="typeItem.typeName">
          <div class="type-name">
            <span>
              {{ typeItem.typeName }}
            </span>
            <span class="sub" v-html="handleGetSubNode(typeItem)"></span>
          </div>
          <div class="table">
            <ElTable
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
  </section>
</template>

<script lang="ts" setup>
import { useDict } from '~/lib/common/helpers/dict'
import { spanMethod } from '~/lib/common/helpers/utils'

const { validateRule } = useDict()

const contentRef = ref()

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

  return `<span>
              <span>（共校验</span>
              <span class = "num">${num.element}</span>
              <span>个构件，其中</span>
              <span class = "num">${num.notPass}</span>
              <span>个构件未通过）</span>
            </span>`
}
const handleGetDicLabelByValue = (data: any, value: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return data?.find((item: any) => item.value === value)?.label || ''
}

const handleSpanMethod = (params: any, data: any) => {
  const fields = ['elementName']
  return spanMethod(params, fields, data)
}
</script>

<style scoped lang="scss">
.content {
  .header {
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
  .body {
    .rule-name {
      color: #182230;
      font-weight: 600;
      font-size: 14px;
    }
    .type-name {
      color: #182230;
      font-weight: 500;
      font-size: 12px;
      padding: 16px 0 8px 0;
      :deep .sub {
        color: #667085;
        font-size: 8px;
        font-weight: 400;
        .num {
          font-weight: bold;
          color: var(--el-color-primary);
        }
      }
    }
  }
}
</style>
